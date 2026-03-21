import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Search, Command, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Navbar } from "@/components/navbar";
import { useRecentTools, TOOLS_CATALOG } from "@/hooks/use-recent-tools";
import { motion } from "framer-motion";

export default function Dashboard() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<'All' | 'Design' | 'Dev'>('All');
  const { recent } = useRecentTools();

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

      <main className="max-w-[95vw] mx-auto px-4 py-24">
        <div className="mb-16">
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tighter uppercase leading-[0.85] mb-8">
            Tools<br />
            <span className="text-accent">Directory</span>
          </h1>

          <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
            <div className="relative w-full sm:max-w-md">
              <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                id="search-input"
                placeholder="SEARCH TOOLS..."
                className="pl-8 h-12 text-base font-bold uppercase tracking-widest border-b-2 border-border focus-visible:border-accent"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center gap-1 text-xs text-muted-foreground border-2 border-border px-2 py-1 font-bold uppercase tracking-widest">
                <Command className="w-3 h-3" /> K
              </div>
            </div>

            <div className="flex gap-0 border-2 border-border overflow-hidden">
              {['All', 'Design', 'Dev'].map(cat => (
                <button
                  key={cat}
                  onClick={() => setFilter(cat as any)}
                  className={`px-6 py-3 text-sm font-bold uppercase tracking-widest transition-all whitespace-nowrap ${
                    filter === cat
                      ? 'bg-accent text-accent-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {recent.length > 0 && !search && filter === 'All' && (
          <div className="mb-16">
            <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-6 flex items-center gap-3">
              <span className="w-8 h-px bg-accent" />
              Recently Used
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-border">
              {recent.slice(0, 4).map((tool) => (
                <Link key={`recent-${tool.id}`} href={tool.path}>
                  <div className="bg-background p-6 group cursor-pointer transition-all duration-300 hover:bg-accent">
                    <h3 className="font-bold text-lg uppercase tracking-tighter text-foreground group-hover:text-accent-foreground transition-colors">{tool.name}</h3>
                    <p className="text-xs uppercase tracking-widest text-muted-foreground group-hover:text-accent-foreground/60 transition-colors mt-1">{tool.category}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-6 flex items-center gap-3">
            <span className="w-8 h-px bg-accent" />
            {search ? 'Search Results' : `${filter === 'All' ? 'All' : filter} Tools`}
            <span className="text-accent">({filteredTools.length})</span>
          </h2>

          {filteredTools.length === 0 ? (
            <div className="text-center py-32 border-2 border-border border-dashed">
              <Search className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-2xl font-bold uppercase tracking-tighter mb-2">No tools found</h3>
              <p className="text-muted-foreground tracking-tight">Try adjusting your search or filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
              {filteredTools.map((tool, i) => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.2 }}
                  key={tool.id}
                >
                  <Link href={tool.path}>
                    <div className="bg-background p-8 md:p-10 h-full flex flex-col cursor-pointer group transition-all duration-300 hover:bg-accent relative overflow-hidden min-h-[240px] justify-between">
                      <div className="flex justify-between items-start mb-auto">
                        <span className="text-[5rem] md:text-[6rem] font-bold tracking-tighter leading-none text-muted/60 group-hover:text-accent-foreground/10 transition-colors select-none" aria-hidden="true">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground group-hover:text-accent-foreground/60 transition-colors border-2 border-border group-hover:border-accent-foreground/20 px-2 py-1">
                          {tool.category}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-xl md:text-2xl font-bold uppercase tracking-tighter mb-2 text-foreground group-hover:text-accent-foreground transition-colors">{tool.name}</h3>
                        <p className="text-sm text-muted-foreground group-hover:text-accent-foreground/70 transition-colors tracking-tight leading-tight">{tool.description}</p>
                        <div className="flex items-center gap-1 mt-3 text-xs font-bold uppercase tracking-widest text-accent group-hover:text-accent-foreground transition-colors opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-300">
                          Open <ArrowRight className="w-3 h-3" />
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
