import { ReactNode, useEffect } from "react";
import { Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { useRecentTools, TOOLS_CATALOG } from "@/hooks/use-recent-tools";
import { motion } from "framer-motion";

interface ToolLayoutProps {
  id: string;
  children: ReactNode;
}

export function ToolLayout({ id, children }: ToolLayoutProps) {
  const tool = TOOLS_CATALOG.find(t => t.id === id);
  const { addRecentTool } = useRecentTools();

  useEffect(() => {
    if (tool) addRecentTool(tool);
  }, [id]);

  if (!tool) return <div>Tool not found</div>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-[95vw] mx-auto px-4 py-24 min-h-screen"
    >
      <div className="mb-8">
        <Link href="/tools" className="inline-flex items-center text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-accent mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Tools
        </Link>

        <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">
          <span>Tools</span>
          <span className="w-4 h-px bg-border" />
          <span className="text-accent">{tool.category}</span>
        </div>

        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tighter uppercase leading-[0.9] text-foreground">{tool.name}</h1>
        <p className="text-muted-foreground mt-2 text-lg tracking-tight">{tool.description}</p>
      </div>

      {children}
    </motion.div>
  );
}
