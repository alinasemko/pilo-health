import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { createHash, randomBytes } from "crypto";
import { RegisterBody, LoginBody } from "@workspace/api-zod";

const router = Router();

function hashPassword(password: string, salt: string): string {
  return createHash("sha256").update(salt + password).digest("hex");
}

function generateId(): string {
  return randomBytes(16).toString("hex");
}

function generateToken(userId: string): string {
  const secret = process.env.JWT_SECRET ?? "pilo-secret-key";
  const payload = `${userId}:${Date.now()}`;
  const sig = createHash("sha256").update(secret + payload).digest("hex");
  return Buffer.from(JSON.stringify({ userId, sig, ts: Date.now() })).toString("base64");
}

function verifyToken(token: string): string | null {
  try {
    const decoded = JSON.parse(Buffer.from(token, "base64").toString());
    const secret = process.env.JWT_SECRET ?? "pilo-secret-key";
    const payload = `${decoded.userId}:${decoded.ts}`;
    const expectedSig = createHash("sha256").update(secret + payload).digest("hex");
    if (decoded.sig !== expectedSig) return null;
    return decoded.userId;
  } catch {
    return null;
  }
}

export function extractUserId(req: any): string | null {
  const auth = req.headers["authorization"];
  if (!auth || !auth.startsWith("Bearer ")) return null;
  return verifyToken(auth.slice(7));
}

function formatUser(user: any) {
  return {
    id: user.id,
    email: user.email,
    name: user.name ?? undefined,
    stripeCustomerId: user.stripeCustomerId ?? null,
    stripeSubscriptionId: user.stripeSubscriptionId ?? null,
    createdAt: user.createdAt.toISOString(),
  };
}

router.post("/register", async (req, res) => {
  const parsed = RegisterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { email, password, name } = parsed.data;

  try {
    const existing = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase())).limit(1);
    if (existing.length > 0) {
      res.status(409).json({ error: "Email already registered" });
      return;
    }

    const salt = randomBytes(16).toString("hex");
    const passwordHash = `${salt}:${hashPassword(password, salt)}`;
    const id = generateId();

    const [user] = await db.insert(usersTable).values({
      id,
      email: email.toLowerCase(),
      name: name ?? null,
      passwordHash,
    }).returning();

    const token = generateToken(user.id);
    res.json({ user: formatUser(user), token });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ error: "Registration failed" });
  }
});

router.post("/login", async (req, res) => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { email, password } = parsed.data;

  try {
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email.toLowerCase())).limit(1);
    if (!user) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const [salt, storedHash] = user.passwordHash.split(":");
    const hash = hashPassword(password, salt);
    if (hash !== storedHash) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const token = generateToken(user.id);
    res.json({ user: formatUser(user), token });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ error: "Login failed" });
  }
});

router.post("/logout", (_req, res) => {
  res.json({ success: true });
});

router.get("/me", async (req, res) => {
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
    res.json({ user: formatUser(user) });
  } catch (err) {
    console.error("Get me error:", err);
    res.status(500).json({ error: "Failed to get user" });
  }
});

export default router;
