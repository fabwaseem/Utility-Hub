import { useState, useMemo, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard, downloadFile } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Download, Plus, Trash2 } from "lucide-react";

type PackageType = "module" | "commonjs";

interface Dep {
  id: number;
  name: string;
  version: string;
}

let nextId = 1;
const genId = () => nextId++;

const LICENSES = ["MIT", "Apache-2.0", "GPL-3.0", "BSD-2-Clause", "BSD-3-Clause", "ISC", "MPL-2.0", "UNLICENSED"];

const PRESETS = [
  {
    name: "REACT APP",
    pkg: { name: "my-react-app", version: "1.0.0", description: "A React application", main: "src/index.tsx", type: "module" as PackageType, license: "MIT",
      scripts: [{ id: genId(), name: "dev", value: "vite" }, { id: genId(), name: "build", value: "tsc && vite build" }, { id: genId(), name: "preview", value: "vite preview" }],
      deps: [{ id: genId(), name: "react", version: "^19.0.0" }, { id: genId(), name: "react-dom", version: "^19.0.0" }],
      devDeps: [{ id: genId(), name: "typescript", version: "^5.0.0" }, { id: genId(), name: "vite", version: "^6.0.0" }, { id: genId(), name: "@vitejs/plugin-react", version: "^4.0.0" }],
    },
  },
  {
    name: "NODE API",
    pkg: { name: "my-api", version: "1.0.0", description: "REST API server", main: "dist/index.js", type: "module" as PackageType, license: "MIT",
      scripts: [{ id: genId(), name: "dev", value: "tsx watch src/index.ts" }, { id: genId(), name: "build", value: "tsc" }, { id: genId(), name: "start", value: "node dist/index.js" }, { id: genId(), name: "test", value: "vitest" }],
      deps: [{ id: genId(), name: "express", version: "^5.0.0" }, { id: genId(), name: "zod", version: "^3.0.0" }, { id: genId(), name: "dotenv", version: "^16.0.0" }],
      devDeps: [{ id: genId(), name: "typescript", version: "^5.0.0" }, { id: genId(), name: "tsx", version: "^4.0.0" }, { id: genId(), name: "@types/express", version: "^5.0.0" }],
    },
  },
  {
    name: "NPM PACKAGE",
    pkg: { name: "@scope/my-lib", version: "0.1.0", description: "A utility library", main: "dist/index.js", type: "module" as PackageType, license: "MIT",
      scripts: [{ id: genId(), name: "build", value: "tsup src/index.ts" }, { id: genId(), name: "test", value: "vitest" }, { id: genId(), name: "lint", value: "eslint ." }],
      deps: [],
      devDeps: [{ id: genId(), name: "typescript", version: "^5.0.0" }, { id: genId(), name: "tsup", version: "^8.0.0" }, { id: genId(), name: "vitest", version: "^2.0.0" }],
    },
  },
  {
    name: "NEXT.JS",
    pkg: { name: "my-nextjs-app", version: "0.1.0", description: "Next.js application", main: "", type: "module" as PackageType, license: "MIT",
      scripts: [{ id: genId(), name: "dev", value: "next dev" }, { id: genId(), name: "build", value: "next build" }, { id: genId(), name: "start", value: "next start" }, { id: genId(), name: "lint", value: "next lint" }],
      deps: [{ id: genId(), name: "next", version: "^15.0.0" }, { id: genId(), name: "react", version: "^19.0.0" }, { id: genId(), name: "react-dom", version: "^19.0.0" }],
      devDeps: [{ id: genId(), name: "typescript", version: "^5.0.0" }, { id: genId(), name: "@types/react", version: "^19.0.0" }],
    },
  },
  {
    name: "CLI TOOL",
    pkg: { name: "my-cli", version: "1.0.0", description: "CLI tool", main: "dist/index.js", type: "module" as PackageType, license: "MIT",
      scripts: [{ id: genId(), name: "build", value: "tsup src/index.ts --format esm" }, { id: genId(), name: "dev", value: "tsx src/index.ts" }],
      deps: [{ id: genId(), name: "commander", version: "^12.0.0" }, { id: genId(), name: "chalk", version: "^5.0.0" }, { id: genId(), name: "ora", version: "^8.0.0" }],
      devDeps: [{ id: genId(), name: "typescript", version: "^5.0.0" }, { id: genId(), name: "tsup", version: "^8.0.0" }],
    },
  },
  {
    name: "EMPTY",
    pkg: { name: "my-project", version: "1.0.0", description: "", main: "index.js", type: "module" as PackageType, license: "MIT",
      scripts: [], deps: [], devDeps: [],
    },
  },
];

