import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { handleLogin, handleSignup } from "./routes/auth";
import { handleGetIntro } from "./routes/document";
import { handleSearchVideos, handleGenerateAssignment, handleGenerateQuiz } from "./routes/learning";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.post("/api/auth/login", handleLogin);
  app.post("/api/auth/signup", handleSignup);
  
  app.get("/api/intro", handleGetIntro);
  
  app.post("/api/demo-request", handleDemo); // Reusing/modifying demo handler
  
  app.get("/api/learning/videos", handleSearchVideos);
  app.post("/api/learning/assignment", handleGenerateAssignment);
  app.post("/api/learning/quiz", handleGenerateQuiz);

  return app;
}
