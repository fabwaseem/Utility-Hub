import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Search, Command } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Navbar } from "@/components/navbar";
import { useRecentTools, TOOLS_CATALOG } from "@/hooks/use-recent-tools";
import * as Icons from "lucide-react";
import { motion } from "framer-motion";

export default function Dashboard() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<'All' | 'Design' | 'Dev'>('All');
  const { recent } = useRecentTools();

  // Keyboard shortcut for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('search-input')?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const filteredTools = TOOLS_CATALOG.filter(t => {
    const matchesSearch = t.name.toLowerCase().includes(search.toLowerCase()) || 
                          t.description.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'All' || t.category === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="mb-12">
          <h1 className="text-4xl font-bold mb-6">Tools Directory</h1>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
            <div className="relative w-full sm:max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input 
                id="search-input"
                placeholder="Search tools..." 
                className="pl-10 h-12 rounded-xl bg-card border-border/50 focus:border-primary w-full text-base"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-xs text-muted-foreground bg-background px-2 py-1 rounded-md border border-border">
                <Command className="w-3 h-3" /> K
              </div>
            </div>
            
            <div className="flex gap-2 p-1 bg-card border border-border/50 rounded-xl overflow-x-auto w-full sm:w-auto">
              {['All', 'Design', 'Dev'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setFilter(cat as any)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    filter === cat 
                      ? 'bg-primary text-primary-foreground shadow-sm' 
                      : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {recent.length > 0 && !search && filter === 'All' && (
          <div className="mb-12">
            <h2 className="text-lg font-semibold mb-4 text-muted-foreground flex items-center gap-2">
              Recently Used
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {recent.slice(0, 4).map((tool) => {
                const Icon = Icons[tool.icon as keyof typeof Icons] as any;
                return (
                  <Link key={`recent-${tool.id}`} href={tool.path}>
                    <div className="bg-card border border-border/50 rounded-xl p-4 flex items-center gap-4 hover:bg-white/5 transition-colors cursor-pointer group">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center group-hover:scale-110 transition-transform">
                        {Icon && <Icon className="w-5 h-5" />}
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm group-hover:text-primary transition-colors">{tool.name}</h3>
                        <p className="text-xs text-muted-foreground">{tool.category}</p>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        )}

        <div>
          <h2 className="text-lg font-semibold mb-6 text-muted-foreground">
            {search ? 'Search Results' : `${filter === 'All' ? 'All' : filter} Tools`}
            <span className="ml-2 text-sm font-normal opacity-60">({filteredTools.length})</span>
          </h2>
          
          {filteredTools.length === 0 ? (
            <div className="text-center py-20 bg-card rounded-2xl border border-border/50 border-dashed">
              <Search className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-1">No tools found</h3>
              <p className="text-muted-foreground">Try adjusting your search or filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredTools.map((tool, i) => {
                const Icon = Icons[tool.icon as keyof typeof Icons] as any;
                return (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05, duration: 0.2 }}
                    key={tool.id}
                  >
                    <Link href={tool.path}>
                      <div className="bg-card border border-border/50 rounded-2xl p-6 h-full flex flex-col hover:border-primary/50 hover:bg-card/80 transition-all group hover:shadow-lg hover:shadow-primary/5 cursor-pointer">
                        <div className="flex justify-between items-start mb-4">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-white/5 to-white/10 border border-white/10 flex items-center justify-center text-foreground group-hover:text-primary group-hover:scale-110 transition-all">
                            {Icon && <Icon className="w-6 h-6" />}
                          </div>
                          <Badge variant="secondary" className="bg-white/5 text-xs font-normal border-border/50">
                            {tool.category}
                          </Badge>
                        </div>
                        <h3 className="text-lg font-bold mb-2 group-hover:text-primary transition-colors">{tool.name}</h3>
                        <p className="text-sm text-muted-foreground leading-relaxed flex-grow">{tool.description}</p>
                      </div>
                    </Link>
                  </motion.div>
                )
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
