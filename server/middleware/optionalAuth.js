import supabase from "../config/supabase.js";

export const attachUser = async (req, _res, next) => {
  try {
    const token = req.get("authorization")?.replace(/^Bearer\s+/i, "");

    console.log("ANALYSIS AUTH CHECK:");
    console.log("Authorization token received:", Boolean(token));

    if (supabase && token) {
      const { data, error } = await supabase.auth.getUser(token);

      if (error) {
        console.error("Supabase authentication error:", error.message);
      }

      req.userId = data?.user?.id || null;

      console.log("Authenticated user ID:", req.userId);
    } else {
      req.userId = null;
      console.log("No token or Supabase client available.");
    }

    next();
  } catch (error) {
    console.error("Authentication middleware error:", error.message);
    req.userId = null;
    next();
  }
};