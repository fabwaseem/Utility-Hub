import { useState, useMemo, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard, downloadFile } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Download, Search, Plus, Trash2 } from "lucide-react";

interface Template {
  name: string;
  category: string;
  rules: string[];
}

const TEMPLATES: Template[] = [
  { name: "Node.js", category: "JavaScript", rules: ["node_modules/", "dist/", "build/", ".env", ".env.local", ".env.*.local", "npm-debug.log*", "yarn-debug.log*", "yarn-error.log*", ".pnpm-debug.log*", "coverage/", ".nyc_output/", ".cache/"] },
  { name: "React", category: "JavaScript", rules: ["node_modules/", "build/", ".env.local", ".env.development.local", ".env.test.local", ".env.production.local", "npm-debug.log*", "coverage/"] },
  { name: "Next.js", category: "JavaScript", rules: ["node_modules/", ".next/", "out/", ".env*.local", "npm-debug.log*", ".vercel", "*.tsbuildinfo", "next-env.d.ts"] },
  { name: "Vue", category: "JavaScript", rules: ["node_modules/", "dist/", ".env.local", ".env.*.local", "npm-debug.log*", "yarn-debug.log*", "coverage/", "*.local"] },
  { name: "TypeScript", category: "JavaScript", rules: ["node_modules/", "dist/", "build/", "*.js.map", "*.d.ts", "!src/**/*.d.ts", "*.tsbuildinfo", "coverage/"] },
  { name: "Python", category: "Python", rules: ["__pycache__/", "*.py[cod]", "*$py.class", "*.so", ".Python", "env/", "venv/", ".venv/", "*.egg-info/", "dist/", "build/", ".eggs/", ".pytest_cache/", ".mypy_cache/", ".ruff_cache/", "*.whl"] },
  { name: "Django", category: "Python", rules: ["__pycache__/", "*.py[cod]", "db.sqlite3", "db.sqlite3-journal", "*.log", "local_settings.py", "media/", "staticfiles/", ".env", "venv/", "*.pot", "*.mo"] },
  { name: "Flask", category: "Python", rules: ["__pycache__/", "*.py[cod]", "instance/", ".webassets-cache", ".env", "venv/", "*.db", "*.sqlite", "dist/", "build/"] },
  { name: "Go", category: "Go", rules: ["*.exe", "*.exe~", "*.dll", "*.so", "*.dylib", "*.test", "*.out", "vendor/", "go.work"] },
  { name: "Rust", category: "Rust", rules: ["target/", "Cargo.lock", "**/*.rs.bk", "*.pdb"] },
  { name: "Java", category: "Java", rules: ["*.class", "*.jar", "*.war", "*.ear", "*.log", "target/", ".gradle/", "build/", "out/", ".idea/", "*.iml"] },
  { name: "C/C++", category: "Systems", rules: ["*.o", "*.obj", "*.so", "*.dylib", "*.dll", "*.a", "*.lib", "*.exe", "*.out", "build/", "cmake-build-*/", "CMakeFiles/", "CMakeCache.txt"] },
  { name: "macOS", category: "OS", rules: [".DS_Store", ".AppleDouble", ".LSOverride", "Icon\\r", "._*", ".Spotlight-V100", ".Trashes"] },
  { name: "Windows", category: "OS", rules: ["Thumbs.db", "Thumbs.db:encryptable", "ehthumbs.db", "*.stackdump", "[Dd]esktop.ini", "$RECYCLE.BIN/", "*.lnk"] },
  { name: "Linux", category: "OS", rules: ["*~", ".fuse_hidden*", ".directory", ".Trash-*", ".nfs*"] },
  { name: "VS Code", category: "IDE", rules: [".vscode/*", "!.vscode/settings.json", "!.vscode/tasks.json", "!.vscode/launch.json", "!.vscode/extensions.json", "*.code-workspace", ".history/"] },
  { name: "JetBrains", category: "IDE", rules: [".idea/", "*.iws", "*.iml", "*.ipr", "out/", ".idea_modules/", "atlassian-ide-plugin.xml", "com_crashlytics_export_strings.xml"] },
  { name: "Vim", category: "IDE", rules: ["[._]*.s[a-v][a-z]", "!*.svg", "[._]*.sw[a-p]", "[._]s[a-rt-v][a-z]", "[._]ss[a-gi-z]", "[._]sw[a-p]", "Session.vim", "Sessionx.vim", ".netrwhist", "*~", "tags"] },
  { name: "Docker", category: "DevOps", rules: [".dockerignore", "docker-compose.override.yml", ".docker/"] },
  { name: "Terraform", category: "DevOps", rules: [".terraform/", "*.tfstate", "*.tfstate.*", "crash.log", "crash.*.log", "*.tfvars", "*.tfvars.json", "override.tf", "override.tf.json", ".terraformrc", "terraform.rc"] },
  { name: "Env Files", category: "Security", rules: [".env", ".env.local", ".env.*.local", ".env.development", ".env.test", ".env.production", ".env.staging", "*.pem", "*.key", "*.cert"] },
  { name: "Logs", category: "General", rules: ["*.log", "logs/", "*.log.*", "npm-debug.log*", "yarn-debug.log*", "pnpm-debug.log*", "lerna-debug.log*"] },
];

