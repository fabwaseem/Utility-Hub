import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

type CounterStyle = "decimal" | "lower-alpha" | "upper-alpha" | "lower-roman" | "upper-roman" | "disc" | "circle" | "square" | "custom";
type ListType = "ol" | "ul" | "custom-counter";

interface CounterConfig {
  name: string;
  style: CounterStyle;
  customSymbols: string;
  prefix: string;
  suffix: string;
  separator: string;
  startValue: number;
  increment: number;
  nested: boolean;
  listType: ListType;
  fontSize: number;
  markerColor: string;
  itemCount: number;
}

const DEFAULT: CounterConfig = {
  name: "section", style: "decimal", customSymbols: "★ ✦ ✧ ◆ ◇",
  prefix: "", suffix: ". ", separator: ".",
  startValue: 1, increment: 1, nested: false,
  listType: "custom-counter", fontSize: 16, markerColor: "#DFE104",
  itemCount: 5,
};

const STYLE_OPTIONS: { value: CounterStyle; label: string; preview: string }[] = [
  { value: "decimal", label: "Decimal", preview: "1, 2, 3" },
  { value: "lower-alpha", label: "Lower Alpha", preview: "a, b, c" },
  { value: "upper-alpha", label: "Upper Alpha", preview: "A, B, C" },
  { value: "lower-roman", label: "Lower Roman", preview: "i, ii, iii" },
  { value: "upper-roman", label: "Upper Roman", preview: "I, II, III" },
  { value: "disc", label: "Disc", preview: "•, •, •" },
  { value: "circle", label: "Circle", preview: "○, ○, ○" },
  { value: "square", label: "Square", preview: "▪, ▪, ▪" },
  { value: "custom", label: "Custom Symbols", preview: "★, ✦, ✧" },
];

const PRESETS = [
  { name: "NUMBERED", config: { ...DEFAULT, style: "decimal" as CounterStyle, suffix: ". " } },
  { name: "ROMAN", config: { ...DEFAULT, style: "upper-roman" as CounterStyle, suffix: ". " } },
  { name: "ALPHA", config: { ...DEFAULT, style: "lower-alpha" as CounterStyle, suffix: ") " } },
  { name: "NESTED", config: { ...DEFAULT, style: "decimal" as CounterStyle, nested: true, separator: "." } },
  { name: "BRACKET", config: { ...DEFAULT, style: "decimal" as CounterStyle, prefix: "[", suffix: "] " } },
  { name: "STARS", config: { ...DEFAULT, style: "custom" as CounterStyle, customSymbols: "★ ✦ ✧ ◆ ◇" } },
  { name: "ARROWS", config: { ...DEFAULT, style: "custom" as CounterStyle, customSymbols: "→ ⇒ ➜ ► ▶" } },
  { name: "CHECKS", config: { ...DEFAULT, style: "custom" as CounterStyle, customSymbols: "✓ ✔ ☑ ✅" } },
  { name: "STEP", config: { ...DEFAULT, style: "decimal" as CounterStyle, prefix: "STEP ", suffix: ": " } },
  { name: "CHAPTER", config: { ...DEFAULT, style: "upper-roman" as CounterStyle, prefix: "Chapter ", suffix: " — " } },
  { name: "PARENS", config: { ...DEFAULT, style: "decimal" as CounterStyle, prefix: "(", suffix: ") " } },
  { name: "DOT", config: { ...DEFAULT, style: "decimal" as CounterStyle, suffix: "." } },
];

function getMarker(config: CounterConfig, index: number): string {
  const num = config.startValue + index * config.increment;
  let marker = "";
  switch (config.style) {
    case "decimal": marker = String(num); break;
    case "lower-alpha": marker = String.fromCharCode(96 + ((num - 1) % 26) + 1); break;
    case "upper-alpha": marker = String.fromCharCode(64 + ((num - 1) % 26) + 1); break;
    case "lower-roman": {
      const vals = [[1000, "m"], [900, "cm"], [500, "d"], [400, "cd"], [100, "c"], [90, "xc"], [50, "l"], [40, "xl"], [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"]] as [number, string][];
      let n = num; marker = "";
      for (const [v, s] of vals) { while (n >= v) { marker += s; n -= v; } }
      break;
    }
    case "upper-roman": {
      const vals = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]] as [number, string][];
      let n = num; marker = "";
      for (const [v, s] of vals) { while (n >= v) { marker += s; n -= v; } }
      break;
    }
    case "disc": marker = "•"; break;
    case "circle": marker = "○"; break;
    case "square": marker = "▪"; break;
    case "custom": {
      const symbols = config.customSymbols.split(/\s+/).filter(Boolean);
      marker = symbols[index % symbols.length] || "•";
      break;
    }
  }
  return config.prefix + marker + config.suffix;
}

