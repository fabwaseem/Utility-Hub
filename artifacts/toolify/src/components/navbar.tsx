import { Link, useLocation } from "wouter";
import { Sparkles, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

export function Navbar() {
  const [location] = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b",
      scrolled ? "bg-background/80 backdrop-blur-md border-border/50 shadow-sm" : "bg-transparent border-transparent"
    )}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-all">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="font-bold text-xl tracking-tight">Toolify</span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-1">
            <Link href="/tools" className={cn(
              "px-3 py-2 rounded-md text-sm font-medium transition-colors hover:bg-white/5",
              location.startsWith("/tools") ? "text-white bg-white/5" : "text-muted-foreground"
            )}>
              All Tools
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant="outline" className="hidden sm:flex border-primary/30 text-primary bg-primary/10 gap-1 pr-3">
            <Zap className="w-3 h-3" />
            Pro
            <span className="text-[10px] uppercase opacity-70 ml-1">Soon</span>
          </Badge>
          <Link href="/tools" className="inline-flex">
            <Button variant={location === "/" ? "default" : "secondary"} size="sm" className="rounded-full px-5">
              Launch App
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
