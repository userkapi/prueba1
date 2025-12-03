import { Router } from "express";
import { z } from "zod";
import { getCollection } from "../db/mongo";

const router = Router();

const subscribeSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(100).optional(),
});

router.post("/subscribe", async (req, res) => {
  try {
    const { email, name } = subscribeSchema.parse(req.body);
    const col = await getCollection("newsletter_subscribers");
    const now = new Date();
    await col.updateOne(
      { email: email.toLowerCase() },
      { $set: { email: email.toLowerCase(), name: name || null, updated_at: now }, $setOnInsert: { created_at: now } },
      { upsert: true }
    );
    res.json({ ok: true });
  } catch (e: any) {
    res.status(400).json({ ok: false, error: e.message });
  }
});

export default router;
