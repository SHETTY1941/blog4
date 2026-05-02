import { useGetRecentPosts } from "@workspace/api-client-react";
import { PostCard } from "@/components/posts/post-card";
import { Layout } from "@/components/layout/layout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, Redirect } from "wouter";
import { Show } from "@clerk/react";
import { ArrowRight, PenTool, Users, Zap } from "lucide-react";

function Hero() {
  return (
    <div className="py-20 md:py-32 flex flex-col items-center text-center px-4 max-w-4xl mx-auto space-y-8">
      <div className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-primary/10 text-primary mb-2">
        A new way to write
      </div>
      <h1 className="font-serif text-5xl md:text-7xl font-bold tracking-tight text-foreground leading-[1.1]">
        Where good ideas find their readers.
      </h1>
      <p className="text-xl text-muted-foreground max-w-2xl leading-relaxed">
        Scribe is a modern blogging platform for thoughtful writers and engaged readers. Share your stories with a community that cares.
      </p>
      <div className="flex flex-col sm:flex-row items-center gap-4 pt-4 w-full justify-center">
        <Link href="/sign-up" className="w-full sm:w-auto">
          <Button size="lg" className="w-full sm:w-auto h-12 px-8 text-base">
            Start writing
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
        <Link href="/sign-in" className="w-full sm:w-auto">
          <Button variant="outline" size="lg" className="w-full sm:w-auto h-12 px-8 text-base">
            Sign In
          </Button>
        </Link>
      </div>
    </div>
  );
}

function Features() {
  const features = [
    {
      title: "Clean Editorial Design",
      description: "A distraction-free reading and writing experience that puts your words first.",
      icon: PenTool,
    },
    {
      title: "Active Community",
      description: "Engage with readers through threaded comments and discussions.",
      icon: Users,
    },
    {
      title: "Fast & Responsive",
      description: "Built on modern web technologies for a lightning-fast experience.",
      icon: Zap,
    }
  ];

  return (
    <div className="py-24 bg-secondary/30 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid md:grid-cols-3 gap-12">
          {features.map((f, i) => (
            <div key={i} className="flex flex-col items-center text-center space-y-4">
              <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="font-serif text-xl font-bold">{f.title}</h3>
              <p className="text-muted-foreground">{f.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function HomeRedirect() {
  return (
    <>
      <Show when="signed-in">
        <Redirect to="/dashboard" />
      </Show>
      <Show when="signed-out">
        <HomePage />
      </Show>
    </>
  );
}

function HomePage() {
  const { data: posts, isLoading } = useGetRecentPosts({ limit: 5 });

  return (
    <Layout>
      <Hero />
      
      <Features />

      <div className="py-24 px-4 max-w-4xl mx-auto w-full">
        <div className="flex items-center justify-between mb-12">
          <h2 className="font-serif text-3xl font-bold tracking-tight">Recent stories</h2>
        </div>
        
        {isLoading ? (
          <div className="space-y-12">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex flex-col space-y-4 py-4">
                <div className="flex items-center space-x-4">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <Skeleton className="h-4 w-[150px]" />
                </div>
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-20 w-full" />
              </div>
            ))}
          </div>
        ) : posts?.posts?.length === 0 ? (
          <div className="text-center py-24 bg-secondary/20 rounded-2xl border border-dashed">
            <h3 className="font-serif text-xl font-semibold mb-2">No stories yet</h3>
            <p className="text-muted-foreground">Check back later for new content.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {posts?.posts?.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
