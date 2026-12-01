import { Router } from "express";
import supabase from "../config/supabase.js";
import { adminAuth } from "../middleware/adminAuth.js";

const router = Router();

// All routes below require administrator authentication
router.use(adminAuth);

// ADMIN DASHBOARD STATISTICS
router.get("/dashboard", async (req, res) => {
  try {
    const [usersResult, repositoriesResult] = await Promise.all([
      supabase
        .from("users")
        .select("id", { count: "exact", head: true }),

      supabase
        .from("repository_summaries")
        .select("id", { count: "exact", head: true }),
    ]);

    if (usersResult.error) throw usersResult.error;
    if (repositoriesResult.error) throw repositoriesResult.error;

    const { data: recentUsers, error: recentUsersError } =
      await supabase
        .from("users")
        .select("id, name, email, role, created_at")
        .order("created_at", { ascending: false })
        .limit(5);

    if (recentUsersError) throw recentUsersError;

    const { data: recentAnalyses, error: recentAnalysesError } =
      await supabase
        .from("repository_summaries")
        .select("id, repo_name, owner, repo_url, created_at, user_id")
        .order("created_at", { ascending: false })
        .limit(5);

    if (recentAnalysesError) throw recentAnalysesError;

    return res.json({
      success: true,
      data: {
        totalUsers: usersResult.count || 0,
        totalAnalyses: repositoriesResult.count || 0,
        recentUsers: recentUsers || [],
        recentAnalyses: recentAnalyses || [],
      },
    });
  } catch (error) {
    console.error("Admin dashboard error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not load admin dashboard.",
    });
  }
});

// GET ALL REGISTERED USERS
router.get("/users", async (req, res) => {
  try {
    const { data, error, count } = await supabase
      .from("users")
      .select("id, name, email, role, created_at", { count: "exact" })
      .order("created_at", { ascending: false });

    if (error) throw error;

    return res.json({
      success: true,
      total: count || 0,
      data: data || [],
    });
  } catch (error) {
    console.error("Admin users error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not load registered users.",
    });
  }
});

// GET ALL REPOSITORY ANALYSES
router.get("/repositories", async (req, res) => {
  try {
    const { data, error, count } = await supabase
      .from("repository_summaries")
      .select(
        "id, user_id, repo_url, repo_name, owner, repo, commit_sha, created_at",
        { count: "exact" }
      )
      .order("created_at", { ascending: false });

    if (error) throw error;

    return res.json({
      success: true,
      total: count || 0,
      data: data || [],
    });
  } catch (error) {
    console.error("Admin repositories error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not load repository analyses.",
    });
  }
});

// Update a user's role
router.patch("/users/:id/role", async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!["ADMIN", "USER"].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role must be ADMIN or USER.",
      });
    }

    if (id === req.userId) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own administrator role.",
      });
    }

    const { data, error } = await supabase.rpc("update_user_role", {
      target_user_id: id,
      requesting_admin_id: req.userId,
      new_role: role,
    });

    if (error) {
      const message = error.message || "Role update failed.";

      if (
        message.includes("last administrator") ||
        message.includes("administrator role")
      ) {
        return res.status(400).json({
          success: false,
          message,
        });
      }

      if (message.includes("User not found")) {
        return res.status(404).json({
          success: false,
          message: "User not found.",
        });
      }

      throw error;
    }

    return res.json({
      success: true,
      message: "User role updated successfully.",
      data,
    });
  } catch (error) {
    console.error("Update user role error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Could not update user role.",
    });
  }
});
export default router;