import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, ArrowLeftRight } from "lucide-react";

type ViewMode = "inline" | "side-by-side";

interface DiffLine {
  type: "equal" | "added" | "removed";
  text: string;
  lineNum?: { left?: number; right?: number };
}

function computeDiff(a: string, b: string): DiffLine[] {
  const linesA = a.split("\n");
  const linesB = b.split("\n");
  const result: DiffLine[] = [];

  const maxLen = Math.max(linesA.length, linesB.length);
  const lcsMatrix: number[][] = Array.from({ length: linesA.length + 1 }, () => Array(linesB.length + 1).fill(0));

  for (let i = 1; i <= linesA.length; i++) {
    for (let j = 1; j <= linesB.length; j++) {
      if (linesA[i - 1] === linesB[j - 1]) {
        lcsMatrix[i][j] = lcsMatrix[i - 1][j - 1] + 1;
      } else {
        lcsMatrix[i][j] = Math.max(lcsMatrix[i - 1][j], lcsMatrix[i][j - 1]);
      }
    }
  }

  let i = linesA.length, j = linesB.length;
  const stack: DiffLine[] = [];

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && linesA[i - 1] === linesB[j - 1]) {
      stack.push({ type: "equal", text: linesA[i - 1], lineNum: { left: i, right: j } });
      i--; j--;
    } else if (j > 0 && (i === 0 || lcsMatrix[i][j - 1] >= lcsMatrix[i - 1][j])) {
      stack.push({ type: "added", text: linesB[j - 1], lineNum: { right: j } });
      j--;
    } else if (i > 0) {
      stack.push({ type: "removed", text: linesA[i - 1], lineNum: { left: i } });
      i--;
    }
  }

  return stack.reverse();
}

const SAMPLE_A = `function greet(name) {
  console.log("Hello, " + name);
  return true;
}

const users = ["Alice", "Bob"];
users.forEach(greet);`;

const SAMPLE_B = `function greet(name, greeting = "Hello") {
  console.log(greeting + ", " + name + "!");
  return true;
}

const users = ["Alice", "Bob", "Charlie"];
users.forEach(user => greet(user));
console.log("Done!");`;

const PRESETS = [
  { name: "CODE CHANGE", a: SAMPLE_A, b: SAMPLE_B },
  { name: "SIMPLE", a: "line 1\nline 2\nline 3\nline 4", b: "line 1\nline 2 modified\nline 3\nline 5\nline 6" },
  { name: "JSON", a: '{\n  "name": "John",\n  "age": 30,\n  "city": "NYC"\n}', b: '{\n  "name": "Jane",\n  "age": 25,\n  "city": "LA",\n  "active": true\n}' },
];

