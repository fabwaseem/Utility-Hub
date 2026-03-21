import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, ArrowLeftRight } from "lucide-react";

type Mode = "yaml-to-json" | "json-to-yaml";

function jsonToYaml(obj: unknown, indent: number = 2, level: number = 0): string {
  const pad = " ".repeat(indent * level);
  const padInner = " ".repeat(indent * (level + 1));

  if (obj === null) return "null";
  if (obj === undefined) return "null";
  if (typeof obj === "boolean") return obj ? "true" : "false";
  if (typeof obj === "number") return String(obj);
  if (typeof obj === "string") {
    if (obj.includes("\n")) return `|\n${obj.split("\n").map((l) => padInner + l).join("\n")}`;
    if (/[:#{}[\],&*?|>!%@`]/.test(obj) || obj === "" || /^\s|\s$/.test(obj)) return `"${obj.replace(/"/g, '\\"')}"`;
    return obj;
  }

  if (Array.isArray(obj)) {
    if (obj.length === 0) return "[]";
    return obj.map((item) => {
      const val = jsonToYaml(item, indent, level + 1);
      if (typeof item === "object" && item !== null && !Array.isArray(item)) {
        const lines = val.split("\n");
        return `${pad}- ${lines[0].trim()}\n${lines.slice(1).map((l) => pad + "  " + l.trim()).join("\n")}`.trimEnd();
      }
      return `${pad}- ${val}`;
    }).join("\n");
  }

  if (typeof obj === "object") {
    const entries = Object.entries(obj as Record<string, unknown>);
    if (entries.length === 0) return "{}";
    return entries.map(([key, value]) => {
      const safeKey = /[:#{}[\],&*?|>!%@`\s]/.test(key) ? `"${key}"` : key;
      if (typeof value === "object" && value !== null) {
        return `${pad}${safeKey}:\n${jsonToYaml(value, indent, level + 1)}`;
      }
      return `${pad}${safeKey}: ${jsonToYaml(value, indent, level + 1)}`;
    }).join("\n");
  }

  return String(obj);
}

function yamlToJson(yaml: string): unknown {
  const lines = yaml.split("\n");
  const result: Record<string, unknown> = {};
  const stack: { obj: Record<string, unknown>; indent: number }[] = [{ obj: result, indent: -1 }];

  for (const line of lines) {
    const trimmed = line.replace(/\s+$/, "");
    if (!trimmed || trimmed.startsWith("#")) continue;

    const indent = line.search(/\S/);
    if (indent < 0) continue;

    const content = trimmed.trim();

    if (content.startsWith("- ")) {
      const val = content.slice(2).trim();
      const parent = stack[stack.length - 1];
      const parentObj = parent.obj;
      const keys = Object.keys(parentObj);
      const lastKey = keys[keys.length - 1];
      if (lastKey && Array.isArray(parentObj[lastKey])) {
        (parentObj[lastKey] as unknown[]).push(parseYamlValue(val));
      }
      continue;
    }

    const colonIdx = content.indexOf(":");
    if (colonIdx === -1) continue;

    const key = content.slice(0, colonIdx).trim().replace(/^["']|["']$/g, "");
    const rawValue = content.slice(colonIdx + 1).trim();

    while (stack.length > 1 && stack[stack.length - 1].indent >= indent) {
      stack.pop();
    }

    const current = stack[stack.length - 1].obj;

    if (rawValue === "" || rawValue === "|" || rawValue === ">") {
      const nextLineIdx = lines.indexOf(line) + 1;
      if (nextLineIdx < lines.length) {
        const nextLine = lines[nextLineIdx];
        const nextIndent = nextLine.search(/\S/);
        const nextContent = nextLine.trim();
        if (nextContent.startsWith("- ")) {
          current[key] = [];
        } else if (nextIndent > indent) {
          const child: Record<string, unknown> = {};
          current[key] = child;
          stack.push({ obj: child, indent });
        } else {
          current[key] = "";
        }
      } else {
        current[key] = "";
      }
    } else {
      current[key] = parseYamlValue(rawValue);
    }
  }

  return result;
}

function parseYamlValue(val: string): unknown {
  if (val === "null" || val === "~") return null;
  if (val === "true") return true;
  if (val === "false") return false;
  if (/^-?\d+$/.test(val)) return parseInt(val);
  if (/^-?\d+\.\d+$/.test(val)) return parseFloat(val);
  if (/^["'].*["']$/.test(val)) return val.slice(1, -1);
  if (val === "[]") return [];
  if (val === "{}") return {};
  return val;
}

const PRESETS = [
  { name: "API CONFIG", mode: "json-to-yaml" as Mode, input: `{"server":{"port":3000,"host":"localhost","cors":{"enabled":true,"origins":["http://localhost:3000"]}},"database":{"type":"postgres","host":"localhost","port":5432,"name":"mydb","pool":{"min":2,"max":10}},"logging":{"level":"info","format":"json"}}` },
  { name: "DOCKER COMPOSE", mode: "yaml-to-json" as Mode, input: `version: "3.8"\nservices:\n  app:\n    image: node:20\n    ports:\n      - "3000:3000"\n    environment:\n      NODE_ENV: production\n  db:\n    image: postgres:16\n    ports:\n      - "5432:5432"` },
  { name: "K8S DEPLOY", mode: "yaml-to-json" as Mode, input: `apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: my-app\n  labels:\n    app: my-app\nspec:\n  replicas: 3\n  selector:\n    matchLabels:\n      app: my-app` },
  { name: "GITHUB ACTION", mode: "yaml-to-json" as Mode, input: `name: CI\non:\n  push:\n    branches:\n      - main\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4` },
  { name: "PACKAGE", mode: "json-to-yaml" as Mode, input: `{"name":"my-app","version":"1.0.0","scripts":{"dev":"vite","build":"tsc && vite build"},"dependencies":{"react":"^19.0.0"},"devDependencies":{"typescript":"^5.0.0"}}` },
  { name: "NESTED", mode: "json-to-yaml" as Mode, input: `{"a":{"b":{"c":{"d":"deep","e":[1,2,3]},"f":true},"g":null}}` },
];

export default function YamlFormatter() {
  const [input, setInput] = useState(PRESETS[0].input);
  const [mode, setMode] = useState<Mode>("json-to-yaml");
  const [indent, setIndent] = useState(2);

  const { output, error, stats } = useMemo(() => {
    try {
      if (mode === "json-to-yaml") {
        const parsed = JSON.parse(input);
        const yaml = jsonToYaml(parsed, indent);
        return { output: yaml, error: null, stats: { lines: yaml.split("\n").length, bytes: new Blob([yaml]).size } };
      } else {
        const parsed = yamlToJson(input);
        const json = JSON.stringify(parsed, null, indent);
        return { output: json, error: null, stats: { lines: json.split("\n").length, bytes: new Blob([json]).size } };
      }
    } catch (e) {
      return { output: "", error: (e as Error).message, stats: { lines: 0, bytes: 0 } };
    }
  }, [input, mode, indent]);

  return (
    <>
      <Navbar />
      <ToolLayout id="yaml-formatter">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>MODE</Label>
              <div className="flex gap-1 mt-1">
                <button onClick={() => setMode("json-to-yaml")} aria-pressed={mode === "json-to-yaml"} className={`flex-1 border-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${mode === "json-to-yaml" ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>JSON → YAML</button>
                <button onClick={() => setMode("yaml-to-json")} aria-pressed={mode === "yaml-to-json"} className={`flex-1 border-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${mode === "yaml-to-json" ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>YAML → JSON</button>
              </div>
            </div>

            <div>
              <Label>{mode === "json-to-yaml" ? "JSON INPUT" : "YAML INPUT"}</Label>
              <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={14} className="w-full bg-muted border-2 border-border px-3 py-2 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground resize-none" spellCheck={false} />
              {error && <p className="text-red-400 text-[9px] font-mono mt-1">{error}</p>}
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
                  <button key={p.name} onClick={() => { setInput(p.input); setMode(p.mode); }} className="border-2 border-border px-1 py-1 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-1">
              <Button onClick={() => { if (output) { setInput(output); setMode(mode === "json-to-yaml" ? "yaml-to-json" : "json-to-yaml"); } }} className="flex-1 gap-1" variant="outline"><ArrowLeftRight className="w-3.5 h-3.5" />SWAP</Button>
              <Button onClick={() => { copyToClipboard(output); toast.success("Copied"); }} className="flex-1 gap-1" disabled={!output}><Copy className="w-3.5 h-3.5" />COPY</Button>
              <Button variant="outline" onClick={() => setInput("")}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>{mode === "json-to-yaml" ? "YAML OUTPUT" : "JSON OUTPUT"}</Label>
              <span className="text-[9px] font-mono text-muted-foreground">{stats.lines} LINES • {stats.bytes} B</span>
            </div>
            <div className="flex-1 border-2 border-border overflow-y-auto">
              <pre className="p-3 text-xs font-mono text-foreground whitespace-pre leading-relaxed">{output || "ENTER VALID INPUT TO CONVERT"}</pre>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
