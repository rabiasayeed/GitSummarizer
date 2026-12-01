import supabaseAuth from "../config/supabaseAuth.js";
import supabase from "../config/supabase.js";

// REGISTER USER
export const registerUser = async (req, res) => {
  try {
    if (!supabaseAuth || !supabase) {
      return res.status(503).json({
        success: false,
        message: "Authentication is not configured.",
      });
    }

    const { name, email, password } = req.body;

    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

    const normalizedName =
      typeof name === "string" ? name.trim() : "";

    if (!normalizedName || !normalizedEmail || typeof password !== "string") {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must contain at least 8 characters.",
      });
    }

    // Create account in Supabase Auth
    const { data, error } = await supabaseAuth.auth.signUp({
      email: normalizedEmail,
      password,
      options: {
        data: {
          name: normalizedName,
        },
      },
    });

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    if (!data.user) {
      return res.status(400).json({
        success: false,
        message: "User registration failed.",
      });
    }

    // New public registrations always receive USER role
    const { error: profileError } = await supabase
      .from("users")
      .upsert(
        {
          id: data.user.id,
          name: normalizedName,
          email: normalizedEmail,
          role: "USER",
        },
        {
          onConflict: "id",
        }
      );

    if (profileError) {
      console.error("Profile creation error:", profileError);

      return res.status(500).json({
        success: false,
        message: "Account created, but profile creation failed.",
      });
    }

    return res.status(201).json({
      success: true,
      message: data.session
        ? "Registration successful."
        : "Registration successful. Please verify your email.",
      user: {
        id: data.user.id,
        name: normalizedName,
        email: normalizedEmail,
        role: "USER",
      },
      session: data.session,
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};


// LOGIN USER / ADMIN
export const loginUser = async (req, res) => {
  try {
    if (!supabaseAuth || !supabase) {
      return res.status(503).json({
        success: false,
        message: "Authentication is not configured.",
      });
    }

    const { email, password } = req.body;

    const normalizedEmail =
      typeof email === "string" ? email.trim().toLowerCase() : "";

    if (!normalizedEmail || typeof password !== "string" || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    // Authenticate with Supabase
    const { data, error } =
      await supabaseAuth.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

    if (error || !data.user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Retrieve trusted role from PostgreSQL
    const { data: profile, error: profileError } = await supabase
      .from("users")
      .select("id, name, email, role")
      .eq("id", data.user.id)
      .maybeSingle();

    if (profileError) {
      console.error("Profile lookup error:", profileError);

      return res.status(500).json({
        success: false,
        message: "Could not retrieve account information.",
      });
    }

    if (!profile) {
      return res.status(403).json({
        success: false,
        message: "User profile not found. Please contact support.",
      });
    }

    const role = profile.role === "ADMIN" ? "ADMIN" : "USER";

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      user: {
        id: data.user.id,
        email: profile.email,
        name: profile.name,
        role,
      },
      session: data.session,
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};