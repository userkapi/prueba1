import { Router } from "express";
import { z } from "zod";
import { getCollection, ObjectId } from "../db/mongo";

const router = Router();

const storySchema = z.object({
  user_id: z.string(),
  content: z.string().min(1).max(1000),
  mood: z.number().int().min(1).max(5),
  category: z.string().min(1),
  tags: z.array(z.string()).optional(),
  is_anonymous: z.boolean().optional().default(true),
});

// Create story
router.post("/", async (req, res) => {
  try {
    const data = storySchema.parse(req.body);
    const stories = await getCollection("stories");
    const users = await getCollection("users");

    const author = await users.findOne({ _id: new ObjectId(data.user_id) });
    if (!author) return res.status(400).json({ error: "Invalid user_id" });

    const word_count = data.content.trim().split(/\s+/).length;
    const estimated_read_time = Math.max(1, Math.ceil(word_count / 200));

    const now = new Date();
    const doc = {
      user_id: new ObjectId(data.user_id),
      content: data.content,
      mood: data.mood,
      category: data.category,
      tags: data.tags ?? [],
      is_anonymous: data.is_anonymous ?? true,
      word_count,
      estimated_read_time,
      moderation_status: "pending",
      moderation_score: 0,
      moderation_flags: [],
      reactions_count: 0,
      reports_count: 0,
      created_at: now,
      updated_at: now,
    };

    const result = await stories.insertOne(doc);
    res.status(201).json({ id: result.insertedId, ...doc });
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

// List stories with filters
router.get("/", async (req, res) => {
  const stories = await getCollection("stories");
  const users = await getCollection("users");

  const limit = Math.min(parseInt(String(req.query.limit ?? "20"), 10) || 20, 100);
  const offset = parseInt(String(req.query.offset ?? "0"), 10) || 0;
  const category = req.query.category as string | undefined;
  const mood = req.query.mood ? parseInt(String(req.query.mood), 10) : undefined;
  const userId = req.query.user_id as string | undefined;

  const query: any = { deleted_at: { $exists: false } };
  if (category) query.category = category;
  if (mood) query.mood = mood;
  if (userId) query.user_id = new ObjectId(userId);

  const items = await stories
    .find(query)
    .sort({ created_at: -1 })
    .skip(offset)
    .limit(limit)
    .toArray();

  const userIds = items.map((s) => s.user_id).filter(Boolean);
  const authors = await users
    .find({ _id: { $in: userIds } })
    .project({ username: 1, display_name: 1, avatar_color: 1 })
    .toArray();
  const authorMap = new Map(authors.map((u) => [String(u._id), u]));

  const enriched = items.map((s) => ({
    ...s,
    id: s._id,
    username: authorMap.get(String(s.user_id))?.username,
    display_name: authorMap.get(String(s.user_id))?.display_name,
    avatar_color: authorMap.get(String(s.user_id))?.avatar_color,
  }));

  res.json(enriched);
});

// Get story by id
router.get("/:id", async (req, res) => {
  try {
    const id = new ObjectId(req.params.id);
    const stories = await getCollection("stories");
    const users = await getCollection("users");

    const story = await stories.findOne({ _id: id, deleted_at: { $exists: false } });
    if (!story) return res.status(404).json({ error: "Not found" });

    const author = story.user_id ? await users.findOne({ _id: story.user_id }) : null;

    res.json({
      ...story,
      id: story._id,
      username: author?.username,
      display_name: author?.display_name,
      avatar_color: author?.avatar_color,
    });
  } catch {
    res.status(400).json({ error: "Invalid id" });
  }
});

// Update story
router.patch("/:id", async (req, res) => {
  try {
    const id = new ObjectId(req.params.id);
    const updates = req.body ?? {};
    const stories = await getCollection("stories");

    const allowed = [
      "content","mood","category","tags","is_anonymous","moderation_status","moderation_score","moderation_flags","reactions_count","reports_count","deleted_at"
    ];
    const safe: Record<string, any> = {};
    for (const k of Object.keys(updates)) if (allowed.includes(k)) safe[k] = updates[k];
    safe.updated_at = new Date();

    const result = await stories.findOneAndUpdate({ _id: id }, { $set: safe }, { returnDocument: "after" });
    if (!result) return res.status(404).json({ error: "Not found" });
    res.json({ ...result, id: (result as any)._id });
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

// Delete story (soft)
router.delete("/:id", async (req, res) => {
  try {
    const id = new ObjectId(req.params.id);
    const stories = await getCollection("stories");
    await stories.updateOne({ _id: id }, { $set: { deleted_at: new Date() } });
    res.status(204).end();
  } catch {
    res.status(400).json({ error: "Invalid id" });
  }
});

export default router;
