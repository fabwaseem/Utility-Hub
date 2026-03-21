import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Plus, Trash2 } from "lucide-react";

interface CSSVar {
  id: string;
  name: string;
  value: string;
  category: string;
}

let _vid = 0;
function nextId(): string { return `v-${++_vid}`; }

const DEFAULT_VARS: CSSVar[] = [
  { id: nextId(), name: "--color-primary", value: "#DFE104", category: "colors" },
  { id: nextId(), name: "--color-secondary", value: "#09090B", category: "colors" },
  { id: nextId(), name: "--color-accent", value: "#FAFAFA", category: "colors" },
  { id: nextId(), name: "--color-muted", value: "#A1A1AA", category: "colors" },
  { id: nextId(), name: "--color-border", value: "#3F3F46", category: "colors" },
  { id: nextId(), name: "--font-sans", value: "'Space Grotesk', sans-serif", category: "typography" },
  { id: nextId(), name: "--font-mono", value: "'JetBrains Mono', monospace", category: "typography" },
  { id: nextId(), name: "--font-size-sm", value: "0.875rem", category: "typography" },
  { id: nextId(), name: "--font-size-base", value: "1rem", category: "typography" },
  { id: nextId(), name: "--font-size-lg", value: "1.25rem", category: "typography" },
  { id: nextId(), name: "--font-size-xl", value: "2rem", category: "typography" },
  { id: nextId(), name: "--spacing-xs", value: "0.25rem", category: "spacing" },
  { id: nextId(), name: "--spacing-sm", value: "0.5rem", category: "spacing" },
  { id: nextId(), name: "--spacing-md", value: "1rem", category: "spacing" },
  { id: nextId(), name: "--spacing-lg", value: "2rem", category: "spacing" },
  { id: nextId(), name: "--spacing-xl", value: "4rem", category: "spacing" },
  { id: nextId(), name: "--radius-none", value: "0px", category: "misc" },
  { id: nextId(), name: "--border-width", value: "2px", category: "misc" },
  { id: nextId(), name: "--transition-fast", value: "150ms ease", category: "misc" },
  { id: nextId(), name: "--transition-base", value: "300ms ease", category: "misc" },
];

const PRESETS = [
  { name: "BRUTALIST", vars: DEFAULT_VARS },
  { name: "MINIMAL", vars: [
    { id: nextId(), name: "--color-bg", value: "#FFFFFF", category: "colors" },
    { id: nextId(), name: "--color-fg", value: "#111111", category: "colors" },
    { id: nextId(), name: "--color-accent", value: "#0066FF", category: "colors" },
    { id: nextId(), name: "--font-body", value: "'Inter', sans-serif", category: "typography" },
    { id: nextId(), name: "--radius", value: "8px", category: "misc" },
  ]},
  { name: "NEON", vars: [
    { id: nextId(), name: "--color-bg", value: "#0D0D0D", category: "colors" },
    { id: nextId(), name: "--color-neon-green", value: "#39FF14", category: "colors" },
    { id: nextId(), name: "--color-neon-pink", value: "#FF6EC7", category: "colors" },
    { id: nextId(), name: "--color-neon-blue", value: "#04D9FF", category: "colors" },
    { id: nextId(), name: "--font-display", value: "'Orbitron', sans-serif", category: "typography" },
  ]},
  { name: "WARM", vars: [
    { id: nextId(), name: "--color-cream", value: "#FDF6E3", category: "colors" },
    { id: nextId(), name: "--color-brown", value: "#5C4033", category: "colors" },
    { id: nextId(), name: "--color-terracotta", value: "#E2725B", category: "colors" },
    { id: nextId(), name: "--color-sage", value: "#9CAF88", category: "colors" },
    { id: nextId(), name: "--font-serif", value: "'Playfair Display', serif", category: "typography" },
  ]},
];

const CATEGORIES = ["all", "colors", "typography", "spacing", "misc"];

type OutputFormat = "css" | "scss" | "js" | "tailwind";