const CATEGORY_LIST = ["All", ...Array.from(new Set(TEMPLATES.map((t) => t.category)))];

let nextId = 1;
function genId() { return nextId++; }

export default function GitignoreGen() {
  const [selected, setSelected] = useState<string[]>(["Node.js", "macOS", "VS Code", "Env Files"]);
  const [customRules, setCustomRules] = useState<{ id: number; rule: string }[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("All");
  const [includeComments, setIncludeComments] = useState(true);

  const filteredTemplates = useMemo(() => {
    return TEMPLATES.filter((t) => {
      if (filterCategory !== "All" && t.category !== filterCategory) return false;
      if (!searchTerm) return true;
      return t.name.toLowerCase().includes(searchTerm.toLowerCase());
    });
  }, [searchTerm, filterCategory]);

  const toggleTemplate = useCallback((name: string) => {
    setSelected((prev) => prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]);
  }, []);

  const output = useMemo(() => {
    const sections: string[] = [];
    for (const name of selected) {
      const tmpl = TEMPLATES.find((t) => t.name === name);
      if (!tmpl) continue;
      if (includeComments) sections.push(`# ${tmpl.name}`);
      sections.push(...tmpl.rules);
      sections.push("");
    }
    if (customRules.some((r) => r.rule.trim())) {
      if (includeComments) sections.push("# Custom Rules");
      sections.push(...customRules.filter((r) => r.rule.trim()).map((r) => r.rule.trim()));
      sections.push("");
    }
    return sections.join("\n").trim();
  }, [selected, customRules, includeComments]);

  const totalRules = useMemo(() => {
    let count = 0;
    for (const name of selected) {
      const tmpl = TEMPLATES.find((t) => t.name === name);
      if (tmpl) count += tmpl.rules.length;
    }
    count += customRules.filter((r) => r.rule.trim()).length;
    return count;
  }, [selected, customRules]);

  const addCustomRule = () => setCustomRules([...customRules, { id: genId(), rule: "" }]);
  const removeCustomRule = (id: number) => setCustomRules(customRules.filter((r) => r.id !== id));
  const updateCustomRule = (id: number, rule: string) => setCustomRules(customRules.map((r) => r.id === id ? { ...r, rule } : r));

  return (
    <>
      <Navbar />
      <ToolLayout id="gitignore-gen">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>SEARCH TEMPLATES</Label>
              <div className="relative mt-1">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                <input value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full bg-muted border-2 border-border pl-7 pr-2 py-1.5 text-xs font-mono focus:outline-none focus:border-accent text-foreground" placeholder="Search templates..." />
              </div>
            </div>

            <div>
              <Label>CATEGORY</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {CATEGORY_LIST.map((c) => (
                  <button key={c} onClick={() => setFilterCategory(c)} aria-pressed={filterCategory === c} className={`border-2 px-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${filterCategory === c ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{c}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>TEMPLATES — {selected.length} SELECTED</Label>
              <div className="grid grid-cols-2 gap-1 mt-1">
                {filteredTemplates.map((t) => (
                  <button key={t.name} onClick={() => toggleTemplate(t.name)} aria-pressed={selected.includes(t.name)} className={`border-2 px-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors text-left ${selected.includes(t.name) ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>
                    <div>{t.name}</div>
                    <div className="text-[7px] opacity-70">{t.rules.length} RULES</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Label>CUSTOM RULES</Label>
                <button onClick={addCustomRule} className="text-[9px] font-bold text-accent hover:underline flex items-center gap-0.5"><Plus className="w-3 h-3" />ADD</button>
              </div>
              <div className="space-y-1 mt-1">
                {customRules.map((r) => (
                  <div key={r.id} className="flex gap-1 items-center">
                    <input value={r.rule} onChange={(e) => updateCustomRule(r.id, e.target.value)} className="flex-1 bg-muted border-2 border-border px-2 py-1 text-xs font-mono focus:outline-none focus:border-accent text-foreground" placeholder="*.tmp" spellCheck={false} />
                    <button onClick={() => removeCustomRule(r.id)} aria-label="Remove rule" className="text-muted-foreground hover:text-red-400"><Trash2 className="w-3 h-3" /></button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <button onClick={() => setIncludeComments(!includeComments)} aria-pressed={includeComments} className={`border-2 px-3 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${includeComments ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>
                {includeComments ? "COMMENTS ON" : "COMMENTS OFF"}
              </button>
            </div>

            <div className="flex gap-1">
              <Button onClick={() => { downloadFile(output, ".gitignore", "text/plain"); toast.success("Downloaded"); }} className="flex-1 gap-1"><Download className="w-3.5 h-3.5" />.GITIGNORE</Button>
              <Button variant="outline" onClick={() => { copyToClipboard(output); toast.success("Copied"); }}><Copy className="w-3.5 h-3.5" /></Button>
              <Button variant="outline" onClick={() => { setSelected([]); setCustomRules([]); }}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>.GITIGNORE OUTPUT</Label>
              <span className="text-[9px] font-mono text-muted-foreground">{totalRules} RULES • {output.split("\n").length} LINES • {new Blob([output]).size} B</span>
            </div>
            <div className="flex-1 border-2 border-border overflow-y-auto">
              <pre className="p-3 text-xs font-mono text-foreground whitespace-pre leading-relaxed">{output || "SELECT TEMPLATES TO GENERATE"}</pre>
            </div>

            <div className="mt-4">
              <Label>SELECTED TEMPLATES BREAKDOWN</Label>
              <div className="border-2 border-border mt-1 max-h-48 overflow-y-auto">
                {selected.length === 0 ? (
                  <p className="text-center text-muted-foreground text-xs font-bold uppercase tracking-widest py-6">NO TEMPLATES SELECTED</p>
                ) : (
                  <div className="divide-y divide-border">
                    {selected.map((name) => {
                      const tmpl = TEMPLATES.find((t) => t.name === name);
                      if (!tmpl) return null;
                      return (
                        <div key={name} className="flex items-center justify-between px-3 py-1.5">
                          <div>
                            <span className="text-[9px] font-bold uppercase tracking-widest text-foreground">{tmpl.name}</span>
                            <span className="text-[8px] text-muted-foreground ml-2">{tmpl.category}</span>
                          </div>
                          <span className="text-[9px] font-mono text-accent">{tmpl.rules.length} RULES</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
