import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db, commentsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import {
  ListCommentsParams,
  CreateCommentParams,
  CreateCommentBody,
  DeleteCommentParams,
} from "@workspace/api-zod";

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

// GET /posts/:id/comments
router.get("/posts/:id/comments", async (req, res) => {
  const parsed = ListCommentsParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid post id" });

  const comments = await db
    .select()
    .from(commentsTable)
    .where(eq(commentsTable.postId, parsed.data.id))
    .orderBy(desc(commentsTable.createdAt));

  res.json(comments);
});

// POST /posts/:id/comments
router.post("/posts/:id/comments", requireAuth, async (req, res) => {
  const paramParsed = CreateCommentParams.safeParse({ id: Number(req.params.id) });
  const bodyParsed = CreateCommentBody.safeParse(req.body);

  if (!paramParsed.success || !bodyParsed.success) {
    return res.status(400).json({ error: "Invalid input" });
  }

  const auth = getAuth(req);
  const userId = auth?.userId!;
  const user = auth?.sessionClaims;
  const authorName = (user?.["name"] as string) || (user?.["email"] as string) || "Anonymous";
  const authorImageUrl = (user?.["image_url"] as string) || null;

  const [comment] = await db
    .insert(commentsTable)
    .values({
      postId: paramParsed.data.id,
      authorId: userId,
      authorName,
      authorImageUrl,
      content: bodyParsed.data.content,
    })
    .returning();

  res.status(201).json(comment);
});

// DELETE /comments/:id
router.delete("/comments/:id", requireAuth, async (req, res) => {
  const parsed = DeleteCommentParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });

  const auth = getAuth(req);
  const userId = auth?.userId!;

  const [existing] = await db
    .select()
    .from(commentsTable)
    .where(eq(commentsTable.id, parsed.data.id));

  if (!existing) return res.status(404).json({ error: "Not found" });
  if (existing.authorId !== userId) return res.status(403).json({ error: "Forbidden" });

  await db.delete(commentsTable).where(eq(commentsTable.id, parsed.data.id));
  res.status(204).send();
});

export default router;