export default function CSSVariables() {
  const [vars, setVars] = useState<CSSVar[]>(DEFAULT_VARS);
  const [filterCat, setFilterCat] = useState("all");
  const [selector, setSelector] = useState(":root");
  const [outputFormat, setOutputFormat] = useState<OutputFormat>("css");

  const filtered = filterCat === "all" ? vars : vars.filter(v => v.category === filterCat);
  const categories = [...new Set(vars.map(v => v.category))];

  const addVar = () => {
    setVars(v => [...v, { id: nextId(), name: "--new-var", value: "#000000", category: filterCat === "all" ? "colors" : filterCat }]);
  };

  const updateVar = (id: string, patch: Partial<CSSVar>) => {
    setVars(vs => vs.map(v => v.id === id ? { ...v, ...patch } : v));
  };

  const removeVar = (id: string) => {
    setVars(vs => vs.filter(v => v.id !== id));
  };

  const output = useMemo(() => {
    switch (outputFormat) {
      case "css":
        return `${selector} {\n${vars.map(v => `  ${v.name}: ${v.value};`).join("\n")}\n}`;
      case "scss":
        return vars.map(v => `$${v.name.replace("--", "")}: ${v.value};`).join("\n");
      case "js":
        return `export const tokens = {\n${vars.map(v => {
          const key = v.name.replace("--", "").replace(/-([a-z])/g, (_, c) => c.toUpperCase());
          return `  ${key}: "${v.value}",`;
        }).join("\n")}\n};`;
      case "tailwind":
        return `/** @type {import('tailwindcss').Config} */\nmodule.exports = {\n  theme: {\n    extend: {\n      colors: {\n${vars.filter(v => v.category === "colors").map(v => `        "${v.name.replace("--color-", "")}": "${v.value}",`).join("\n")}\n      },\n      fontFamily: {\n${vars.filter(v => v.category === "typography" && v.name.includes("font-") && !v.name.includes("size")).map(v => `        "${v.name.replace("--font-", "")}": [${v.value}],`).join("\n")}\n      },\n      spacing: {\n${vars.filter(v => v.category === "spacing").map(v => `        "${v.name.replace("--spacing-", "")}": "${v.value}",`).join("\n")}\n      },\n    },\n  },\n};`;
    }
  }, [vars, selector, outputFormat]);

  const isColor = (v: string) => /^#[0-9a-fA-F]{3,8}$/.test(v) || v.startsWith("rgb") || v.startsWith("hsl");

  return (
    <>
      <Navbar />
      <ToolLayout id="css-variables">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Variables — {vars.length}</span>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" onClick={addVar}><Plus className="w-3 h-3 mr-1" /> ADD</Button>
                <Button variant="outline" size="sm" onClick={() => setVars(DEFAULT_VARS)}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
              </div>
            </div>

            <div className="flex flex-wrap gap-1">
              {CATEGORIES.map(c => (
                <button key={c} onClick={() => setFilterCat(c)} className={`border-2 px-2 py-1 text-[9px] font-bold uppercase tracking-widest transition-colors ${filterCat === c ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{c}</button>
              ))}
            </div>

            <div className="space-y-2">
              {filtered.map(v => (
                <div key={v.id} className="border-2 border-border p-2 space-y-1">
                  <div className="flex items-center gap-1">
                    {isColor(v.value) && (
                      <input type="color" value={v.value.startsWith("#") ? v.value : "#000000"} onChange={e => updateVar(v.id, { value: e.target.value })} className="w-6 h-6 border border-border cursor-pointer bg-transparent shrink-0" />
                    )}
                    <Input value={v.name} onChange={e => updateVar(v.id, { name: e.target.value })} className="font-mono text-xs flex-1" spellCheck={false} />
                    <button onClick={() => removeVar(v.id)} className="text-muted-foreground hover:text-red-400 shrink-0" aria-label={`Remove ${v.name}`}><Trash2 className="w-3 h-3" /></button>
                  </div>
                  <div className="flex gap-1">
                    <Input value={v.value} onChange={e => updateVar(v.id, { value: e.target.value })} className="font-mono text-xs flex-1" spellCheck={false} />
                    <select value={v.category} onChange={e => updateVar(v.id, { category: e.target.value })} className="bg-muted border border-border px-1 text-[9px] font-bold uppercase tracking-widest focus:outline-none focus:border-accent text-foreground">
                      {["colors", "typography", "spacing", "misc"].map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
              ))}
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-4 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => setVars(p.vars.map(v => ({ ...v, id: nextId() })))} className="border-2 border-border px-2 py-1.5 text-[9px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{p.name}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <div className="flex gap-1">
                {(["css", "scss", "js", "tailwind"] as OutputFormat[]).map(f => (
                  <button key={f} onClick={() => setOutputFormat(f)} className={`border-2 px-2 py-1 text-[9px] font-bold uppercase tracking-widest transition-colors ${outputFormat === f ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{f}</button>
                ))}
              </div>
              <Button variant="ghost" size="sm" onClick={() => { copyToClipboard(output); toast.success("Code copied"); }}><Copy className="w-3 h-3 mr-1" /> COPY</Button>
            </div>

            {outputFormat === "css" && (
              <div className="border-b-2 border-border p-4">
                <Label>SELECTOR</Label>
                <Input value={selector} onChange={e => setSelector(e.target.value)} className="mt-1 font-mono text-sm" spellCheck={false} />
              </div>
            )}

            <pre className="flex-1 p-4 font-mono text-sm overflow-auto whitespace-pre-wrap text-foreground/90">{output}</pre>

            <div className="border-t-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">PREVIEW</span>
              <div className="mt-3 grid grid-cols-5 gap-1">
                {vars.filter(v => v.category === "colors" && isColor(v.value)).map(v => (
                  <div key={v.id} className="text-center">
                    <div className="w-full aspect-square border-2 border-border" style={{ backgroundColor: v.value }} />
                    <span className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground mt-1 block">{v.name.replace("--color-", "")}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
