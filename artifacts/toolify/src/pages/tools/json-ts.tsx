import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

type OutputMode = "interface" | "type" | "zod";

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function singularize(s: string): string {
  if (s.endsWith("ies")) return s.slice(0, -3) + "y";
  if (s.endsWith("ses") || s.endsWith("xes") || s.endsWith("zes")) return s.slice(0, -2);
  if (s.endsWith("s") && !s.endsWith("ss") && !s.endsWith("us")) return s.slice(0, -1);
  return s;
}

function camelToWords(s: string): string {
  return s.replace(/([A-Z])/g, " $1").trim();
}

function inferType(value: any, key: string, rootName: string, interfaces: Map<string, string>, mode: OutputMode, depth: number): string {
  if (value === null) return "null";
  if (value === undefined) return "undefined";

  if (Array.isArray(value)) {
    if (value.length === 0) return mode === "zod" ? "z.array(z.unknown())" : "unknown[]";
    const first = value[0];
    if (typeof first === "object" && first !== null && !Array.isArray(first)) {
      const itemName = capitalize(singularize(key));
      generateInterface(first, itemName, interfaces, mode, depth + 1);
      return mode === "zod" ? `z.array(${itemName}Schema)` : `${itemName}[]`;
    }
    const itemType = inferType(first, key, rootName, interfaces, mode, depth);
    return mode === "zod" ? `z.array(${itemType})` : `${itemType}[]`;
  }

  if (typeof value === "object") {
    const nestedName = capitalize(key);
    generateInterface(value, nestedName, interfaces, mode, depth + 1);
    return mode === "zod" ? `${nestedName}Schema` : nestedName;
  }

  switch (typeof value) {
    case "string":
      return mode === "zod" ? "z.string()" : "string";
    case "number":
      return mode === "zod" ? "z.number()" : "number";
    case "boolean":
      return mode === "zod" ? "z.boolean()" : "boolean";
    default:
      return mode === "zod" ? "z.unknown()" : "unknown";
  }
}

function generateInterface(obj: Record<string, any>, name: string, interfaces: Map<string, string>, mode: OutputMode, depth: number): void {
  if (depth > 10) return;

  const entries = Object.entries(obj);
  let code = "";

  if (mode === "interface") {
    code = `export interface ${name} {\n`;
    for (const [key, value] of entries) {
      const type = inferType(value, key, name, interfaces, mode, depth);
      const optional = value === null || value === undefined;
      code += `  ${key}${optional ? "?" : ""}: ${type};\n`;
    }
    code += `}`;
  } else if (mode === "type") {
    code = `export type ${name} = {\n`;
    for (const [key, value] of entries) {
      const type = inferType(value, key, name, interfaces, mode, depth);
      const optional = value === null || value === undefined;
      code += `  ${key}${optional ? "?" : ""}: ${type};\n`;
    }
    code += `};`;
  } else {
    code = `export const ${name}Schema = z.object({\n`;
    for (const [key, value] of entries) {
      const type = inferType(value, key, name, interfaces, mode, depth);
      const optional = value === null || value === undefined;
      code += `  ${key}: ${type}${optional ? ".optional()" : ""},\n`;
    }
    code += `});\n\nexport type ${name} = z.infer<typeof ${name}Schema>;`;
  }

  interfaces.set(name, code);
}

function jsonToTs(json: string, rootName: string, mode: OutputMode): { output: string; error: string | null; stats: { types: number; fields: number } } {
  try {
    const parsed = JSON.parse(json);
    const interfaces = new Map<string, string>();

    if (typeof parsed !== "object" || parsed === null) {
      return { output: `export type ${rootName} = ${typeof parsed};`, error: null, stats: { types: 1, fields: 0 } };
    }

    if (Array.isArray(parsed)) {
      if (parsed.length === 0) return { output: `export type ${rootName} = unknown[];`, error: null, stats: { types: 1, fields: 0 } };
      const first = parsed[0];
      if (typeof first === "object" && first !== null) {
        generateInterface(first, rootName, interfaces, mode, 0);
      } else {
        const t = mode === "zod" ? `z.array(z.${typeof first}())` : `${typeof first}[]`;
        return { output: `export type ${rootName} = ${t};`, error: null, stats: { types: 1, fields: 0 } };
      }
    } else {
      generateInterface(parsed, rootName, interfaces, mode, 0);
    }

    const allEntries = [...interfaces.entries()].reverse();
    const totalFields = allEntries.reduce((sum, [_, code]) => sum + (code.match(/\n/g)?.length || 0) - 1, 0);
    const header = mode === "zod" ? 'import { z } from "zod";\n\n' : "";
    return {
      output: header + allEntries.map(([_, code]) => code).join("\n\n"),
      error: null,
      stats: { types: allEntries.length, fields: totalFields }
    };
  } catch (e: any) {
    return { output: "", error: e.message || "Invalid JSON", stats: { types: 0, fields: 0 } };
  }
}

