import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

type Draft = "draft-04" | "draft-07" | "2020-12";

const DRAFTS: Draft[] = ["draft-04", "draft-07", "2020-12"];
const DRAFT_URLS: Record<Draft, string> = {
  "draft-04": "http://json-schema.org/draft-04/schema#",
  "draft-07": "http://json-schema.org/draft-07/schema#",
  "2020-12": "https://json-schema.org/draft/2020-12/schema",
};

function inferType(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  return typeof value;
}

function generateSchema(value: unknown, draft: Draft, allRequired: boolean, addDescriptions: boolean, title: string): Record<string, unknown> {
  const t = inferType(value);

  if (t === "object" && value && typeof value === "object" && !Array.isArray(value)) {
    const props: Record<string, unknown> = {};
    const required: string[] = [];
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      props[k] = generateSchema(v, draft, allRequired, addDescriptions, "");
      if (allRequired) required.push(k);
    }
    const schema: Record<string, unknown> = { type: "object", properties: props };
    if (required.length) schema.required = required;
    if (addDescriptions) schema.description = title ? `Schema for ${title}` : "Object";
    return schema;
  }

  if (t === "array" && Array.isArray(value)) {
    if (value.length === 0) {
      return { type: "array", items: {} };
    }
    const itemSchema = generateSchema(value[0], draft, allRequired, addDescriptions, "");
    const schema: Record<string, unknown> = { type: "array", items: itemSchema };
    if (addDescriptions) schema.description = "Array";
    return schema;
  }

  if (t === "string") {
    const v = value as string;
    const schema: Record<string, unknown> = { type: "string" };
    if (/^\d{4}-\d{2}-\d{2}T/.test(v)) schema.format = "date-time";
    else if (/^\d{4}-\d{2}-\d{2}$/.test(v)) schema.format = "date";
    else if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) schema.format = "email";
    else if (/^https?:\/\//.test(v)) schema.format = "uri";
    else if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)) schema.format = "uuid";
    return schema;
  }

  if (t === "number") {
    const v = value as number;
    return Number.isInteger(v) ? { type: "integer" } : { type: "number" };
  }

  return { type: t };
}

function buildRootSchema(value: unknown, draft: Draft, allRequired: boolean, addDescriptions: boolean, title: string, schemaId: string): Record<string, unknown> {
  const inner = generateSchema(value, draft, allRequired, addDescriptions, title);
  const root: Record<string, unknown> = {};
  if (draft === "2020-12") {
    root.$schema = DRAFT_URLS[draft];
  } else {
    root.$schema = DRAFT_URLS[draft];
  }
  if (schemaId) root.$id = schemaId;
  if (title) root.title = title;
  if (addDescriptions) root.description = `Schema for ${title || "data"}`;
  return { ...root, ...inner };
}

const PRESETS = [
  { name: "USER", json: `{"id": 1, "name": "John Doe", "email": "john@example.com", "age": 30, "active": true}` },
  { name: "API RESPONSE", json: `{"status": 200, "data": {"users": [{"id": 1, "name": "Alice"}]}, "meta": {"total": 100, "page": 1}}` },
  { name: "CONFIG", json: `{"port": 3000, "host": "localhost", "database": {"url": "postgresql://localhost/db", "pool": 10}, "debug": false}` },
  { name: "PRODUCT", json: `{"sku": "PRD-001", "name": "Widget", "price": 29.99, "tags": ["sale", "new"], "inStock": true, "dimensions": {"width": 10, "height": 5}}` },
  { name: "EVENT", json: `{"type": "click", "timestamp": "2024-01-15T10:30:00Z", "target": "#btn", "metadata": {"x": 100, "y": 200}}` },
  { name: "BLOG POST", json: `{"title": "Hello World", "slug": "hello-world", "content": "Lorem ipsum", "author": {"name": "Jane", "avatar": "https://example.com/avatar.jpg"}, "tags": ["intro"], "published": true, "createdAt": "2024-01-01"}` },
  { name: "TODO", json: `{"id": "550e8400-e29b-41d4-a716-446655440000", "title": "Buy groceries", "completed": false, "priority": 2, "dueDate": "2024-02-01"}` },
  { name: "PACKAGE", json: `{"name": "@scope/pkg", "version": "1.0.0", "main": "index.js", "scripts": {"build": "tsc", "test": "jest"}, "dependencies": {"react": "^19.0.0"}}` },
  { name: "EMPTY OBJ", json: `{}` },
  { name: "EMPTY ARR", json: `[]` },
  { name: "NESTED", json: `{"a": {"b": {"c": {"d": "deep"}}}}` },
  { name: "MIXED ARRAY", json: `{"items": [{"type": "text", "value": "hello"}, {"type": "number", "value": 42}]}` },
];

