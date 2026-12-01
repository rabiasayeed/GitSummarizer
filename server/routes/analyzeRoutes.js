import { Router } from "express";
import { randomUUID } from "node:crypto";
import supabase from "../config/supabase.js";
import { requireAuth } from "../middleware/requireAuth.js";
import {
  parseGitHubUrl,
  getRepositoryData,
} from "../services/githubService.js";
import { generateSummary } from "../services/summaryService.js";

const router = Router();

const history = [];
export { history };

router.post("/", requireAuth, async (req, res) => {
  try {
    // Mandatory authentication check
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: "Please log in to analyze a repository.",
      });
    }

    if (!req.body?.url) {
      return res.status(400).json({
        success: false,
        message: "GitHub repository URL is required.",
      });
    }

    const parsed = parseGitHubUrl(req.body.url);

    const { repository, readme, commits, diffs } =
      await getRepositoryData(parsed);

    const summary = await generateSummary({
      repository,
      readme,
      commits,
      diffs,
    });

    const record = {
      id: randomUUID(),
      ...parsed,
      url: repository.html_url,
      repository,
      diffs,
      summary,
      user_id: req.userId,
      created_at: new Date().toISOString(),
    };

    history.unshift(record);

    if (supabase) {
      const { error: saveError } = await supabase
        .from("repository_summaries")
        .insert({
          user_id: record.user_id,
          repo_url: record.url,
          repo_name: record.repo,
          owner: record.owner,
          repo: record.repo,
          commit_sha: record.commit,
          repository: record.repository,
          diffs: record.diffs,
          summary_data: summary,
          features: summary.features || [],
          prerequisites: summary.prerequisites || [],
          release_notes: summary.releaseNotes || [],
          created_at: record.created_at,
        });

      if (saveError) {
        throw new Error(
          `Analysis succeeded but history could not be saved: ${saveError.message}`
        );
      }
    }

    return res.json({
      success: true,
      data: record,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message || "Repository analysis failed.",
    });
  }
});

export default router;