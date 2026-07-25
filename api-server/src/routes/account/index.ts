import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { extractUserId } from "../auth/index";

const router = Router();

router.get("/subscription", async (req, res) => {
  const userId = extractUserId(req);
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
    if (!user) {
      res.status(401).json({ error: "User not found" });
      return;
    }

    if (!user.stripeSubscriptionId) {
      res.json({ subscription: null });
      return;
    }

    try {
      const result = await db.execute(
        sql`SELECT * FROM stripe.subscriptions WHERE id = ${user.stripeSubscriptionId}`
      );
      const sub = result.rows[0];
      if (!sub) {
        res.json({ subscription: null });
        return;
      }

      res.json({
        subscription: {
          id: sub.id as string,
          status: sub.status as string,
          currentPeriodEnd: sub.current_period_end
            ? new Date((sub.current_period_end as number) * 1000).toISOString()
            : null,
          cancelAtPeriodEnd: sub.cancel_at_period_end as boolean,
        },
      });
    } catch {
      res.json({ subscription: null });
    }
  } catch (err) {
    console.error("Get subscription error:", err);
    res.status(500).json({ error: "Failed to get subscription" });
  }
});

export default router;
