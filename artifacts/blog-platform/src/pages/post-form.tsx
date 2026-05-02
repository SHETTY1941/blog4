import { useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Layout } from "@/components/layout/layout";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  useCreatePost,
  useUpdatePost,
  useGetPost,
  getGetPostQueryKey,
  getListPostsQueryKey,
  getGetSummaryStatsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

const postSchema = z.object({
  title: z.string().min(1, "Title is required").max(100, "Title is too long"),
  excerpt: z.string().max(300, "Excerpt is too long").optional(),
  content: z.string().min(10, "Content must be at least 10 characters"),
});

type PostFormValues = z.infer<typeof postSchema>;

export default function PostForm() {
  const [, setLocation] = useLocation();
  const params = useParams();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const isEdit = !!params.id && params.id !== "new";
  const postId = isEdit ? Number(params.id) : undefined;

  const { data: post, isLoading: postLoading } = useGetPost(postId!, {
    query: { enabled: isEdit, queryKey: getGetPostQueryKey(postId!) },
  });

  const createPost = useCreatePost();
  const updatePost = useUpdatePost();

  const form = useForm<PostFormValues>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      title: "",
      excerpt: "",
      content: "",
    },
  });

  useEffect(() => {
    if (isEdit && post) {
      form.reset({
        title: post.title,
        excerpt: post.excerpt || "",
        content: post.content,
      });
    }
  }, [isEdit, post, form]);

  const onSubmit = (data: PostFormValues) => {
    if (isEdit) {
      updatePost.mutate(
        { id: postId!, data },
        {
          onSuccess: (updatedPost) => {
            queryClient.invalidateQueries({ queryKey: getGetPostQueryKey(updatedPost.id) });
            queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() });
            toast({ title: "Post updated successfully" });
            setLocation(`/posts/${updatedPost.id}`);
          },
          onError: () => {
            toast({ title: "Failed to update post", variant: "destructive" });
          },
        }
      );
    } else {
      createPost.mutate(
        { data },
        {
          onSuccess: (newPost) => {
            queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() });
            queryClient.invalidateQueries({ queryKey: getGetSummaryStatsQueryKey() });
            toast({ title: "Post published successfully" });
            setLocation(`/posts/${newPost.id}`);
          },
          onError: () => {
            toast({ title: "Failed to publish post", variant: "destructive" });
          },
        }
      );
    }
  };

  const isPending = createPost.isPending || updatePost.isPending;

  return (
    <Layout>
      <div className="py-12 px-4 max-w-3xl mx-auto w-full">
        <div className="mb-8">
          <h1 className="font-serif text-4xl font-bold tracking-tight">
            {isEdit ? "Edit Post" : "Write a new post"}
          </h1>
        </div>

        {isEdit && postLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8" data-testid="form-post">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="A captivating title..."
                        className="font-serif text-2xl h-14 bg-background"
                        {...field}
                        data-testid="input-post-title"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="excerpt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Excerpt (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="A brief summary of your post..."
                        className="resize-none h-20 bg-background"
                        {...field}
                        data-testid="input-post-excerpt"
                      />
                    </FormControl>
                    <FormDescription>Appears in post lists and previews.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Content</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Tell your story..."
                        className="min-h-[400px] bg-background font-sans text-base leading-relaxed resize-y"
                        {...field}
                        data-testid="input-post-content"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setLocation(isEdit ? `/posts/${postId}` : "/dashboard")}
                  data-testid="button-cancel-post"
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isPending} data-testid="button-submit-post">
                  {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {isEdit ? "Update Post" : "Publish Post"}
                </Button>
              </div>
            </form>
          </Form>
        )}
      </div>
    </Layout>
  );
}
