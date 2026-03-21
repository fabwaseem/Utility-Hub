import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

const SAMPLE_JSON = {
  store: {
    name: "Tech Store",
    location: { city: "San Francisco", country: "US", zip: "94102" },
    products: [
      { id: 1, name: "Laptop", price: 999.99, category: "electronics", inStock: true, tags: ["portable", "work"] },
      { id: 2, name: "Keyboard", price: 149.99, category: "accessories", inStock: true, tags: ["ergonomic"] },
      { id: 3, name: "Monitor", price: 499.99, category: "electronics", inStock: false, tags: ["4k", "ultrawide"] },
      { id: 4, name: "Mouse", price: 59.99, category: "accessories", inStock: true, tags: ["wireless"] },
      { id: 5, name: "Headphones", price: 299.99, category: "audio", inStock: true, tags: ["noise-canceling", "bluetooth"] },
    ],
    employees: [
      { name: "Alice", role: "Manager", experience: 8 },
      { name: "Bob", role: "Developer", experience: 5 },
      { name: "Charlie", role: "Designer", experience: 3 },
    ],
  },
  metadata: { version: "2.0", lastUpdated: "2024-01-15" },
};

function getByPath(obj: unknown, path: string): unknown {
  if (!path || path === "$") return obj;
  const parts = path.replace(/^\$\.?/, "").split(/\.(?![^[]*\])/);
  let current: unknown = obj;
  for (const part of parts) {
    if (!part) continue;
    const arrMatch = part.match(/^(\w+)\[(\d+|\*)\]$/);
    if (arrMatch) {
      const [, key, idx] = arrMatch;
      if (current && typeof current === "object" && key in (current as Record<string, unknown>)) {
        const arr = (current as Record<string, unknown>)[key];
        if (Array.isArray(arr)) {
          if (idx === "*") { current = arr; continue; }
          current = arr[parseInt(idx)];
          continue;
        }
      }
      return undefined;
    }
    if (current && typeof current === "object" && part in (current as Record<string, unknown>)) {
      current = (current as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return current;
}

function getAllPaths(obj: unknown, prefix = "$"): string[] {
  const paths: string[] = [prefix];
  if (obj && typeof obj === "object") {
    if (Array.isArray(obj)) {
      obj.forEach((item, i) => {
        paths.push(...getAllPaths(item, `${prefix}[${i}]`));
      });
    } else {
      for (const [key, val] of Object.entries(obj as Record<string, unknown>)) {
        paths.push(...getAllPaths(val, `${prefix}.${key}`));
      }
    }
  }
  return paths;
}

const PRESETS = [
  { name: "ROOT", path: "$" },
  { name: "STORE NAME", path: "$.store.name" },
  { name: "CITY", path: "$.store.location.city" },
  { name: "ALL PRODUCTS", path: "$.store.products" },
  { name: "FIRST PRODUCT", path: "$.store.products[0]" },
  { name: "PRODUCT NAMES", path: "$.store.products[0].name" },
  { name: "3RD PRODUCT", path: "$.store.products[2]" },
  { name: "EMPLOYEES", path: "$.store.employees" },
  { name: "VERSION", path: "$.metadata.version" },
  { name: "TAGS", path: "$.store.products[0].tags" },
];

export default function JSONPathTool() {
  const [jsonStr, setJsonStr] = useState(JSON.stringify(SAMPLE_JSON, null, 2));
  const [path, setPath] = useState("$.store.products[0]");

  const parsed = useMemo(() => {
    try { return { ok: true as const, data: JSON.parse(jsonStr) }; } catch (e) { return { ok: false as const, error: String(e) }; }
  }, [jsonStr]);

  const result = useMemo(() => {
    if (!parsed.ok) return undefined;
    return getByPath(parsed.data, path);
  }, [parsed, path]);

  const allPaths = useMemo(() => {
    if (!parsed.ok) return [];
    return getAllPaths(parsed.data);
  }, [parsed]);

  const filteredPaths = useMemo(() => {
    if (!path) return allPaths.slice(0, 50);
    return allPaths.filter(p => p.toLowerCase().includes(path.toLowerCase())).slice(0, 50);
  }, [allPaths, path]);

  const resultStr = useMemo(() => {
    if (result === undefined) return "undefined";
    return JSON.stringify(result, null, 2);
  }, [result]);

  const resultType = useMemo(() => {
    if (result === undefined) return "undefined";
    if (result === null) return "null";
    if (Array.isArray(result)) return `array[${result.length}]`;
    return typeof result;
  }, [result]);

  return (
    <>
      <Navbar />
      <ToolLayout id="json-path">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-border">
          <div className="bg-background border-2 border-border flex flex-col min-h-[500px]">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">JSON INPUT</span>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" onClick={() => setJsonStr(JSON.stringify(SAMPLE_JSON, null, 2))}>SAMPLE</Button>
                <Button variant="ghost" size="sm" onClick={() => setJsonStr("{}")}><RotateCcw className="w-3 h-3 mr-1" /> CLEAR</Button>
              </div>
            </div>
            <textarea value={jsonStr} onChange={e => setJsonStr(e.target.value)} className="flex-1 bg-transparent p-4 font-mono text-xs resize-none focus:outline-none text-foreground min-h-[200px]" spellCheck={false} />
            <div className="border-t-2 border-border p-3">
              <span className="text-[9px] text-muted-foreground font-mono">{parsed.ok ? `Valid JSON — ${allPaths.length} paths` : "Invalid JSON"}</span>
            </div>
          </div>

          <div className="bg-background border-2 border-border flex flex-col min-h-[500px]">
            <div className="border-b-2 border-border p-4">
              <Label>PATH QUERY</Label>
              <input value={path} onChange={e => setPath(e.target.value)} className="w-full bg-muted border-2 border-border px-3 py-2 text-sm font-mono mt-1 focus:outline-none focus:border-accent text-foreground" spellCheck={false} placeholder="$.store.products[0].name" />
            </div>

            <div className="border-b-2 border-border p-3">
              <Label>QUICK PATHS</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => setPath(p.path)} className={`border px-2 py-0.5 text-[7px] font-bold uppercase tracking-widest transition-colors ${path === p.path ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{p.name}</button>
                ))}
              </div>
            </div>

            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-widest text-accent">RESULT</span>
                <span className="text-[9px] font-mono text-muted-foreground border border-border px-1.5 py-0.5">{resultType}</span>
              </div>
              <Button variant="ghost" size="sm" onClick={() => { copyToClipboard(resultStr); toast.success("Result copied"); }}><Copy className="w-3 h-3 mr-1" /> COPY</Button>
            </div>
            <pre className="p-4 font-mono text-xs overflow-auto whitespace-pre-wrap text-foreground/90 max-h-[200px]">{resultStr}</pre>

            <div className="border-t-2 border-border p-4 flex-1 overflow-auto">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">MATCHING PATHS — {filteredPaths.length}</span>
              <div className="space-y-0 divide-y divide-border max-h-[200px] overflow-auto">
                {filteredPaths.map(p => (
                  <button key={p} onClick={() => setPath(p)} className="w-full text-left py-1.5 px-1 text-xs font-mono text-foreground/70 hover:text-accent hover:bg-accent/5 transition-colors">{p}</button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
