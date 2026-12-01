import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import supabase from "./config/supabase.js";

import authRoutes from "./routes/authRoutes.js";
import analyzeRoutes from "./routes/analyzeRoutes.js";
import historyRoutes from "./routes/historyRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  })
);

app.use(express.json({ limit: "1mb" }));

// Home route
app.get("/", (_req, res) =>
  res.json({
    success: true,
    message: "GitSummarizer Backend is running!",
  })
);

// Health check
app.get("/api/health", (_req, res) =>
  res.json({
    success: true,
    databaseConfigured: Boolean(supabase),
    aiConfigured: Boolean(process.env.OPENAI_API_KEY),
    githubAuthenticated: Boolean(process.env.GITHUB_TOKEN),
  })
);

// Application routes
app.use("/api/auth", authRoutes);
app.use("/api/analyze", analyzeRoutes);
app.use("/api/history", historyRoutes);

// Admin routes
app.use("/api/admin", adminRoutes);

// 404 handler
app.use((req, res) =>
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
);

// Error handler
app.use((error, _req, res, _next) => {
  console.error("Unhandled API error:", error);

  res.status(500).json({
    success: false,
    message: "An unexpected server error occurred.",
  });
});

app.listen(PORT, () =>
  console.log(`GitSummarizer API running on http://localhost:${PORT}`)
);

export default app;