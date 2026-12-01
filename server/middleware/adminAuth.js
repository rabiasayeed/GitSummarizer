import supabase from "../config/supabase.js";

export const adminAuth = async (req, res, next) => {
  try {
    // Get the access token
    const token = req
      .get("authorization")
      ?.replace(/^Bearer\s+/i, "");

    // Reject requests without a token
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

    // Verify the token with Supabase
    const { data: authData, error: authError } =
      await supabase.auth.getUser(token);

    if (authError || !authData?.user?.id) {
      return res.status(401).json({
        success: false,
        message: "Invalid or expired session. Please log in again.",
      });
    }

    // Retrieve the actual role from the database
    const { data: profile, error: profileError } = await supabase
      .from("users")
      .select("id, name, email, role")
      .eq("id", authData.user.id)
      .maybeSingle();

    if (profileError) {
      console.error("Admin role lookup error:", profileError.message);

      return res.status(500).json({
        success: false,
        message: "Could not verify administrator permissions.",
      });
    }

    if (!profile) {
      return res.status(403).json({
        success: false,
        message: "User profile not found.",
      });
    }

    // Only ADMIN accounts are allowed
    if (profile.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        message: "Access denied. Administrator permissions required.",
      });
    }

    // Attach verified administrator information
    req.userId = profile.id;
    req.user = profile;

    next();
  } catch (error) {
    console.error("Admin authentication error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Administrator authentication failed.",
    });
  }
};