const SAMPLE = JSON.stringify({
  id: 1,
  name: "John Doe",
  email: "john@example.com",
  active: true,
  age: 30,
  address: {
    street: "123 Main St",
    city: "Springfield",
    state: "IL",
    zip: "62701",
    coordinates: { lat: 39.7817, lng: -89.6501 }
  },
  roles: ["admin", "editor"],
  posts: [
    { id: 1, title: "Hello World", published: true, tags: ["intro", "welcome"], createdAt: "2024-01-15T10:00:00Z" },
    { id: 2, title: "Second Post", published: false, tags: [], createdAt: "2024-02-20T14:30:00Z" }
  ],
  metadata: null
}, null, 2);

const PRESETS = [
  { name: "USER", json: SAMPLE },
  { name: "API RESP", json: JSON.stringify({ status: "success", data: { items: [{ id: 1, name: "Item 1", price: 9.99 }], total: 100, page: 1, perPage: 20 }, meta: { requestId: "abc-123", timestamp: 1700000000 } }, null, 2) },
  { name: "CONFIG", json: JSON.stringify({ database: { host: "localhost", port: 5432, name: "mydb", ssl: true }, redis: { url: "redis://localhost:6379", ttl: 3600 }, features: { darkMode: true, beta: false } }, null, 2) },
  { name: "EVENT", json: JSON.stringify({ event: "user.signup", data: { userId: "u_123", email: "test@test.com", plan: "pro", trial: true, expiresAt: "2025-01-01" }, timestamp: 1700000000, source: "web" }, null, 2) },
];

export default function JsonTs() {
  const [json, setJson] = useState(SAMPLE);
  const [rootName, setRootName] = useState("Root");
  const [mode, setMode] = useState<OutputMode>("interface");

  const result = useMemo(() => jsonToTs(json, rootName, mode), [json, rootName, mode]);

  return (
    <>
      <Navbar />
      <ToolLayout id="json-ts">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-border">
          <div className="bg-background border-2 border-border flex flex-col min-h-[500px]">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">JSON INPUT</span>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => setJson(SAMPLE)}>SAMPLE</Button>
                <Button variant="ghost" size="sm" onClick={() => setJson("")}><RotateCcw className="w-3 h-3 mr-1" /> CLEAR</Button>
              </div>
            </div>
            <textarea
              value={json}
              onChange={e => setJson(e.target.value)}
              className="flex-1 bg-transparent p-4 font-mono text-sm resize-none focus:outline-none text-foreground min-h-[300px]"
              spellCheck={false}
              placeholder="Paste your JSON here..."
            />
            <div className="border-t-2 border-border p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Label className="shrink-0">ROOT NAME</Label>
                <Input value={rootName} onChange={e => setRootName(e.target.value)} className="font-mono text-sm flex-1" />
              </div>
              <div className="grid grid-cols-3 gap-1">
                {(["interface", "type", "zod"] as OutputMode[]).map(m => (
                  <button key={m} onClick={() => setMode(m)} className={`border-2 px-3 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${mode === m ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{m}</button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-1">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => setJson(p.json)} className="border-2 border-border px-3 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors text-left">{p.name}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-background border-2 border-border flex flex-col min-h-[500px]">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">TYPESCRIPT OUTPUT</span>
              <div className="flex gap-2">
                {result.output && (
                  <Button variant="ghost" size="sm" onClick={() => { copyToClipboard(result.output); toast.success("TypeScript copied"); }}><Copy className="w-3 h-3 mr-1" /> COPY</Button>
                )}
              </div>
            </div>

            {result.error ? (
              <div className="flex-1 p-4">
                <p className="text-sm text-red-400 font-mono">{result.error}</p>
              </div>
            ) : (
              <pre className="flex-1 p-4 font-mono text-sm overflow-auto text-foreground/90 whitespace-pre-wrap">{result.output}</pre>
            )}

            {!result.error && (
              <div className="border-t-2 border-border p-4 flex items-center justify-between">
                <div className="flex gap-4 text-xs font-mono text-muted-foreground">
                  <span><span className="text-accent">{result.stats.types}</span> types</span>
                  <span><span className="text-accent">{result.stats.fields}</span> fields</span>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{mode.toUpperCase()}</span>
              </div>
            )}
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
