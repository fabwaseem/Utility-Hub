import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, Shuffle, RotateCcw, ArrowLeftRight } from "lucide-react";

type Mode = "css-to-tw" | "tw-to-css";

const PRESETS = [
  { name: "SUNSET", css: "linear-gradient(to right, #f97316, #ef4444, #ec4899)" },
  { name: "OCEAN", css: "linear-gradient(to bottom right, #06b6d4, #3b82f6, #8b5cf6)" },
  { name: "FOREST", css: "linear-gradient(135deg, #22c55e, #16a34a, #15803d)" },
  { name: "MIDNIGHT", css: "linear-gradient(to bottom, #1e1b4b, #312e81, #4338ca)" },
  { name: "GOLD", css: "linear-gradient(to right, #fbbf24, #f59e0b, #d97706)" },
  { name: "AURORA", css: "linear-gradient(to right, #a78bfa, #ec4899, #ef4444)" },
  { name: "MONO", css: "linear-gradient(to bottom, #f5f5f5, #a3a3a3, #404040)" },
  { name: "NEON", css: "linear-gradient(to right, #DFE104, #22d3ee)" },
];

const TW_DIR_MAP: Record<string, string> = {
  "to top": "bg-gradient-to-t",
  "to bottom": "bg-gradient-to-b",
  "to left": "bg-gradient-to-l",
  "to right": "bg-gradient-to-r",
  "to top left": "bg-gradient-to-tl",
  "to top right": "bg-gradient-to-tr",
  "to bottom left": "bg-gradient-to-bl",
  "to bottom right": "bg-gradient-to-br",
};

const CSS_DIR_MAP: Record<string, string> = Object.fromEntries(Object.entries(TW_DIR_MAP).map(([k, v]) => [v, k]));

const DEG_TO_DIR: Record<string, string> = {
  "0": "to top", "45": "to top right", "90": "to right", "135": "to bottom right",
  "180": "to bottom", "225": "to bottom left", "270": "to left", "315": "to top left",
};

function cssToTailwind(css: string): { tw: string; valid: boolean } {
  const match = css.match(/linear-gradient\(\s*([^,]+)\s*,\s*(.+)\)/i);
  if (!match) return { tw: "", valid: false };

  let dirStr = match[1].trim();
  if (/^\d+deg$/.test(dirStr)) {
    dirStr = DEG_TO_DIR[dirStr.replace("deg", "")] || dirStr;
  }
  const twDir = TW_DIR_MAP[dirStr];
  if (!twDir) return { tw: `/* Unsupported direction: ${dirStr} */`, valid: false };

  const colors = match[2].split(",").map(c => c.trim());
  const slots = ["from", "via", "to"];
  const parts = [twDir];
  colors.forEach((color, i) => {
    const slot = i < 2 ? slots[i] : i === colors.length - 1 ? "to" : `via`;
    const hexMatch = color.match(/#[0-9a-fA-F]{3,8}/);
    if (hexMatch) {
      parts.push(`${slot}-[${hexMatch[0]}]`);
    }
  });

  return { tw: parts.join(" "), valid: true };
}

function tailwindToCss(tw: string): { css: string; valid: boolean } {
  const tokens = tw.trim().split(/\s+/);
  const dirToken = tokens.find(t => t.startsWith("bg-gradient-to-"));
  if (!dirToken) return { css: "", valid: false };

  const cssDir = CSS_DIR_MAP[dirToken] || "to right";
  const colors: string[] = [];

  for (const token of tokens) {
    const m = token.match(/^(from|via|to)-\[([^\]]+)\]$/);
    if (m) colors.push(m[2]);
    const named = token.match(/^(from|via|to)-([\w]+-\d+)$/);
    if (named) colors.push(`var(--color-${named[2]})`);
  }

  if (colors.length === 0) return { css: "", valid: false };
  return { css: `linear-gradient(${cssDir}, ${colors.join(", ")})`, valid: true };
}

