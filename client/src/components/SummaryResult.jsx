import Icon from "./Icon";
import MarkdownText from "./MarkdownText";

function Card({ title, children, featured = false }) {
  return (
    <article className={`rounded-2xl border p-6 shadow-lg shadow-black/5 ${featured ? "border-emerald-200/25 bg-gradient-to-br from-[#1a362c]/80 to-[#122520]/80 sm:col-span-2" : "border-emerald-100/10 bg-gradient-to-br from-[#172321]/85 to-[#101817]/85"}`}>
      <h3 className="mb-4 text-[15px] font-semibold text-[#dfece5]">{title}</h3>
      {children}
    </article>
  );
}

function EmptyMessage({ children }) {
  return <p className="text-sm leading-7 text-[#91a39d]">{children}</p>;
}

export default function SummaryResult({ result }) {
  const summary = result.summary || {};
  const repositoryName =
    result.repository?.full_name ||
    (result.owner && result.repo ? `${result.owner}/${result.repo}` : result.repo_url);

  const recentCommits = Array.isArray(summary.recentCommits) ? summary.recentCommits : [];
  const releaseNotes = Array.isArray(summary.releaseNotes) ? summary.releaseNotes : [];

  return (
    <section className="mx-auto max-w-[1020px] px-6 pb-28 pt-20">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="font-mono text-[11px] tracking-[2.2px] text-[#83bd9e]">ANALYSIS COMPLETE</div>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#f1f7f3] sm:text-[37px]">{repositoryName}</h2>
        </div>
        {result.url && <a href={result.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-[#9ae5c2] hover:text-white">View on GitHub <Icon name="arrow" size={16} /></a>}
      </div>

      <div className="my-5 flex flex-wrap gap-x-6 gap-y-3 font-mono text-xs text-[#71847e]">
        <span className="flex items-center gap-1.5"><Icon name="star" size={15} /> {(result.repository?.stargazers_count || 0).toLocaleString()} stars</span>
        <span>{result.repository?.language || "Open source"}</span>
        <span>{result.repository?.default_branch || "main"}</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card title="Overview" featured>
          <div className="text-sm leading-7 text-[#a3b1ac]"><MarkdownText>{summary.overview}</MarkdownText></div>
        </Card>

        <Card title="Key features">
          {summary.features?.length ? (
            <ul className="list-disc space-y-2 pl-5 text-sm leading-7 text-[#a3b1ac]">
              {summary.features.map((item, index) => <li key={`${item}-${index}`}><MarkdownText>{item}</MarkdownText></li>)}
            </ul>
          ) : <EmptyMessage>No feature details were returned.</EmptyMessage>}
        </Card>

        <Card title="Prerequisites">
          {summary.prerequisites?.length ? (
            <ul className="list-disc space-y-2 pl-5 text-sm leading-7 text-[#a3b1ac]">
              {summary.prerequisites.map((item, index) => <li key={`${item}-${index}`}><MarkdownText>{item}</MarkdownText></li>)}
            </ul>
          ) : <EmptyMessage>No prerequisite details were returned.</EmptyMessage>}
        </Card>

        <Card title="Release Notes">
          {releaseNotes.length ? (
            <ul className="list-disc space-y-2 pl-5 text-sm leading-7 text-[#a3b1ac]">
              {releaseNotes.map((item, index) => <li key={`${item}-${index}`}><MarkdownText>{item}</MarkdownText></li>)}
            </ul>
          ) : <EmptyMessage>No release notes could be generated from the available commit data.</EmptyMessage>}
        </Card>

        <Card title="Recent commits">
          {recentCommits.length ? (
            <ul className="list-disc space-y-3 pl-5 text-sm leading-7 text-[#a3b1ac]">
              {recentCommits.map((commit, index) => (
                <li key={`${commit.sha}-${index}`}>
                  {commit.url ? <a className="text-[#9ae5c2] hover:underline" href={commit.url} target="_blank" rel="noreferrer">{commit.sha}</a> : <span className="font-mono text-xs text-[#9ae5c2]">{commit.sha}</span>}
                  {" — "}{commit.message}
                  {commit.date && <span className="block text-xs text-[#71847e]">{new Date(commit.date).toLocaleDateString()}</span>}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyMessage>
              {releaseNotes.length
                ? "Recent commit messages are not available separately for this saved analysis."
                : "No recent commits were returned by GitHub."}
            </EmptyMessage>
          )}
        </Card>

        {result.diffs?.length ? (
          <Card title="Selected commit changes" featured>
            <ul className="space-y-3 text-sm leading-6 text-[#a3b1ac]">
              {result.diffs.map((diff) => (
                <li key={diff.filename}>
                  <div className="font-mono text-xs text-[#9ae5c2]">{diff.filename} <span className="text-[#71847e]">({diff.status}, +{diff.additions} / -{diff.deletions})</span></div>
                  {diff.patch && <pre className="mt-2 max-h-52 overflow-auto rounded-lg bg-black/20 p-3 font-mono text-xs leading-5 text-[#91a39d]">{diff.patch}</pre>}
                </li>
              ))}
            </ul>
          </Card>
        ) : null}
      </div>
    </section>
  );
}