export default function JSONSchema() {
  const [input, setInput] = useState(PRESETS[0].json);
  const [draft, setDraft] = useState<Draft>("draft-07");
  const [allRequired, setAllRequired] = useState(true);
  const [addDescriptions, setAddDescriptions] = useState(false);
  const [title, setTitle] = useState("MySchema");
  const [schemaId, setSchemaId] = useState("");
  const [indent, setIndent] = useState(2);

  const { schema, error, stats } = useMemo(() => {
    try {
      const parsed = JSON.parse(input);
      const s = buildRootSchema(parsed, draft, allRequired, addDescriptions, title, schemaId);
      const output = JSON.stringify(s, null, indent);
      const propCount = (output.match(/"type"/g) || []).length;
      const reqCount = allRequired ? (output.match(/"required"/g) || []).length : 0;
      return { schema: output, error: null, stats: { properties: propCount, required: reqCount, lines: output.split("\n").length, bytes: new Blob([output]).size } };
    } catch (e) {
      return { schema: "", error: (e as Error).message, stats: { properties: 0, required: 0, lines: 0, bytes: 0 } };
    }
  }, [input, draft, allRequired, addDescriptions, title, schemaId, indent]);

  return (
    <>
      <Navbar />
      <ToolLayout id="json-schema">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>SAMPLE JSON</Label>
              <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={8} className="w-full bg-muted border-2 border-border px-3 py-2 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground resize-none" spellCheck={false} />
              {error && <p className="text-red-400 text-[9px] font-mono mt-1">{error}</p>}
            </div>

            <div>
              <Label>DRAFT VERSION</Label>
              <div className="flex gap-1 mt-1">
                {DRAFTS.map((d) => (
                  <button key={d} onClick={() => setDraft(d)} aria-pressed={draft === d} className={`flex-1 border-2 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${draft === d ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{d}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>SCHEMA TITLE</Label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-muted border-2 border-border px-3 py-1.5 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" placeholder="MySchema" />
            </div>

            <div>
              <Label>SCHEMA $ID (OPTIONAL)</Label>
              <input value={schemaId} onChange={(e) => setSchemaId(e.target.value)} className="w-full bg-muted border-2 border-border px-3 py-1.5 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" placeholder="https://example.com/schema" />
            </div>

            <div>
              <Label>OPTIONS</Label>
              <div className="flex gap-1 mt-1">
                <button onClick={() => setAllRequired(!allRequired)} aria-pressed={allRequired} className={`flex-1 border-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${allRequired ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>REQUIRED</button>
                <button onClick={() => setAddDescriptions(!addDescriptions)} aria-pressed={addDescriptions} className={`flex-1 border-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${addDescriptions ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>DESCRIPTIONS</button>
              </div>
            </div>

            <div>
              <Label>INDENT — {indent} SPACES</Label>
              <div className="flex gap-1 mt-1">
                {[2, 4].map((n) => (
                  <button key={n} onClick={() => setIndent(n)} aria-pressed={indent === n} className={`flex-1 border-2 py-1.5 text-[9px] font-bold tracking-widest transition-colors ${indent === n ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{n}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {PRESETS.map((p) => (
                  <button key={p.name} onClick={() => setInput(p.json)} className="border-2 border-border px-1 py-1 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-1">
              <Button onClick={() => { copyToClipboard(schema); toast.success("Schema copied"); }} className="flex-1 gap-1" disabled={!schema}><Copy className="w-3.5 h-3.5" />COPY</Button>
              <Button variant="outline" onClick={() => { setInput("{}"); setTitle("MySchema"); setSchemaId(""); }}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>JSON SCHEMA OUTPUT</Label>
              <span className="text-[9px] font-mono text-muted-foreground">{stats.properties} TYPES • {stats.lines} LINES • {stats.bytes} B</span>
            </div>
            <div className="flex-1 border-2 border-border overflow-y-auto">
              <pre className="p-3 text-xs font-mono text-foreground whitespace-pre leading-relaxed">{schema || "ENTER VALID JSON TO GENERATE SCHEMA"}</pre>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