export default function GradientTailwind() {
  const [mode, setMode] = useState<Mode>("css-to-tw");
  const [cssInput, setCssInput] = useState("linear-gradient(to right, #DFE104, #22d3ee)");
  const [twInput, setTwInput] = useState("bg-gradient-to-r from-[#DFE104] to-[#22d3ee]");

  const result = useMemo(() => {
    if (mode === "css-to-tw") return cssToTailwind(cssInput);
    return tailwindToCss(twInput);
  }, [mode, cssInput, twInput]);

  const previewGradient = useMemo(() => {
    if (mode === "css-to-tw") return cssInput;
    const r = tailwindToCss(twInput);
    return r.valid ? r.css : "linear-gradient(to right, #333, #666)";
  }, [mode, cssInput, twInput]);

  const swap = () => {
    if (mode === "css-to-tw") {
      setMode("tw-to-css");
      setTwInput(result.tw || twInput);
    } else {
      setMode("css-to-tw");
      setCssInput(result.css || cssInput);
    }
  };

  const randomize = () => {
    const p = PRESETS[Math.floor(Math.random() * PRESETS.length)];
    setCssInput(p.css);
    setMode("css-to-tw");
  };

  const reset = () => {
    setCssInput("linear-gradient(to right, #DFE104, #22d3ee)");
    setTwInput("bg-gradient-to-r from-[#DFE104] to-[#22d3ee]");
    setMode("css-to-tw");
  };

  return (
    <>
      <Navbar />
      <ToolLayout id="gradient-tailwind">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-5 max-h-[80vh] overflow-y-auto">
            <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground block">Controls</span>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={randomize}><Shuffle className="w-3 h-3 mr-1" /> RANDOM</Button>
              <Button variant="outline" size="sm" onClick={reset}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
              <Button variant="outline" size="sm" onClick={swap}><ArrowLeftRight className="w-3 h-3 mr-1" /> SWAP</Button>
            </div>

            <div className="grid grid-cols-2 gap-1">
              <button onClick={() => setMode("css-to-tw")} className={`border-2 px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${mode === "css-to-tw" ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>CSS → TW</button>
              <button onClick={() => setMode("tw-to-css")} className={`border-2 px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${mode === "tw-to-css" ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>TW → CSS</button>
            </div>

            <div>
              <Label>{mode === "css-to-tw" ? "CSS GRADIENT" : "TAILWIND CLASSES"}</Label>
              <textarea
                value={mode === "css-to-tw" ? cssInput : twInput}
                onChange={e => mode === "css-to-tw" ? setCssInput(e.target.value) : setTwInput(e.target.value)}
                className="w-full bg-muted border-2 border-border p-3 text-sm font-mono resize-none min-h-[100px] mt-1 focus:outline-none focus:border-accent text-foreground"
                spellCheck={false}
              />
            </div>

            <div>
              <Label>OUTPUT</Label>
              <div className="relative mt-1">
                <pre className="bg-muted border-2 border-border p-3 text-xs font-mono overflow-x-auto min-h-[60px] whitespace-pre-wrap">{mode === "css-to-tw" ? result.tw : result.css}</pre>
                <Button variant="ghost" size="icon" aria-label="Copy output" className="absolute top-1 right-1" onClick={() => {
                  const val = mode === "css-to-tw" ? result.tw : result.css;
                  if (val) { copyToClipboard(val); toast.success("Copied"); }
                }}><Copy className="w-3 h-3" /></Button>
              </div>
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-2 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => { setCssInput(p.css); setMode("css-to-tw"); }} className="border-2 border-border px-3 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors text-left">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="flex-1" onClick={() => {
                const full = mode === "css-to-tw" ? `background: ${cssInput};` : `background: ${result.css};`;
                copyToClipboard(full); toast.success("CSS copied");
              }}><Copy className="w-3 h-3 mr-1" /> CSS</Button>
              <Button variant="outline" size="sm" className="flex-1" onClick={() => {
                const val = mode === "css-to-tw" ? result.tw : twInput;
                copyToClipboard(`className="${val}"`); toast.success("JSX copied");
              }}><Copy className="w-3 h-3 mr-1" /> JSX</Button>
            </div>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="flex-1 flex items-center justify-center p-8" style={{ background: previewGradient }}>
              <div className="text-center">
                <h2 className="text-5xl md:text-7xl font-bold uppercase tracking-tighter text-white">GRADIENT</h2>
                <p className="text-sm font-bold uppercase tracking-widest text-white/80 mt-2">PREVIEW</p>
              </div>
            </div>
            <div className="border-t-2 border-border p-4">
              <div className="text-xs font-mono text-muted-foreground break-all">
                <span className="text-accent">background: </span>{previewGradient};
              </div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
