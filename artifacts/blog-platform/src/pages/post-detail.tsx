import { useParams, Link } from "wouter";
import { format } from "date-fns";
import { Layout } from "@/components/layout/layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { CommentList } from "@/components/comments/comment-list";
import { CommentForm } from "@/components/comments/comment-form";
import { useGetPost, useListComments, getGetPostQueryKey, getListCommentsQueryKey } from "@workspace/api-client-react";
import { Show, useUser } from "@clerk/react";
import { Button } from "@/components/ui/button";
import { Edit2 } from "lucide-react";

export default function PostDetail() {
  const { id } = useParams();
  const postId = Number(id);
  const { user } = useUser();

  const { data: post, isLoading: postLoading } = useGetPost(postId, {
    query: { enabled: !!postId, queryKey: getGetPostQueryKey(postId) },
  });

  const { data: comments, isLoading: commentsLoading } = useListComments(postId, {
    query: { enabled: !!postId, queryKey: getListCommentsQueryKey(postId) },
  });

  if (postLoading) {
    return (
      <Layout>
        <div className="max-w-3xl mx-auto py-12 px-4 space-y-8">
          <Skeleton className="h-12 w-3/4" />
          <div className="flex items-center space-x-4">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-[150px]" />
              <Skeleton className="h-4 w-[100px]" />
            </div>
          </div>
          <div className="space-y-4 pt-8">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        </div>
      </Layout>
    );
  }

  if (!post) {
    return (
      <Layout>
        <div className="max-w-3xl mx-auto py-24 px-4 text-center">
          <h1 className="text-3xl font-bold font-serif mb-4">Post not found</h1>
          <p className="text-muted-foreground mb-8">The post you're looking for doesn't exist or has been removed.</p>
          <Link href="/">
            <Button>Back to home</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const isAuthor = user?.id === post.authorId;

  return (
    <Layout>
      <article className="max-w-3xl mx-auto py-12 px-4 md:py-20 w-full" data-testid={`post-detail-${post.id}`}>
        <header className="mb-12 space-y-8 text-center">
          <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1] text-foreground">
            {post.title}
          </h1>
          
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10 border bg-background">
                <AvatarImage src={post.authorImageUrl || undefined} alt={post.authorName} />
                <AvatarFallback>{post.authorName.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex flex-col items-start">
                <span className="font-medium text-foreground">{post.authorName}</span>
                <span>{format(new Date(post.createdAt), "MMMM d, yyyy")}</span>
              </div>
            </div>
            
            {isAuthor && (
              <Link href={`/posts/${post.id}/edit`}>
                <Button variant="outline" size="sm" className="h-8" data-testid="button-edit-post">
                  <Edit2 className="w-3.5 h-3.5 mr-2" />
                  Edit Post
                </Button>
              </Link>
            )}
          </div>
        </header>

        {post.excerpt && (
          <p className="text-xl md:text-2xl text-muted-foreground mb-12 leading-relaxed font-serif text-center max-w-2xl mx-auto">
            {post.excerpt}
          </p>
        )}

        <div className="prose prose-lg dark:prose-invert prose-p:leading-relaxed prose-headings:font-serif max-w-none mb-16 whitespace-pre-wrap break-words">
          {post.content}
        </div>

        <Separator className="my-12" />

        <section id="comments" className="space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-bold tracking-tight">
              Comments ({post.commentCount})
            </h2>
          </div>

          <Show when="signed-in">
            <div className="mb-10 p-6 bg-secondary/20 rounded-xl border">
              <h3 className="font-medium mb-4">Leave a comment</h3>
              <CommentForm postId={post.id} />
            </div>
          </Show>

          <Show when="signed-out">
            <div className="mb-10 p-8 text-center bg-secondary/20 rounded-xl border border-dashed">
              <h3 className="font-serif font-bold text-lg mb-2">Join the conversation</h3>
              <p className="text-muted-foreground mb-6">Sign in to share your thoughts on this story.</p>
              <div className="flex justify-center gap-4">
                <Link href="/sign-in">
                  <Button variant="outline">Sign In</Button>
                </Link>
                <Link href="/sign-up">
                  <Button>Sign Up</Button>
                </Link>
              </div>
            </div>
          </Show>

          <div className="mt-8">
            {commentsLoading ? (
              <div className="space-y-6">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="flex gap-4">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-16 w-full" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <CommentList comments={comments || []} postId={post.id} />
            )}
          </div>
        </section>
      </article>
    </Layout>
  );
}
