import { useState, useMemo, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, ArrowDown } from "lucide-react";

type Transform = "camelCase" | "PascalCase" | "snake_case" | "UPPER_SNAKE" | "kebab-case" | "dot.case" | "Title Case" | "UPPERCASE" | "lowercase" | "Sentence case" | "reverse" | "slug" | "constant" | "path/case";

const TRANSFORMS: Transform[] = ["camelCase", "PascalCase", "snake_case", "UPPER_SNAKE", "kebab-case", "dot.case", "Title Case", "UPPERCASE", "lowercase", "Sentence case", "reverse", "slug", "constant", "path/case"];

function splitWords(s: string): string[] {
  return s
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .replace(/[-_./]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
}

function transform(input: string, t: Transform): string {
  const words = splitWords(input);
  if (!words.length) return "";

  switch (t) {
    case "camelCase":
      return words.map((w, i) => i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join("");
    case "PascalCase":
      return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join("");
    case "snake_case":
      return words.map((w) => w.toLowerCase()).join("_");
    case "UPPER_SNAKE":
      return words.map((w) => w.toUpperCase()).join("_");
    case "kebab-case":
      return words.map((w) => w.toLowerCase()).join("-");
    case "dot.case":
      return words.map((w) => w.toLowerCase()).join(".");
    case "Title Case":
      return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
    case "UPPERCASE":
      return input.toUpperCase();
    case "lowercase":
      return input.toLowerCase();
    case "Sentence case":
      return input.charAt(0).toUpperCase() + input.slice(1).toLowerCase();
    case "reverse":
      return [...input].reverse().join("");
    case "slug":
      return words.map((w) => w.toLowerCase()).join("-").replace(/[^a-z0-9-]/g, "");
    case "constant":
      return words.map((w) => w.toUpperCase()).join("_");
    case "path/case":
      return words.map((w) => w.toLowerCase()).join("/");
    default:
      return input;
  }
}

const PRESETS = [
  { name: "HELLO WORLD", text: "hello world" },
  { name: "CAMEL INPUT", text: "myVariableName" },
  { name: "SNAKE INPUT", text: "my_variable_name" },
  { name: "KEBAB INPUT", text: "my-component-name" },
  { name: "MIXED CASE", text: "getUserData" },
  { name: "CLASS NAME", text: "MyReactComponent" },
  { name: "CSS CLASS", text: "nav-bar-item" },
  { name: "FILE NAME", text: "user_profile_page" },
  { name: "API ROUTE", text: "get-all-users" },
  { name: "ENV VAR", text: "DATABASE_URL" },
  { name: "SENTENCE", text: "The quick brown fox jumps" },
  { name: "PACKAGE", text: "@scope/package-name" },
];

const CHAR_TOOLS = [
  { name: "TRIM", fn: (s: string) => s.trim() },
  { name: "REMOVE SPACES", fn: (s: string) => s.replace(/\s+/g, "") },
  { name: "SINGLE SPACE", fn: (s: string) => s.replace(/\s+/g, " ").trim() },
  { name: "REMOVE DUPS", fn: (s: string) => [...new Set(s.split(" "))].join(" ") },
  { name: "SORT WORDS", fn: (s: string) => s.split(/\s+/).sort().join(" ") },
  { name: "UNIQUE CHARS", fn: (s: string) => [...new Set(s)].join("") },
  { name: "STRIP NON-ASCII", fn: (s: string) => s.replace(/[^\x00-\x7F]/g, "") },
  { name: "STRIP NUMBERS", fn: (s: string) => s.replace(/[0-9]/g, "") },
  { name: "STRIP SPECIAL", fn: (s: string) => s.replace(/[^a-zA-Z0-9\s]/g, "") },
  { name: "TRUNCATE 50", fn: (s: string) => s.length > 50 ? s.slice(0, 50) + "..." : s },
  { name: "LINE → CSV", fn: (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean).join(", ") },
  { name: "CSV → LINES", fn: (s: string) => s.split(",").map((l) => l.trim()).filter(Boolean).join("\n") },
];

export default function StringUtils() {
  const [input, setInput] = useState("hello world example");

  const stats = useMemo(() => {
    const chars = input.length;
    const words = input.trim() ? input.trim().split(/\s+/).length : 0;
    const lines = input.split("\n").length;
    const bytes = new Blob([input]).size;
    const sentences = input.split(/[.!?]+/).filter((s) => s.trim()).length;
    const vowels = (input.match(/[aeiouAEIOU]/g) || []).length;
    const consonants = (input.match(/[bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ]/g) || []).length;
    const digits = (input.match(/[0-9]/g) || []).length;
    return { chars, words, lines, bytes, sentences, vowels, consonants, digits };
  }, [input]);

  const allTransforms = useMemo(() => {
    return TRANSFORMS.map((t) => ({ name: t, result: transform(input, t) }));
  }, [input]);

  const applyTransform = useCallback((t: Transform) => {
    setInput(transform(input, t));
    toast.success(`Applied ${t}`);
  }, [input]);

  const applyCharTool = useCallback((fn: (s: string) => string) => {
    setInput(fn(input));
    toast.success("Applied");
  }, [input]);

  return (
    <>
      <Navbar />
      <ToolLayout id="string-utils">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>INPUT</Label>
              <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={4} className="w-full bg-muted border-2 border-border px-3 py-2 text-sm font-mono mt-1 focus:outline-none focus:border-accent text-foreground resize-none" spellCheck={false} />
            </div>

            <div>
              <Label>CASE TRANSFORMS</Label>
              <div className="grid grid-cols-2 gap-1 mt-1">
                {TRANSFORMS.map((t) => (
                  <button key={t} onClick={() => applyTransform(t)} className="border-2 border-border px-1.5 py-1.5 text-[8px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors flex items-center gap-1"><ArrowDown className="w-2.5 h-2.5" />{t}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>TEXT TOOLS</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {CHAR_TOOLS.map((t) => (
                  <button key={t.name} onClick={() => applyCharTool(t.fn)} className="border-2 border-border px-1 py-1 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{t.name}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>SAMPLE INPUTS</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {PRESETS.map((p) => (
                  <button key={p.name} onClick={() => setInput(p.text)} className="border-2 border-border px-1 py-1 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>STATS</Label>
              <div className="grid grid-cols-4 gap-1 mt-1">
                {Object.entries(stats).map(([k, v]) => (
                  <div key={k} className="border-2 border-border p-1.5 text-center">
                    <div className="text-lg font-bold text-accent font-mono">{v}</div>
                    <div className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground">{k}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-1">
              <Button onClick={() => { copyToClipboard(input); toast.success("Copied"); }} className="flex-1 gap-1"><Copy className="w-3.5 h-3.5" />COPY</Button>
              <Button variant="outline" onClick={() => setInput("")}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>ALL CONVERSIONS</Label>
              <Button variant="outline" size="sm" onClick={() => { const lines = allTransforms.map((t) => `${t.name}: ${t.result}`).join("\n"); copyToClipboard(lines); toast.success("All copied"); }}><Copy className="w-3 h-3 mr-1" />ALL</Button>
            </div>
            <div className="flex-1 border-2 border-border overflow-y-auto">
              {allTransforms.length === 0 ? (
                <p className="text-center text-muted-foreground text-xs font-bold uppercase tracking-widest py-12">ENTER TEXT TO CONVERT</p>
              ) : (
                <div className="divide-y divide-border">
                  {allTransforms.map((t) => (
                    <div key={t.name} className="p-3 flex items-center justify-between group hover:bg-muted/50 transition-colors">
                      <div className="flex-1 min-w-0">
                        <div className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground mb-0.5">{t.name}</div>
                        <code className="text-sm font-mono text-foreground break-all">{t.result || "—"}</code>
                      </div>
                      <div className="flex gap-1 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => { copyToClipboard(t.result); toast.success("Copied"); }} aria-label={`Copy ${t.name}`} className="border-2 border-border p-1 hover:border-accent transition-colors"><Copy className="w-3 h-3 text-muted-foreground" /></button>
                        <button onClick={() => setInput(t.result)} aria-label={`Use ${t.name}`} className="border-2 border-border p-1 hover:border-accent transition-colors"><ArrowDown className="w-3 h-3 text-muted-foreground" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
