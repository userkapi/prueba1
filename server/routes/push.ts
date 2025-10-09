import { Router } from "express";
import webPush from "web-push";
import { getCollection } from "../db/mongo";

const router = Router();

const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY || "";
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY || "";
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || "mailto:admin@example.com";

if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  webPush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
}

router.get("/public-key", (_req, res) => {
  res.json({ publicKey: VAPID_PUBLIC_KEY || null });
});

router.post("/subscribe", async (req, res) => {
  try {
    const sub = req.body;
    if (!sub || !sub.endpoint) return res.status(400).json({ ok: false, error: "Invalid subscription" });
    const col = await getCollection("push_subscriptions");
    const now = new Date();
    await col.updateOne(
      { endpoint: sub.endpoint },
      { $set: { ...sub, updated_at: now }, $setOnInsert: { created_at: now } },
      { upsert: true }
    );
    res.json({ ok: true });
  } catch (e: any) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

router.post("/test", async (_req, res) => {
  try {
    if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
      return res.status(400).json({ ok: false, error: "VAPID keys not configured" });
    }
    const col = await getCollection("push_subscriptions");
    const sub = await col.findOne();
    if (!sub) return res.status(404).json({ ok: false, error: "No subscription" });
    await webPush.sendNotification(sub, JSON.stringify({ title: "TIOSKAP", message: "Notificación de prueba", url: "/" }));
    res.json({ ok: true });
  } catch (e: any) {
    res.status(500).json({ ok: false, error: e.message });
  }
});

export default router;
