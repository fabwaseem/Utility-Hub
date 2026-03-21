import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
      <span className="text-[clamp(6rem,20vw,16rem)] font-bold tracking-tighter leading-none text-muted/60 select-none" aria-hidden="true">
        404
      </span>
      <h1 className="text-3xl md:text-5xl font-bold uppercase tracking-tighter mt-4 mb-4">
        Page Not Found
      </h1>
      <p className="text-muted-foreground text-lg tracking-tight mb-8">
        The page you're looking for doesn't exist.
      </p>
      <Link href="/tools">
        <Button size="lg">Back to Tools</Button>
      </Link>
    </div>
  );
}
