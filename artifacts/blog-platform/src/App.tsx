import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider, useQueryClient } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ClerkProvider, useClerk } from "@clerk/react";
import { publishableKeyFromHost } from "@clerk/react/internal";
import { shadcn } from "@clerk/themes";
import { useEffect } from "react";

import HomeRedirect from "@/pages/home";
import SignInPage from "@/pages/sign-in";
import SignUpPage from "@/pages/sign-up";
import Dashboard from "@/pages/dashboard";
import PostForm from "@/pages/post-form";
import PostDetail from "@/pages/post-detail";
import Profile from "@/pages/profile";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");
const clerkPubKey = publishableKeyFromHost(window.location.hostname, import.meta.env.VITE_CLERK_PUBLISHABLE_KEY);
const clerkProxyUrl = import.meta.env.VITE_CLERK_PROXY_URL;

function stripBase(path: string) {
  if (basePath && path.startsWith(basePath)) {
    return path.slice(basePath.length) || "/";
  }
  return path;
}

function ClerkQueryClientCacheInvalidator() {
  const queryClient = useQueryClient();
  const clerk = useClerk();

  useEffect(() => {
    return clerk.addListener((e) => {
      if (e.user === null) {
        queryClient.clear();
      }
    });
  }, [clerk, queryClient]);

  return null;
}

const clerkAppearance = {
  baseTheme: shadcn,
  cssLayerName: "clerk",
  variables: {
    colorPrimary: "hsl(24 98% 50%)",
  },
  elements: {
    headerTitle: "font-serif text-2xl font-bold text-foreground tracking-tight",
    headerSubtitle: "text-muted-foreground text-sm",
    socialButtonsBlockButtonText: "font-medium",
    formFieldLabel: "font-medium text-foreground",
    footerActionLink: "text-primary hover:text-primary/90 font-medium",
    footerActionText: "text-muted-foreground",
    dividerText: "text-muted-foreground",
    cardBox: "bg-card border-none shadow-none rounded-xl",
    card: "!bg-transparent !shadow-none !border-0 w-full p-0",
    footer: "!bg-transparent !shadow-none !border-0 p-0 pt-6",
    logoImage: "h-8 w-8 object-contain",
    main: "w-full gap-6",
  },
  layout: {
    logoImageUrl: `${window.location.origin}${basePath}/logo.svg`,
  }
};

function ClerkProviderWithRoutes() {
  const [, setLocation] = useLocation();
  
  return (
    <ClerkProvider 
      publishableKey={clerkPubKey} 
      proxyUrl={clerkProxyUrl} 
      appearance={clerkAppearance}
      signInUrl={`${basePath}/sign-in`} 
      signUpUrl={`${basePath}/sign-up`}
      routerPush={(to) => setLocation(stripBase(to))}
      routerReplace={(to) => setLocation(stripBase(to), { replace: true })}
    >
      <QueryClientProvider client={queryClient}>
        <ClerkQueryClientCacheInvalidator />
        <Switch>
          <Route path="/" component={HomeRedirect} />
          <Route path="/sign-in/*?" component={SignInPage} />
          <Route path="/sign-up/*?" component={SignUpPage} />
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/posts/new" component={PostForm} />
          <Route path="/posts/:id/edit" component={PostForm} />
          <Route path="/posts/:id" component={PostDetail} />
          <Route path="/profile" component={Profile} />
          <Route component={NotFound} />
        </Switch>
      </QueryClientProvider>
    </ClerkProvider>
  );
}

function App() {
  return (
    <TooltipProvider>
      <WouterRouter base={basePath}>
        <ClerkProviderWithRoutes />
      </WouterRouter>
      <Toaster />
    </TooltipProvider>
  );
}

export default App;
