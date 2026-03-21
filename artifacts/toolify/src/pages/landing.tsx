import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Navbar } from "@/components/navbar";
import { TOOLS_CATALOG } from "@/hooks/use-recent-tools";
import { motion } from "framer-motion";
import { Sparkles, ArrowRight } from "lucide-react";
import * as Icons from "lucide-react";

export default function Landing() {
  const showcaseTools = TOOLS_CATALOG.slice(0, 6);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <Navbar />
      
      {/* Background Mesh */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-40">
        <img 
          src={`${import.meta.env.BASE_URL}images/hero-mesh.png`} 
          alt="Background mesh" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/80 to-background" />
      </div>

      <main className="relative z-10 pt-32 pb-20">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-24 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Badge variant="secondary" className="mb-6 rounded-full px-4 py-1.5 border-primary/20 bg-primary/10 text-primary">
              <span className="w-2 h-2 rounded-full bg-primary mr-2 animate-pulse" />
              Free & Open Source Utilities
            </Badge>
            
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-white to-white/60 mb-6 max-w-4xl mx-auto leading-tight">
              All your dev tools.<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary/80 to-accent">One place.</span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
              Fast, free, no login required. A premium suite of utilities for modern developers and designers built to save you time.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/tools" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto text-base rounded-full h-14 px-8 shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all">
                  Start Using Tools
                </Button>
              </Link>
              <Link href="/tools" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" className="w-full sm:w-auto text-base rounded-full h-14 px-8 border-border bg-background/50 backdrop-blur-sm hover:bg-white/5">
                  View Directory
                </Button>
              </Link>
            </div>
          </motion.div>
        </section>

        {/* Stats */}
        <section className="border-y border-border/50 bg-white/[0.02]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-border/50">
              <div>
                <div className="text-3xl font-bold text-white mb-1">5+</div>
                <div className="text-sm text-muted-foreground">Premium Tools</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-white mb-1">100%</div>
                <div className="text-sm text-muted-foreground">Free Forever</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-white mb-1">0ms</div>
                <div className="text-sm text-muted-foreground">Server Latency</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-white mb-1">∞</div>
                <div className="text-sm text-muted-foreground">Possibilities</div>
              </div>
            </div>
          </div>
        </section>

        {/* Popular Tools */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Popular Utilities</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">Skip the generic googling. Access highly-polished generators and formatters instantly.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {showcaseTools.map((tool, i) => {
              const Icon = Icons[tool.icon as keyof typeof Icons] as any;
              return (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  key={tool.id}
                >
                  <Link href={tool.path}>
                    <div className="group bg-card border border-border/50 rounded-2xl p-6 hover:border-primary/50 hover:bg-card/80 transition-all duration-300 hover:shadow-xl hover:shadow-primary/5 cursor-pointer h-full flex flex-col">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                        {Icon && <Icon className="w-6 h-6" />}
                      </div>
                      <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">{tool.name}</h3>
                      <p className="text-muted-foreground mb-6 flex-grow">{tool.description}</p>
                      <div className="flex items-center text-sm font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity translate-x-[-10px] group-hover:translate-x-0">
                        Open Tool <ArrowRight className="w-4 h-4 ml-1" />
                      </div>
                    </div>
                  </Link>
                </motion.div>
              )
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-border/50 py-12 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            <span className="font-bold tracking-tight">Toolify</span>
          </div>
          <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} Toolify. Designed for developers.</p>
        </div>
      </footer>
    </div>
  );
}
