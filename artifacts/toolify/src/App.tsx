import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { NoiseTexture } from "@/components/noise-texture";
import { useEffect } from "react";

function ForceDark() {
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);
  return null;
}

import Landing from "./pages/landing";
import Dashboard from "./pages/dashboard";
import BlobGenerator from "./pages/tools/blob-generator";
import GradientGenerator from "./pages/tools/gradient-generator";
import ColorPalette from "./pages/tools/color-palette";
import BoxShadow from "./pages/tools/box-shadow";
import JsonFormatter from "./pages/tools/json-formatter";
import NotFound from "./pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/tools" component={Dashboard} />
      <Route path="/tools/blob-generator" component={BlobGenerator} />
      <Route path="/tools/gradient-generator" component={GradientGenerator} />
      <Route path="/tools/color-palette" component={ColorPalette} />
      <Route path="/tools/box-shadow" component={BoxShadow} />
      <Route path="/tools/json-formatter" component={JsonFormatter} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ForceDark />
        <NoiseTexture />
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
