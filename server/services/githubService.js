const githubHeaders = () => {
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "GitSummarizer",
    "X-GitHub-Api-Version": "2022-11-28",
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  return headers;
};

export const parseGitHubUrl = (value = "") => {
  if (typeof value !== "string" || !value.trim()) {
    throw new Error("Paste a GitHub repository or commit URL.");
  }

  let parsed;

  try {
    const input = value.trim();
    parsed = new URL(
      input.startsWith("http") ? input : `https://${input}`
    );
  } catch {
    throw new Error(
      "Enter a valid GitHub URL, such as https://github.com/facebook/react"
    );
  }

  if (
    !["github.com", "www.github.com"].includes(
      parsed.hostname.toLowerCase()
    )
  ) {
    throw new Error("Only github.com URLs are supported.");
  }

  const parts = parsed.pathname.split("/").filter(Boolean);

  if (parts.length < 2) {
    throw new Error(
      "Include both the repository owner and name in the GitHub URL."
    );
  }

  const [owner, repoName, section, sha] = parts;

  if (section && !["commit", "commits"].includes(section)) {
    throw new Error(
      "Use a repository URL or a commit URL (/commit/<sha>)."
    );
  }

  if (section && !sha) {
    throw new Error("Please provide a valid commit hash.");
  }

  return {
    owner,
    repo: repoName.replace(/\.git$/i, ""),
    commit: section ? sha : null,
  };
};

export const githubRequest = async (path) => {
  const response = await fetch(
    `https://api.github.com${path}`,
    { headers: githubHeaders() }
  );

  if (response.status === 401) {
    throw new Error(
      "GitHub authentication failed. Check your GITHUB_TOKEN."
    );
  }

  if (response.status === 403) {
    throw new Error(
      "GitHub API rate limit reached. Add a valid GITHUB_TOKEN or try again later."
    );
  }

  if (response.status === 404) {
    throw new Error(
      "Repository or commit not found. It may be private or the URL may be incorrect."
    );
  }

  if (!response.ok) {
    throw new Error(`GitHub API returned ${response.status}.`);
  }

  return response.json();
};

export const getRepositoryData = async ({
  owner,
  repo,
  commit,
}) => {
  const basePath = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;

  const [
    repository,
    readmeResponse,
    recentCommits,
    selectedCommit,
  ] = await Promise.all([
    githubRequest(basePath),

    githubRequest(`${basePath}/readme`).catch(() => null),

    githubRequest(`${basePath}/commits?per_page=10`),

    commit
      ? githubRequest(
          `${basePath}/commits/${encodeURIComponent(commit)}`
        )
      : Promise.resolve(null),
  ]);

  const commits = selectedCommit
    ? [
        selectedCommit,
        ...recentCommits.filter(
          (item) => item.sha !== selectedCommit.sha
        ),
      ]
    : recentCommits;

  const readme = readmeResponse?.content
    ? Buffer.from(
        readmeResponse.content,
        "base64"
      ).toString("utf8")
    : "";

  const diffs = selectedCommit?.files?.map((file) => ({
    filename: file.filename,
    status: file.status,
    additions: file.additions,
    deletions: file.deletions,
    patch: file.patch || "",
  })) || [];

  return {
    repository,
    readme,
    commits,
    diffs,
  };
};