export default function PackageJson() {
  const [name, setName] = useState("my-project");
  const [version, setVersion] = useState("1.0.0");
  const [description, setDescription] = useState("A new project");
  const [main, setMain] = useState("src/index.ts");
  const [pkgType, setPkgType] = useState<PackageType>("module");
  const [license, setLicense] = useState("MIT");
  const [author, setAuthor] = useState("");
  const [keywords, setKeywords] = useState("");
  const [nodeEngine, setNodeEngine] = useState(">=18.0.0");
  const [isPrivate, setIsPrivate] = useState(false);
  const [scripts, setScripts] = useState<{ id: number; name: string; value: string }[]>([
    { id: genId(), name: "dev", value: "tsx watch src/index.ts" },
    { id: genId(), name: "build", value: "tsc" },
    { id: genId(), name: "start", value: "node dist/index.js" },
  ]);
  const [deps, setDeps] = useState<Dep[]>([{ id: genId(), name: "express", version: "^5.0.0" }]);
  const [devDeps, setDevDeps] = useState<Dep[]>([{ id: genId(), name: "typescript", version: "^5.0.0" }]);

  const output = useMemo(() => {
    const pkg: Record<string, unknown> = { name };
    if (version) pkg.version = version;
    if (isPrivate) pkg.private = true;
    if (description) pkg.description = description;
    if (main) pkg.main = main;
    pkg.type = pkgType;
    if (keywords) pkg.keywords = keywords.split(",").map((k) => k.trim()).filter(Boolean);
    if (author) pkg.author = author;
    pkg.license = license;

    if (scripts.length) {
      pkg.scripts = Object.fromEntries(scripts.filter((s) => s.name).map((s) => [s.name, s.value]));
    }
    if (deps.length) {
      pkg.dependencies = Object.fromEntries(deps.filter((d) => d.name).map((d) => [d.name, d.version]));
    }
    if (devDeps.length) {
      pkg.devDependencies = Object.fromEntries(devDeps.filter((d) => d.name).map((d) => [d.name, d.version]));
    }
    if (nodeEngine) {
      pkg.engines = { node: nodeEngine };
    }

    return JSON.stringify(pkg, null, 2);
  }, [name, version, description, main, pkgType, license, author, keywords, nodeEngine, isPrivate, scripts, deps, devDeps]);

  const applyPreset = useCallback((p: typeof PRESETS[0]) => {
    setName(p.pkg.name);
    setVersion(p.pkg.version);
    setDescription(p.pkg.description);
    setMain(p.pkg.main);
    setPkgType(p.pkg.type);
    setLicense(p.pkg.license);
    setScripts(p.pkg.scripts.map((s) => ({ ...s, id: genId() })));
    setDeps(p.pkg.deps.map((d) => ({ ...d, id: genId() })));
    setDevDeps(p.pkg.devDeps.map((d) => ({ ...d, id: genId() })));
  }, []);

  const DepList = ({ label, items, setItems }: { label: string; items: Dep[]; setItems: (d: Dep[]) => void }) => (
    <div>
      <div className="flex items-center justify-between">
        <Label>{label} — {items.length}</Label>
        <button onClick={() => setItems([...items, { id: genId(), name: "", version: "^1.0.0" }])} className="text-[9px] font-bold text-accent hover:underline flex items-center gap-0.5"><Plus className="w-3 h-3" />ADD</button>
      </div>
      <div className="space-y-1 mt-1">
        {items.map((d) => (
          <div key={d.id} className="flex gap-1 items-center">
            <input value={d.name} onChange={(e) => setItems(items.map((x) => x.id === d.id ? { ...x, name: e.target.value } : x))} className="flex-1 bg-muted border-2 border-border px-2 py-1 text-[9px] font-mono focus:outline-none focus:border-accent text-foreground" placeholder="package" spellCheck={false} />
            <input value={d.version} onChange={(e) => setItems(items.map((x) => x.id === d.id ? { ...x, version: e.target.value } : x))} className="w-24 bg-muted border-2 border-border px-2 py-1 text-[9px] font-mono focus:outline-none focus:border-accent text-foreground" placeholder="^1.0.0" />
            <button onClick={() => setItems(items.filter((x) => x.id !== d.id))} aria-label="Remove dependency" className="text-muted-foreground hover:text-red-400"><Trash2 className="w-3 h-3" /></button>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <>
      <Navbar />
      <ToolLayout id="package-json">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-3 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div className="flex gap-2">
              <div className="flex-1">
                <Label>NAME</Label>
                <input value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" spellCheck={false} />
              </div>
              <div className="w-24">
                <Label>VERSION</Label>
                <input value={version} onChange={(e) => setVersion(e.target.value)} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" />
              </div>
            </div>

            <div>
              <Label>DESCRIPTION</Label>
              <input value={description} onChange={(e) => setDescription(e.target.value)} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" />
            </div>

            <div className="flex gap-2">
              <div className="flex-1">
                <Label>MAIN</Label>
                <input value={main} onChange={(e) => setMain(e.target.value)} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" />
              </div>
              <div>
                <Label>TYPE</Label>
                <div className="flex gap-1 mt-1">
                  {(["module", "commonjs"] as PackageType[]).map((t) => (
                    <button key={t} onClick={() => setPkgType(t)} aria-pressed={pkgType === t} className={`border-2 px-2 py-1 text-[8px] font-bold uppercase tracking-widest transition-colors ${pkgType === t ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{t === "commonjs" ? "CJS" : "ESM"}</button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <div className="flex-1">
                <Label>AUTHOR</Label>
                <input value={author} onChange={(e) => setAuthor(e.target.value)} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" placeholder="Name <email>" />
              </div>
              <div>
                <Label>PRIVATE</Label>
                <button onClick={() => setIsPrivate(!isPrivate)} aria-pressed={isPrivate} className={`mt-1 border-2 px-3 py-1 text-[8px] font-bold uppercase tracking-widest transition-colors ${isPrivate ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{isPrivate ? "YES" : "NO"}</button>
              </div>
            </div>

            <div>
              <Label>LICENSE</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {LICENSES.map((l) => (
                  <button key={l} onClick={() => setLicense(l)} aria-pressed={license === l} className={`border-2 px-1.5 py-0.5 text-[7px] font-bold uppercase tracking-widest transition-colors ${license === l ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{l}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>KEYWORDS (COMMA SEPARATED)</Label>
              <input value={keywords} onChange={(e) => setKeywords(e.target.value)} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" placeholder="react, typescript, api" />
            </div>

            <div>
              <Label>NODE ENGINE</Label>
              <input value={nodeEngine} onChange={(e) => setNodeEngine(e.target.value)} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" placeholder=">=18.0.0" />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Label>SCRIPTS — {scripts.length}</Label>
                <button onClick={() => setScripts([...scripts, { id: genId(), name: "", value: "" }])} className="text-[9px] font-bold text-accent hover:underline flex items-center gap-0.5"><Plus className="w-3 h-3" />ADD</button>
              </div>
              <div className="space-y-1 mt-1">
                {scripts.map((s) => (
                  <div key={s.id} className="flex gap-1 items-center">
                    <input value={s.name} onChange={(e) => setScripts(scripts.map((x) => x.id === s.id ? { ...x, name: e.target.value } : x))} className="w-20 bg-muted border-2 border-border px-2 py-1 text-[9px] font-mono focus:outline-none focus:border-accent text-foreground" placeholder="name" />
                    <input value={s.value} onChange={(e) => setScripts(scripts.map((x) => x.id === s.id ? { ...x, value: e.target.value } : x))} className="flex-1 bg-muted border-2 border-border px-2 py-1 text-[9px] font-mono focus:outline-none focus:border-accent text-foreground" placeholder="command" />
                    <button onClick={() => setScripts(scripts.filter((x) => x.id !== s.id))} aria-label="Remove script" className="text-muted-foreground hover:text-red-400"><Trash2 className="w-3 h-3" /></button>
                  </div>
                ))}
              </div>
            </div>

            <DepList label="DEPENDENCIES" items={deps} setItems={setDeps} />
            <DepList label="DEV DEPENDENCIES" items={devDeps} setItems={setDevDeps} />

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {PRESETS.map((p) => (
                  <button key={p.name} onClick={() => applyPreset(p)} className="border-2 border-border px-1 py-1 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-1">
              <Button onClick={() => { downloadFile(output, "package.json", "application/json"); toast.success("Downloaded"); }} className="flex-1 gap-1"><Download className="w-3.5 h-3.5" />DOWNLOAD</Button>
              <Button variant="outline" onClick={() => { copyToClipboard(output); toast.success("Copied"); }}><Copy className="w-3.5 h-3.5" /></Button>
              <Button variant="outline" onClick={() => applyPreset(PRESETS[5])}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>PACKAGE.JSON OUTPUT</Label>
              <span className="text-[9px] font-mono text-muted-foreground">{output.split("\n").length} LINES • {new Blob([output]).size} B</span>
            </div>
            <div className="flex-1 border-2 border-border overflow-y-auto">
              <pre className="p-3 text-xs font-mono text-foreground whitespace-pre leading-relaxed">{output}</pre>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
