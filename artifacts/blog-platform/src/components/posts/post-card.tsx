import { Link } from "wouter";
import { format } from "date-fns";
import { MessageCircle } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Post } from "@workspace/api-client-react";

interface PostCardProps {
  post: Post;
  className?: string;
}

export function PostCard({ post, className = "" }: PostCardProps) {
  return (
    <article className={`group flex flex-col gap-4 py-8 border-b border-border/40 last:border-0 ${className}`} data-testid={`card-post-${post.id}`}>
      <div className="flex items-center gap-3">
        <Avatar className="h-8 w-8">
          <AvatarImage src={post.authorImageUrl || undefined} alt={post.authorName} />
          <AvatarFallback>{post.authorName.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <span className="text-sm font-medium leading-none text-foreground">{post.authorName}</span>
          <span className="text-xs text-muted-foreground mt-1">
            {format(new Date(post.createdAt), "MMM d, yyyy")}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <Link href={`/posts/${post.id}`}>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold tracking-tight text-foreground group-hover:text-primary transition-colors line-clamp-2">
            {post.title}
          </h2>
        </Link>
        <Link href={`/posts/${post.id}`}>
          <p className="text-muted-foreground line-clamp-3 leading-relaxed">
            {post.excerpt || post.content.substring(0, 150) + "..."}
          </p>
        </Link>
      </div>

      <div className="flex items-center justify-between mt-2">
        <Link href={`/posts/${post.id}#comments`} className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors">
          <MessageCircle className="w-4 h-4 mr-1.5" />
          {post.commentCount} {post.commentCount === 1 ? "comment" : "comments"}
        </Link>
      </div>
    </article>
  );
}
