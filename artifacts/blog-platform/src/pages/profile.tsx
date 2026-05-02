import { Layout } from "@/components/layout/layout";
import { useGetMyProfile, useListPosts } from "@workspace/api-client-react";
import { useUser } from "@clerk/react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PostCard } from "@/components/posts/post-card";
import { FileText, MessageCircle, Calendar } from "lucide-react";
import { format } from "date-fns";

export default function Profile() {
  const { user } = useUser();
  const { data: profile, isLoading: profileLoading } = useGetMyProfile();
  const { data: postsData, isLoading: postsLoading } = useListPosts({ authorId: user?.id });

  return (
    <Layout>
      <div className="py-12 px-4 max-w-4xl mx-auto w-full space-y-12">
        {/* Header section */}
        <div className="flex flex-col md:flex-row items-center md:items-start gap-8 text-center md:text-left">
          <Avatar className="h-32 w-32 border-4 border-background shadow-lg">
            <AvatarImage src={user?.imageUrl} alt={user?.fullName || "User"} />
            <AvatarFallback className="text-4xl">{user?.firstName?.charAt(0) || "U"}</AvatarFallback>
          </Avatar>
          
          <div className="space-y-4 flex-1">
            <div>
              <h1 className="font-serif text-4xl font-bold tracking-tight">{user?.fullName}</h1>
              <p className="text-muted-foreground mt-1 text-lg">{user?.primaryEmailAddress?.emailAddress}</p>
            </div>
            
            <div className="flex flex-wrap justify-center md:justify-start gap-4">
              <Card className="bg-secondary/20 border-none shadow-none flex-1 min-w-[120px]">
                <CardContent className="p-4 flex flex-col items-center justify-center space-y-1">
                  <div className="flex items-center text-muted-foreground text-sm">
                    <FileText className="w-4 h-4 mr-1.5" />
                    Posts
                  </div>
                  {profileLoading ? <Skeleton className="h-8 w-12" /> : (
                    <span className="text-2xl font-bold">{profile?.postCount || 0}</span>
                  )}
                </CardContent>
              </Card>
              
              <Card className="bg-secondary/20 border-none shadow-none flex-1 min-w-[120px]">
                <CardContent className="p-4 flex flex-col items-center justify-center space-y-1">
                  <div className="flex items-center text-muted-foreground text-sm">
                    <MessageCircle className="w-4 h-4 mr-1.5" />
                    Comments
                  </div>
                  {profileLoading ? <Skeleton className="h-8 w-12" /> : (
                    <span className="text-2xl font-bold">{profile?.commentCount || 0}</span>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-secondary/20 border-none shadow-none flex-1 min-w-[120px]">
                <CardContent className="p-4 flex flex-col items-center justify-center space-y-1">
                  <div className="flex items-center text-muted-foreground text-sm">
                    <Calendar className="w-4 h-4 mr-1.5" />
                    Joined
                  </div>
                  {profileLoading ? <Skeleton className="h-8 w-24" /> : (
                    <span className="font-medium mt-1">
                      {profile?.joinedAt ? format(new Date(profile.joinedAt), "MMM yyyy") : "Recently"}
                    </span>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* Posts list */}
        <div className="space-y-6 pt-8 border-t border-border">
          <h2 className="font-serif text-2xl font-bold tracking-tight">Your Published Stories</h2>
          
          {postsLoading ? (
            <div className="space-y-8">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex flex-col space-y-3">
                  <Skeleton className="h-8 w-3/4" />
                  <Skeleton className="h-20 w-full" />
                </div>
              ))}
            </div>
          ) : postsData?.posts.length === 0 ? (
            <div className="text-center py-16 bg-secondary/10 rounded-xl border border-dashed">
              <p className="text-muted-foreground mb-4">You haven't published any stories yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {postsData?.posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
