import { format } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { useUser, Show } from "@clerk/react";
import { useDeleteComment, getListCommentsQueryKey, getGetPostQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { Comment } from "@workspace/api-client-react";

export function CommentList({ comments, postId }: { comments: Comment[]; postId: number }) {
  const { user } = useUser();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const deleteComment = useDeleteComment();

  const handleDelete = (commentId: number) => {
    if (!confirm("Are you sure you want to delete this comment?")) return;

    deleteComment.mutate(
      { id: commentId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListCommentsQueryKey(postId) });
          queryClient.invalidateQueries({ queryKey: getGetPostQueryKey(postId) });
          toast({ title: "Comment deleted" });
        },
        onError: () => {
          toast({ title: "Error", description: "Failed to delete comment", variant: "destructive" });
        },
      }
    );
  };

  if (!comments.length) {
    return (
      <div className="text-center py-12 text-muted-foreground border border-dashed rounded-lg bg-secondary/20">
        <p>No comments yet. Be the first to share your thoughts!</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {comments.map((comment) => (
        <div key={comment.id} className="flex gap-4 p-4 rounded-lg bg-secondary/10" data-testid={`comment-${comment.id}`}>
          <Avatar className="h-10 w-10 shrink-0 border bg-background">
            <AvatarImage src={comment.authorImageUrl || undefined} alt={comment.authorName} />
            <AvatarFallback>{comment.authorName.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-1.5 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 truncate">
                <span className="font-medium text-sm text-foreground truncate">{comment.authorName}</span>
                <span className="text-xs text-muted-foreground shrink-0">
                  {format(new Date(comment.createdAt), "MMM d, yyyy")}
                </span>
              </div>
              <Show when="signed-in">
                {user?.id === comment.authorId && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                    onClick={() => handleDelete(comment.id)}
                    disabled={deleteComment.isPending}
                    data-testid={`button-delete-comment-${comment.id}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </Show>
            </div>
            <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap break-words">{comment.content}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
