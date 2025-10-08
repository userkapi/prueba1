import { Router } from "express";
import { z } from "zod";
import { getCollection, ObjectId } from "../db/mongo";

const router = Router();

const prefsSchema = z.object({
  user_id: z.string(),
  language: z.enum(["es", "en"]).optional(),
  theme: z.enum(["light", "dark", "auto"]).optional(),
  notifications_email: z.boolean().optional(),
  notifications_push: z.boolean().optional(),
  crisis_alerts_enabled: z.boolean().optional(),
  kapi_voice: z.string().optional(),
  kapi_music_playlist: z.array(z.string()).optional(),
  walk_minutes: z.number().int().min(5).max(180).optional(),
  walk_audio_url: z.string().url().optional(),
});

// Get preferences by user
router.get("/:userId", async (req, res) => {
  try {
    const userId = new ObjectId(req.params.userId);
    const prefsCol = await getCollection("preferences");
    const doc = await prefsCol.findOne({ user_id: userId });
    res.json(doc ? { ...doc, id: doc._id } : null);
  } catch {
    res.status(400).json({ error: "Invalid user id" });
  }
});

// Upsert preferences
router.patch("/:userId", async (req, res) => {
  try {
    const userId = new ObjectId(req.params.userId);
    const updates = prefsSchema.partial().parse({ ...req.body, user_id: String(userId) });

    const prefsCol = await getCollection("preferences");
    const now = new Date();
    const result = await prefsCol.findOneAndUpdate(
      { user_id: userId },
      { $set: { ...updates, user_id: userId, updated_at: now }, $setOnInsert: { created_at: now } },
      { upsert: true, returnDocument: "after" }
    );

    res.json({ ...result, id: (result as any)._id });
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

export default router;
