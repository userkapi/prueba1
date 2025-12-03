import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import usersRouter from "./routes/users";
import storiesRouter from "./routes/stories";
import sessionsRouter from "./routes/sessions";
import preferencesRouter from "./routes/preferences";
import newsletterRouter from "./routes/newsletter";
import { getDb } from "./db/mongo";
import pushRouter from "./routes/push";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // Health check for MongoDB
  app.get("/api/db/health", async (_req, res) => {
    try {
      const db = await getDb();
      const admin = db.admin();
      const info = await admin.ping();
      res.json({ ok: true, info });
    } catch (e: any) {
      res.status(500).json({ ok: false, error: e.message });
    }
  });

  // API routes
  app.use("/api/users", usersRouter);
  app.use("/api/stories", storiesRouter);
  app.use("/api/sessions", sessionsRouter);
  app.use("/api/preferences", preferencesRouter);
  app.use("/api/newsletter", newsletterRouter);
  app.use("/api/push", pushRouter);

  return app;
}
