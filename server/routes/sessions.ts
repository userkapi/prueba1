import { Router } from "express";
import { z } from "zod";
import { createHash, randomBytes } from "crypto";
import { getCollection, ObjectId } from "../db/mongo";

const router = Router();

const createSessionSchema = z.object({ user_id: z.string() });

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

// Create session: returns plain token once
router.post("/", async (req, res) => {
  try {
    const { user_id } = createSessionSchema.parse(req.body);
    const users = await getCollection("users");
    const user = await users.findOne({ _id: new ObjectId(user_id), deleted_at: { $exists: false } });
    if (!user) return res.status(400).json({ error: "Invalid user_id" });

    const token = randomBytes(32).toString("hex");
    const session_token = hashToken(token);

    const sessions = await getCollection("user_sessions");
    const now = new Date();
    const expires_at = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 30); // 30 days
    const doc = {
      user_id: new ObjectId(user_id),
      session_token,
      created_at: now,
      last_accessed_at: now,
      expires_at,
    };
    const result = await sessions.insertOne(doc);
    res.status(201).json({ id: result.insertedId, token, user_id });
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

// Validate session token
router.post("/validate", async (req, res) => {
  const token = String(req.body?.token || "");
  if (!token) return res.status(400).json({ valid: false });
  const sessions = await getCollection("user_sessions");
  const session = await sessions.findOne({ session_token: hashToken(token), expires_at: { $gt: new Date() } });
  if (!session) return res.json({ valid: false });
  await sessions.updateOne({ _id: session._id }, { $set: { last_accessed_at: new Date() } });
  res.json({ valid: true, user_id: session.user_id });
});

// Revoke session by id
router.delete("/:id", async (req, res) => {
  try {
    const id = new ObjectId(req.params.id);
    const sessions = await getCollection("user_sessions");
    await sessions.deleteOne({ _id: id });
    res.status(204).end();
  } catch {
    res.status(400).json({ error: "Invalid id" });
  }
});

export default router;
