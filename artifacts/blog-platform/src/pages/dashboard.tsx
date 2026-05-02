import { useState } from "react";
import { Link } from "wouter";
import { Layout } from "@/components/layout/layout";
import { useGetSummaryStats, useListPosts, useDeletePost, getListPostsQueryKey, getGetSummaryStatsQueryKey } from "@workspace/api-client-react";
import { PostCard } from "@/components/posts/post-card";
import { useUser } from "@clerk/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, MessageCircle, BarChart3, Plus, MoreVertical, Edit2, Trash2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function Dashboard() {
  const { user } = useUser();
  const { data: stats, isLoading: statsLoading } = useGetSummaryStats();
  const { data: postsData, isLoading: postsLoading } = useListPosts({ authorId: user?.id });
  const deletePost = useDeletePost();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleDelete = (id: number) => {
    if (!confirm("Are you sure you want to delete this post? This action cannot be undone.")) return;

    deletePost.mutate(
      { id },
      {
        onSuccess: () => {
          toast({ title: "Post deleted successfully" });
          queryClient.invalidateQueries({ queryKey: getListPostsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetSummaryStatsQueryKey() });
        },
        onError: () => {
          toast({ title: "Error deleting post", variant: "destructive" });
        }
      }
    );
  };

  return (
    <Layout>
      <div className="py-12 px-4 max-w-5xl mx-auto space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="font-serif text-4xl font-bold tracking-tight mb-2">Dashboard</h1>
            <p className="text-muted-foreground text-lg">Welcome back, {user?.firstName || "Writer"}. Here's an overview of your writing.</p>
          </div>
          <Link href="/posts/new">
            <Button size="lg" className="shrink-0" data-testid="button-new-post">
              <Plus className="mr-2 h-5 w-5" />
              Write a Post
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Posts</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-3xl font-bold">{stats?.totalPosts || 0}</div>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Comments</CardTitle>
              <MessageCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-3xl font-bold">{stats?.totalComments || 0}</div>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Recent Activity</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {statsLoading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <div className="text-3xl font-bold">{stats?.recentPostsCount || 0}</div>
              )}
              <p className="text-xs text-muted-foreground mt-1">posts in the last 30 days</p>
            </CardContent>
          </Card>
        </div>

        <div>
          <div className="flex items-center justify-between mb-8 border-b border-border pb-4">
            <h2 className="font-serif text-2xl font-bold tracking-tight">Your Stories</h2>
          </div>

          {postsLoading ? (
            <div className="space-y-8">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex flex-col space-y-3">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-1/4" />
                </div>
              ))}
            </div>
          ) : postsData?.posts.length === 0 ? (
            <div className="text-center py-24 bg-secondary/30 rounded-xl border border-dashed">
              <div className="mx-auto w-16 h-16 bg-background rounded-full flex items-center justify-center mb-4 text-muted-foreground shadow-sm">
                <FileText className="w-8 h-8" />
              </div>
              <h3 className="font-serif text-xl font-bold mb-2">You haven't written any posts yet</h3>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">Your stories will appear here. Start writing to share your thoughts with the world.</p>
              <Link href="/posts/new">
                <Button>Create Your First Post</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {postsData?.posts.map((post) => (
                <div key={post.id} className="relative group">
                  <PostCard post={post} className="pr-12" />
                  <div className="absolute right-0 top-8 opacity-0 group-hover:opacity-100 transition-opacity">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="h-4 w-4" />
                          <span className="sr-only">Open menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link href={`/posts/${post.id}/edit`} className="flex items-center cursor-pointer">
                            <Edit2 className="mr-2 h-4 w-4" />
                            <span>Edit Post</span>
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-destructive focus:text-destructive cursor-pointer"
                          onClick={() => handleDelete(post.id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          <span>Delete</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
