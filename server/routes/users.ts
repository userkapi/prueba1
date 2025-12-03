import { Router } from "express";
import { z } from "zod";
import { getCollection, ObjectId } from "../db/mongo";

const router = Router();

const userSchema = z.object({
  email: z.string().email().optional(),
  username: z.string().min(2),
  display_name: z.string().min(1),
  role: z.enum(["user", "moderator", "admin"]).default("user"),
  avatar_color: z.string().regex(/^#?[0-9a-fA-F]{6}$/),
  is_anonymous: z.boolean().default(true),
  subscription_type: z.enum(["free", "premium", "professional"]).default("free"),
  language: z.enum(["es", "en"]).default("es"),
  theme: z.enum(["light", "dark", "auto"]).default("auto"),
  notifications_email: z.boolean().default(true),
  notifications_push: z.boolean().default(true),
  crisis_alerts_enabled: z.boolean().default(false),
});

// Create user
router.post("/", async (req, res) => {
  try {
    const data = userSchema.parse(req.body);
    const users = await getCollection("users");
    const now = new Date();
    const doc = {
      ...data,
      created_at: now,
      updated_at: now,
      last_login_at: now,
      stories_count: 0,
      reactions_given: 0,
      reactions_received: 0,
      login_streak: 0,
      karma_points: 0,
      email_verified: false,
    };
    const result = await users.insertOne(doc);
    res.status(201).json({ id: result.insertedId, ...doc });
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

// List users (supports ?email=...)
router.get("/", async (req, res) => {
  const users = await getCollection("users");
  const email = typeof req.query.email === 'string' ? req.query.email : undefined;
  if (email) {
    const user = await users.findOne({ email: email, deleted_at: { $exists: false } });
    return res.json(user ? { ...user, id: user._id } : null);
  }

  const limit = Math.min(parseInt(String(req.query.limit ?? "50"), 10) || 50, 200);
  const items = await users
    .find({ deleted_at: { $exists: false } })
    .sort({ created_at: -1 })
    .limit(limit)
    .toArray();
  res.json(items.map((u) => ({ ...u, id: u._id })));
});

// Get user by id
router.get("/:id", async (req, res) => {
  try {
    const id = new ObjectId(req.params.id);
    const users = await getCollection("users");
    const user = await users.findOne({ _id: id, deleted_at: { $exists: false } });
    if (!user) return res.status(404).json({ error: "Not found" });
    res.json({ ...user, id: user._id });
  } catch (e: any) {
    res.status(400).json({ error: "Invalid id" });
  }
});

// Update user
router.patch("/:id", async (req, res) => {
  try {
    const id = new ObjectId(req.params.id);
    const updates = req.body ?? {};
    const users = await getCollection("users");
    const allowed = [
      "username","display_name","email","avatar_color","role","subscription_type","subscription_expires_at","language","theme","notifications_email","notifications_push","crisis_alerts_enabled","last_login_at","stories_count","reactions_given","reactions_received","login_streak","karma_points","deleted_at"
    ];
    const safe: Record<string, any> = {};
    for (const k of Object.keys(updates)) if (allowed.includes(k)) safe[k] = updates[k];
    safe.updated_at = new Date();

    const result = await users.findOneAndUpdate({ _id: id }, { $set: safe }, { returnDocument: "after" });
    if (!result) return res.status(404).json({ error: "Not found" });
    res.json({ ...result, id: (result as any)._id });
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

// Soft delete user
router.delete("/:id", async (req, res) => {
  try {
    const id = new ObjectId(req.params.id);
    const users = await getCollection("users");
    await users.updateOne({ _id: id }, { $set: { deleted_at: new Date() } });
    res.status(204).end();
  } catch (e: any) {
    res.status(400).json({ error: "Invalid id" });
  }
});

export default router;
