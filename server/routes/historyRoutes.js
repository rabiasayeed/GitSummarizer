import { Router } from "express";
import supabase from "../config/supabase.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    if (!supabase) {
      return res.status(503).json({
        success: false,
        message: "History service is currently unavailable.",
      });
    }

    const { data, error } = await supabase
      .from("repository_summaries")
      .select("*")
      .eq("user_id", req.userId)
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      throw error;
    }

    const formattedHistory = (data || []).map((item) => ({
      ...item,
      url: item.repo_url,
      summary:
        item.summary_data ||
        (typeof item.summary === "object" ? item.summary : {}),
      commit: item.commit_sha || null,
      diffs: item.diffs || [],
    }));

    return res.json({
      success: true,
      data: formattedHistory,
    });
  } catch (error) {
    console.error("History loading error:", error.message);

    return res.status(500).json({
      success: false,
      message: `Could not load history: ${error.message}`,
    });
  }
});

export default router;