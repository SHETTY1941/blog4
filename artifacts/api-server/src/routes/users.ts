import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db, postsTable, commentsTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";

const router = Router();

const requireAuth = (req: any, res: any, next: any) => {
  const auth = getAuth(req);
  const userId = auth?.sessionClaims?.userId || auth?.userId;
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  (req as any).userId = userId;
  next();
};

// GET /users/me
router.get("/users/me", requireAuth, async (req, res) => {
  const auth = getAuth(req);
  const userId = auth?.userId!;
  const user = auth?.sessionClaims;

  const [postCount] = await db
    .select({ count: count() })
    .from(postsTable)
    .where(eq(postsTable.authorId, userId));

  const [commentCount] = await db
    .select({ count: count() })
    .from(commentsTable)
    .where(eq(commentsTable.authorId, userId));

  res.json({
    userId,
    name: (user?.["name"] as string) || (user?.["email"] as string) || "Anonymous",
    imageUrl: (user?.["image_url"] as string) || null,
    postCount: postCount?.count ?? 0,
    commentCount: commentCount?.count ?? 0,
    joinedAt: null,
  });
});

export default router;
