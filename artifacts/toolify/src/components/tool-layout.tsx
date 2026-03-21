import { ReactNode, useEffect } from "react";
import { Link } from "wouter";
import { ChevronRight, ArrowLeft } from "lucide-react";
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  if (!tool) return <div>Tool not found</div>;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 min-h-screen"
    >
      <div className="mb-8">
        <Link href="/tools" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Tools
        </Link>
        
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
          <span>Tools</span>
          <ChevronRight className="w-4 h-4" />
          <span className="text-primary">{tool.category}</span>
        </div>
        
        <h1 className="text-3xl font-bold tracking-tight text-foreground">{tool.name}</h1>
        <p className="text-muted-foreground mt-1 text-lg">{tool.description}</p>
      </div>

      {children}
    </motion.div>
  );
}
