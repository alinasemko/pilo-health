import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { getUncachableStripeClient } from "../../stripeClient";
import { CreateCheckoutBody, GetCheckoutSessionParams } from "@workspace/api-zod";
import { extractUserId } from "../auth/index";

const router = Router();

const BUNDLE_PRICE_GBP = 5900;

router.post("/", async (req, res) => {
  const parsed = CreateCheckoutBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Email is required" });
    return;
  }

  const { email } = parsed.data;

  try {
    const stripe = await getUncachableStripeClient();

    const host = req.get("host") ?? "";
    const protocol = req.headers["x-forwarded-proto"] ?? req.protocol;
    const baseUrl = `${protocol}://${host}`;

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      customer_email: email,
      line_items: [
        {
          price_data: {
            currency: "gbp",
            unit_amount: BUNDLE_PRICE_GBP,
            product_data: {
              name: "Pilo Starter Bundle",
              description: "Scalp microscope + 3 months app access. Renews at £7/month thereafter.",
              images: [],
            },
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${baseUrl}/website/confirmation?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${baseUrl}/website/`,
      metadata: {
        email,
        product: "pilo-starter-bundle",
      },
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error("Checkout error:", err);
    res.status(500).json({ error: "Failed to create checkout session" });
  }
});

router.get("/session/:sessionId", async (req, res) => {
  const parsed = GetCheckoutSessionParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid session ID" });
    return;
  }

  const { sessionId } = parsed.data;

  try {
    const stripe = await getUncachableStripeClient();
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (!session) {
      res.status(404).json({ error: "Session not found" });
      return;
    }

    res.json({
      status: session.status ?? "unknown",
      customerEmail: session.customer_details?.email ?? session.customer_email ?? null,
      amountTotal: session.amount_total ?? null,
      currency: session.currency ?? null,
    });
  } catch (err: any) {
    console.error("Get session error:", err);
    if (err?.statusCode === 404) {
      res.status(404).json({ error: "Session not found" });
    } else {
      res.status(500).json({ error: "Failed to retrieve session" });
    }
  }
});

export default router;
