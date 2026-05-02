import { Router } from "express";
import { getAuth } from "@clerk/express";
import { db, postsTable, commentsTable } from "@workspace/db";
import { eq, desc, ilike, sql, count } from "drizzle-orm";
import {
  ListPostsQueryParams,
  CreatePostBody,
  GetPostParams,
  UpdatePostParams,
  UpdatePostBody,
  DeletePostParams,
  GetRecentPostsQueryParams,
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

// GET /posts/recent — must come before /posts/:id
router.get("/posts/recent", async (req, res) => {
  const parsed = GetRecentPostsQueryParams.safeParse(req.query);
  const limit = parsed.success ? parsed.data.limit : 6;

  const rows = await db
    .select({
      id: postsTable.id,
      title: postsTable.title,
      content: postsTable.content,
      excerpt: postsTable.excerpt,
      authorId: postsTable.authorId,
      authorName: postsTable.authorName,
      authorImageUrl: postsTable.authorImageUrl,
      createdAt: postsTable.createdAt,
      updatedAt: postsTable.updatedAt,
      commentCount: sql<number>`(select count(*) from comments where comments.post_id = ${postsTable.id})::int`,
    })
    .from(postsTable)
    .orderBy(desc(postsTable.createdAt))
    .limit(limit);

  const total = await db.select({ count: count() }).from(postsTable);

  res.json({ posts: rows, total: total[0]?.count ?? 0 });
});

// GET /posts
router.get("/posts", async (req, res) => {
  const parsed = ListPostsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error });
  }
  const { search, authorId, limit, offset } = parsed.data;

  let query = db
    .select({
      id: postsTable.id,
      title: postsTable.title,
      content: postsTable.content,
      excerpt: postsTable.excerpt,
      authorId: postsTable.authorId,
      authorName: postsTable.authorName,
      authorImageUrl: postsTable.authorImageUrl,
      createdAt: postsTable.createdAt,
      updatedAt: postsTable.updatedAt,
      commentCount: sql<number>`(select count(*) from comments where comments.post_id = ${postsTable.id})::int`,
    })
    .from(postsTable)
    .$dynamic();

  if (search) {
    query = query.where(ilike(postsTable.title, `%${search}%`));
  }
  if (authorId) {
    query = query.where(eq(postsTable.authorId, authorId));
  }

  const rows = await query.orderBy(desc(postsTable.createdAt)).limit(limit).offset(offset);
  const totalQ = await db.select({ count: count() }).from(postsTable);

  res.json({ posts: rows, total: totalQ[0]?.count ?? 0 });
});

// POST /posts
router.post("/posts", requireAuth, async (req, res) => {
  const parsed = CreatePostBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error });
  }

  const auth = getAuth(req);
  const userId = auth?.userId!;
  const user = auth?.sessionClaims;
  const authorName = (user?.["name"] as string) || (user?.["email"] as string) || "Anonymous";
  const authorImageUrl = (user?.["image_url"] as string) || null;

  const [post] = await db
    .insert(postsTable)
    .values({
      ...parsed.data,
      authorId: userId,
      authorName,
      authorImageUrl,
    })
    .returning();

  res.status(201).json({ ...post, commentCount: 0 });
});

// GET /posts/:id
router.get("/posts/:id", async (req, res) => {
  const parsed = GetPostParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid post id" });
  }

  const [post] = await db
    .select({
      id: postsTable.id,
      title: postsTable.title,
      content: postsTable.content,
      excerpt: postsTable.excerpt,
      authorId: postsTable.authorId,
      authorName: postsTable.authorName,
      authorImageUrl: postsTable.authorImageUrl,
      createdAt: postsTable.createdAt,
      updatedAt: postsTable.updatedAt,
      commentCount: sql<number>`(select count(*) from comments where comments.post_id = ${postsTable.id})::int`,
    })
    .from(postsTable)
    .where(eq(postsTable.id, parsed.data.id));

  if (!post) return res.status(404).json({ error: "Post not found" });

  const comments = await db
    .select()
    .from(commentsTable)
    .where(eq(commentsTable.postId, parsed.data.id))
    .orderBy(desc(commentsTable.createdAt));

  res.json({ ...post, comments });
});

// PUT /posts/:id
router.put("/posts/:id", requireAuth, async (req, res) => {
  const paramParsed = UpdatePostParams.safeParse({ id: Number(req.params.id) });
  const bodyParsed = UpdatePostBody.safeParse(req.body);
  if (!paramParsed.success || !bodyParsed.success) {
    return res.status(400).json({ error: "Invalid input" });
  }

  const auth = getAuth(req);
  const userId = auth?.userId!;

  const [existing] = await db
    .select()
    .from(postsTable)
    .where(eq(postsTable.id, paramParsed.data.id));

  if (!existing) return res.status(404).json({ error: "Not found" });
  if (existing.authorId !== userId) return res.status(403).json({ error: "Forbidden" });

  const [updated] = await db
    .update(postsTable)
    .set({ ...bodyParsed.data, updatedAt: new Date() })
    .where(eq(postsTable.id, paramParsed.data.id))
    .returning();

  const commentCount = await db
    .select({ count: count() })
    .from(commentsTable)
    .where(eq(commentsTable.postId, updated.id));

  res.json({ ...updated, commentCount: commentCount[0]?.count ?? 0 });
});

// DELETE /posts/:id
router.delete("/posts/:id", requireAuth, async (req, res) => {
  const parsed = DeletePostParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) return res.status(400).json({ error: "Invalid id" });

  const auth = getAuth(req);
  const userId = auth?.userId!;

  const [existing] = await db
    .select()
    .from(postsTable)
    .where(eq(postsTable.id, parsed.data.id));

  if (!existing) return res.status(404).json({ error: "Not found" });
  if (existing.authorId !== userId) return res.status(403).json({ error: "Forbidden" });

  await db.delete(commentsTable).where(eq(commentsTable.postId, parsed.data.id));
  await db.delete(postsTable).where(eq(postsTable.id, parsed.data.id));

  res.status(204).send();
});

// GET /stats/summary
router.get("/stats/summary", async (_req, res) => {
  const [totalPosts] = await db.select({ count: count() }).from(postsTable);
  const [totalComments] = await db.select({ count: count() }).from(commentsTable);

  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const recentPosts = await db
    .select({ count: count() })
    .from(postsTable)
    .where(sql`${postsTable.createdAt} >= ${oneWeekAgo}`);

  res.json({
    totalPosts: totalPosts?.count ?? 0,
    totalComments: totalComments?.count ?? 0,
    recentPostsCount: recentPosts[0]?.count ?? 0,
  });
});

export default router;