export default function CSSCounterTool() {
  const [config, setConfig] = useState<CounterConfig>(DEFAULT);
  const update = (patch: Partial<CounterConfig>) => setConfig(c => ({ ...c, ...patch }));

  const items = useMemo(() => {
    return Array.from({ length: config.itemCount }, (_, i) => ({
      marker: getMarker(config, i),
      text: `List item number ${i + 1}`,
    }));
  }, [config]);

  const cssCode = useMemo(() => {
    if (config.listType === "custom-counter") {
      return `ol {\n  counter-reset: ${config.name} ${config.startValue - config.increment};\n  list-style: none;\n  padding-left: 0;\n}\n\nol li {\n  counter-increment: ${config.name} ${config.increment};\n}\n\nol li::before {\n  content: "${config.prefix}" counter(${config.name}${config.style !== "decimal" ? `, ${config.style}` : ""}) "${config.suffix}";\n  color: ${config.markerColor};\n  font-weight: bold;\n  font-size: ${config.fontSize}px;\n}`;
    }
    if (config.listType === "ol") {
      return `ol {\n  list-style-type: ${config.style};\n  font-size: ${config.fontSize}px;\n}\n\nol li::marker {\n  color: ${config.markerColor};\n  font-weight: bold;\n}`;
    }
    return `ul {\n  list-style-type: ${config.style === "custom" ? `"${config.customSymbols.split(/\s+/)[0] || "•"}"` : config.style};\n  font-size: ${config.fontSize}px;\n}\n\nul li::marker {\n  color: ${config.markerColor};\n}`;
  }, [config]);

  return (
    <>
      <Navbar />
      <ToolLayout id="css-counter">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Controls</span>
              <Button variant="outline" size="sm" onClick={() => setConfig(DEFAULT)}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <div>
              <Label>LIST TYPE</Label>
              <div className="flex gap-1 mt-1">
                {([{ v: "ol" as ListType, l: "ORDERED" }, { v: "ul" as ListType, l: "UNORDERED" }, { v: "custom-counter" as ListType, l: "CSS COUNTER" }]).map(t => (
                  <button key={t.v} onClick={() => update({ listType: t.v })} className={`flex-1 border-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${config.listType === t.v ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{t.l}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>COUNTER STYLE</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {STYLE_OPTIONS.map(s => (
                  <button key={s.value} onClick={() => update({ style: s.value })} className={`border-2 px-1 py-1 text-left transition-colors ${config.style === s.value ? "border-accent bg-accent/10" : "border-border hover:border-accent/50"}`}>
                    <span className="text-[8px] font-bold uppercase block">{s.label}</span>
                    <span className="text-[7px] text-muted-foreground">{s.preview}</span>
                  </button>
                ))}
              </div>
            </div>

            {config.style === "custom" && (
              <div>
                <Label>CUSTOM SYMBOLS (space-separated)</Label>
                <Input value={config.customSymbols} onChange={e => update({ customSymbols: e.target.value })} className="mt-1 font-mono" spellCheck={false} />
              </div>
            )}

            {config.listType === "custom-counter" && (
              <>
                <div>
                  <Label>COUNTER NAME</Label>
                  <Input value={config.name} onChange={e => update({ name: e.target.value })} className="mt-1 font-mono" spellCheck={false} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label>PREFIX</Label>
                    <Input value={config.prefix} onChange={e => update({ prefix: e.target.value })} className="mt-1 font-mono text-xs" spellCheck={false} />
                  </div>
                  <div>
                    <Label>SUFFIX</Label>
                    <Input value={config.suffix} onChange={e => update({ suffix: e.target.value })} className="mt-1 font-mono text-xs" spellCheck={false} />
                  </div>
                </div>
              </>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>START — {config.startValue}</Label>
                <input type="range" min="0" max="100" value={config.startValue} onChange={e => update({ startValue: +e.target.value })} className="w-full accent-accent mt-1" />
              </div>
              <div>
                <Label>INCREMENT — {config.increment}</Label>
                <input type="range" min="1" max="10" value={config.increment} onChange={e => update({ increment: +e.target.value })} className="w-full accent-accent mt-1" />
              </div>
            </div>

            <div>
              <Label>ITEMS — {config.itemCount}</Label>
              <input type="range" min="1" max="15" value={config.itemCount} onChange={e => update({ itemCount: +e.target.value })} className="w-full accent-accent mt-1" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>FONT SIZE — {config.fontSize}px</Label>
                <input type="range" min="12" max="32" value={config.fontSize} onChange={e => update({ fontSize: +e.target.value })} className="w-full accent-accent mt-1" />
              </div>
              <div>
                <Label>MARKER COLOR</Label>
                <div className="flex gap-1 mt-1">
                  <input type="color" value={config.markerColor} onChange={e => update({ markerColor: e.target.value })} className="w-8 h-8 border border-border cursor-pointer bg-transparent" />
                  <span className="text-xs font-mono text-muted-foreground self-center">{config.markerColor}</span>
                </div>
              </div>
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-4 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => setConfig(p.config)} className="border-2 border-border px-1 py-1.5 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <Button variant="outline" className="w-full" onClick={() => { copyToClipboard(cssCode); toast.success("CSS copied"); }}><Copy className="w-3 h-3 mr-2" /> COPY CSS</Button>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">PREVIEW</span>
            </div>
            <div className="flex-1 p-8">
              <div className="space-y-3" style={{ fontSize: `${config.fontSize}px` }}>
                {items.map((item, i) => (
                  <div key={`${config.style}-${config.startValue}-${config.increment}-${i}`} className="flex items-baseline gap-2">
                    <span className="font-bold shrink-0" style={{ color: config.markerColor }}>{item.marker}</span>
                    <span className="text-foreground/80">{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="border-t-2 border-border p-4">
              <pre className="bg-muted border-2 border-border p-3 text-xs font-mono overflow-auto max-h-[180px] whitespace-pre-wrap">{cssCode}</pre>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
