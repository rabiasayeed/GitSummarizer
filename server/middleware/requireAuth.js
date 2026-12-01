import supabase from "../config/supabase.js";

export const requireAuth = async (req, res, next) => {
  try {
    const token = req.get("authorization")?.replace(/^Bearer\s+/i, "");

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Please log in to continue.",
      });
    }

    if (!supabase) {
      return res.status(503).json({
        success: false,
        message: "Authentication service is unavailable.",
      });
    }

    const { data, error } = await supabase.auth.getUser(token);

    if (error || !data?.user?.id) {
      return res.status(401).json({
        success: false,
        message: "Your session is invalid or expired. Please log in again.",
      });
    }

    req.userId = data.user.id;
    next();
  } catch (error) {
    console.error("Required authentication error:", error.message);

    return res.status(401).json({
      success: false,
      message: "Authentication failed. Please log in again.",
    });
  }
};