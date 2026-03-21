import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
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
      "fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b-2",
      scrolled ? "bg-background/95 backdrop-blur-sm border-border" : "bg-transparent border-transparent"
    )}>
      <div className="max-w-[95vw] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-3 group">
            <span className="font-bold text-xl tracking-tighter uppercase group-hover:text-accent transition-colors">Toolify</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <Link href="/tools" className={cn(
              "px-3 py-2 text-sm font-bold uppercase tracking-widest transition-colors",
              location.startsWith("/tools") ? "text-accent" : "text-muted-foreground hover:text-foreground"
            )}>
              Tools
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/tools" className="inline-flex">
            <Button variant={location === "/" ? "default" : "outline"} size="sm">
              Launch App
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