export default function TextDiff() {
  const [textA, setTextA] = useState(SAMPLE_A);
  const [textB, setTextB] = useState(SAMPLE_B);
  const [viewMode, setViewMode] = useState<ViewMode>("inline");

  const diff = useMemo(() => computeDiff(textA, textB), [textA, textB]);

  const stats = useMemo(() => {
    const added = diff.filter(d => d.type === "added").length;
    const removed = diff.filter(d => d.type === "removed").length;
    const equal = diff.filter(d => d.type === "equal").length;
    return { added, removed, equal, total: diff.length };
  }, [diff]);

  const swap = () => { const t = textA; setTextA(textB); setTextB(t); };
  const reset = () => { setTextA(SAMPLE_A); setTextB(SAMPLE_B); };

  const lineStyle = (type: DiffLine["type"]) => {
    switch (type) {
      case "added": return "bg-green-500/10 text-green-300 border-l-2 border-green-500";
      case "removed": return "bg-red-500/10 text-red-300 border-l-2 border-red-500";
      default: return "text-foreground/70 border-l-2 border-transparent";
    }
  };

  const linePrefix = (type: DiffLine["type"]) => {
    switch (type) {
      case "added": return "+";
      case "removed": return "-";
      default: return " ";
    }
  };

  return (
    <>
      <Navbar />
      <ToolLayout id="text-diff">
        <div className="space-y-0">
          <div className="flex items-center justify-between border-2 border-border p-4 bg-background">
            <div className="flex gap-4 text-xs font-mono">
              <span className="text-green-400">+{stats.added} added</span>
              <span className="text-red-400">-{stats.removed} removed</span>
              <span className="text-muted-foreground">{stats.equal} unchanged</span>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setViewMode("inline")} className={`border-2 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest transition-colors ${viewMode === "inline" ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>INLINE</button>
              <button onClick={() => setViewMode("side-by-side")} className={`border-2 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest transition-colors ${viewMode === "side-by-side" ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>SIDE BY SIDE</button>
              <Button variant="outline" size="sm" onClick={swap}><ArrowLeftRight className="w-3 h-3 mr-1" /> SWAP</Button>
              <Button variant="outline" size="sm" onClick={reset}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-border">
            <div className="bg-background border-2 border-border flex flex-col">
              <div className="border-b-2 border-border p-3 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">ORIGINAL (A)</span>
                <Button variant="ghost" size="sm" onClick={() => setTextA("")}>CLEAR</Button>
              </div>
              <textarea
                value={textA}
                onChange={e => setTextA(e.target.value)}
                className="flex-1 bg-transparent p-4 font-mono text-sm resize-none focus:outline-none text-foreground min-h-[200px]"
                spellCheck={false}
                placeholder="Paste original text here..."
              />
            </div>
            <div className="bg-background border-2 border-border flex flex-col">
              <div className="border-b-2 border-border p-3 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">MODIFIED (B)</span>
                <Button variant="ghost" size="sm" onClick={() => setTextB("")}>CLEAR</Button>
              </div>
              <textarea
                value={textB}
                onChange={e => setTextB(e.target.value)}
                className="flex-1 bg-transparent p-4 font-mono text-sm resize-none focus:outline-none text-foreground min-h-[200px]"
                spellCheck={false}
                placeholder="Paste modified text here..."
              />
            </div>
          </div>

          <div className="border-2 border-border p-3 bg-background flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-widest text-accent">DIFF OUTPUT</span>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => {
                const txt = diff.map(d => `${linePrefix(d.type)} ${d.text}`).join("\n");
                copyToClipboard(txt); toast.success("Diff copied");
              }}><Copy className="w-3 h-3 mr-1" /> COPY DIFF</Button>
              <Label>PRESETS</Label>
              {PRESETS.map(p => (
                <button key={p.name} onClick={() => { setTextA(p.a); setTextB(p.b); }} className="border border-border px-2 py-1 text-[9px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent transition-colors">{p.name}</button>
              ))}
            </div>
          </div>

          {viewMode === "inline" ? (
            <div className="border-2 border-border bg-background overflow-auto max-h-[400px]">
              {diff.map((line, i) => (
                <div key={i} className={`flex items-start font-mono text-sm ${lineStyle(line.type)} px-4 py-0.5`}>
                  <span className="text-muted-foreground/40 w-12 text-right pr-3 select-none shrink-0">{line.lineNum?.left || line.lineNum?.right || ""}</span>
                  <span className="text-muted-foreground/60 w-4 shrink-0 select-none">{linePrefix(line.type)}</span>
                  <span className="whitespace-pre-wrap break-all">{line.text}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-px bg-border">
              <div className="bg-background border-2 border-border overflow-auto max-h-[400px]">
                {diff.filter(d => d.type !== "added").map((line, i) => (
                  <div key={i} className={`flex items-start font-mono text-sm ${lineStyle(line.type)} px-4 py-0.5`}>
                    <span className="text-muted-foreground/40 w-10 text-right pr-3 select-none shrink-0">{line.lineNum?.left || ""}</span>
                    <span className="whitespace-pre-wrap break-all">{line.text}</span>
                  </div>
                ))}
              </div>
              <div className="bg-background border-2 border-border overflow-auto max-h-[400px]">
                {diff.filter(d => d.type !== "removed").map((line, i) => (
                  <div key={i} className={`flex items-start font-mono text-sm ${lineStyle(line.type)} px-4 py-0.5`}>
                    <span className="text-muted-foreground/40 w-10 text-right pr-3 select-none shrink-0">{line.lineNum?.right || ""}</span>
                    <span className="whitespace-pre-wrap break-all">{line.text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </ToolLayout>
    </>
  );
}
