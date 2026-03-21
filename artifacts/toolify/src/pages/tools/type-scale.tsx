import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

type OutputFormat = "css" | "scss" | "tailwind" | "clamp";

const SCALE_NAMES = ["xs", "sm", "base", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl"];

const RATIOS: { name: string; value: number }[] = [
  { name: "Minor Second", value: 1.067 },
  { name: "Major Second", value: 1.125 },
  { name: "Minor Third", value: 1.2 },
  { name: "Major Third", value: 1.25 },
  { name: "Perfect Fourth", value: 1.333 },
  { name: "Aug. Fourth", value: 1.414 },
  { name: "Perfect Fifth", value: 1.5 },
  { name: "Golden Ratio", value: 1.618 },
];

const FONT_STACKS: { name: string; value: string }[] = [
  { name: "SYSTEM", value: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif" },
  { name: "SPACE GROTESK", value: "'Space Grotesk', sans-serif" },
  { name: "INTER", value: "'Inter', sans-serif" },
  { name: "GEORGIA", value: "Georgia, 'Times New Roman', serif" },
  { name: "MONO", value: "'JetBrains Mono', 'Fira Code', monospace" },
];

export default function TypeScale() {
  const [baseSize, setBaseSize] = useState(16);
  const [ratio, setRatio] = useState(1.25);
  const [steps, setSteps] = useState(6);
  const [stepsDown, setStepsDown] = useState(2);
  const [unit, setUnit] = useState<"px" | "rem">("rem");
  const [font, setFont] = useState("'Space Grotesk', sans-serif");
  const [outputFormat, setOutputFormat] = useState<OutputFormat>("css");
  const [lineHeight, setLineHeight] = useState(1.5);
  const [minVw, setMinVw] = useState(320);
  const [maxVw, setMaxVw] = useState(1440);

  const sizes = useMemo(() => {
    const result: { name: string; px: number; rem: number; step: number }[] = [];
    for (let i = -stepsDown; i <= steps; i++) {
      const px = baseSize * Math.pow(ratio, i);
      const nameIdx = i + stepsDown;
      result.push({
        name: SCALE_NAMES[nameIdx] || `step-${i}`,
        px: Math.round(px * 100) / 100,
        rem: Math.round((px / 16) * 1000) / 1000,
        step: i,
      });
    }
    return result;
  }, [baseSize, ratio, steps, stepsDown]);

  const output = useMemo(() => {
    switch (outputFormat) {
      case "css":
        return `:root {\n${sizes.map(s => `  --font-size-${s.name}: ${unit === "px" ? s.px + "px" : s.rem + "rem"};`).join("\n")}\n  --line-height: ${lineHeight};\n  --font-family: ${font};\n}`;
      case "scss":
        return sizes.map(s => `$font-size-${s.name}: ${unit === "px" ? s.px + "px" : s.rem + "rem"};`).join("\n") + `\n$line-height: ${lineHeight};\n$font-family: ${font};`;
      case "tailwind":
        return `/** @type {import('tailwindcss').Config} */\nmodule.exports = {\n  theme: {\n    fontSize: {\n${sizes.map(s => `      '${s.name}': ['${s.rem}rem', { lineHeight: '${lineHeight}' }],`).join("\n")}\n    },\n  },\n};`;
      case "clamp":
        return sizes.map(s => {
          const minPx = s.px * 0.75;
          const maxPx = s.px;
          const vwSlope = ((maxPx - minPx) / (maxVw - minVw)) * 100;
          const intercept = minPx - (vwSlope / 100) * minVw;
          return `--font-size-${s.name}: clamp(${(minPx / 16).toFixed(3)}rem, ${(intercept / 16).toFixed(3)}rem + ${vwSlope.toFixed(3)}vw, ${(maxPx / 16).toFixed(3)}rem);`;
        }).join("\n");
    }
  }, [sizes, unit, outputFormat, font, lineHeight, minVw, maxVw]);

  return (
    <>
      <Navbar />
      <ToolLayout id="type-scale">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Controls</span>
              <Button variant="outline" size="sm" onClick={() => { setBaseSize(16); setRatio(1.25); setSteps(6); setStepsDown(2); }}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <div>
              <Label>BASE SIZE — {baseSize}px</Label>
              <input type="range" min="10" max="24" value={baseSize} onChange={e => setBaseSize(+e.target.value)} className="w-full accent-accent mt-1" />
            </div>

            <div>
              <Label>SCALE RATIO — {ratio}</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {RATIOS.map(r => (
                  <button key={r.name} onClick={() => setRatio(r.value)} className={`border-2 px-2 py-1 text-[8px] font-bold uppercase tracking-widest transition-colors ${ratio === r.value ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{r.value} — {r.name}</button>
                ))}
              </div>
              <input type="range" min="1.01" max="2" step="0.001" value={ratio} onChange={e => setRatio(+e.target.value)} className="w-full accent-accent mt-2" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>STEPS UP — {steps}</Label>
                <input type="range" min="1" max="8" value={steps} onChange={e => setSteps(+e.target.value)} className="w-full accent-accent mt-1" />
              </div>
              <div>
                <Label>STEPS DOWN — {stepsDown}</Label>
                <input type="range" min="0" max="4" value={stepsDown} onChange={e => setStepsDown(+e.target.value)} className="w-full accent-accent mt-1" />
              </div>
            </div>

            <div>
              <Label>LINE HEIGHT — {lineHeight}</Label>
              <input type="range" min="1" max="2" step="0.05" value={lineHeight} onChange={e => setLineHeight(+e.target.value)} className="w-full accent-accent mt-1" />
            </div>

            <div className="flex gap-1">
              {(["px", "rem"] as const).map(u => (
                <button key={u} onClick={() => setUnit(u)} className={`border-2 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest transition-colors flex-1 ${unit === u ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{u}</button>
              ))}
            </div>

            <div>
              <Label>FONT FAMILY</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {FONT_STACKS.map(f => (
                  <button key={f.name} onClick={() => setFont(f.value)} className={`border-2 px-2 py-1 text-[9px] font-bold uppercase tracking-widest transition-colors ${font === f.value ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{f.name}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>OUTPUT FORMAT</Label>
              <div className="grid grid-cols-4 gap-1 mt-1">
                {(["css", "scss", "tailwind", "clamp"] as OutputFormat[]).map(f => (
                  <button key={f} onClick={() => setOutputFormat(f)} className={`border-2 px-2 py-1 text-[9px] font-bold uppercase tracking-widest transition-colors ${outputFormat === f ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{f}</button>
                ))}
              </div>
            </div>

            <Button variant="outline" className="w-full" onClick={() => { copyToClipboard(output); toast.success("Code copied"); }}><Copy className="w-3 h-3 mr-2" /> COPY CODE</Button>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">TYPE SCALE PREVIEW</span>
            </div>
            <div className="flex-1 p-6 space-y-0 overflow-auto">
              {sizes.map(s => (
                <div key={s.name} className="flex items-baseline gap-3 border-b border-border py-3 group">
                  <div className="w-20 shrink-0 text-right">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{s.name}</span>
                    <br />
                    <span className="text-[9px] font-mono text-muted-foreground/50">{unit === "px" ? s.px + "px" : s.rem + "rem"}</span>
                  </div>
                  <div className="flex-1 overflow-hidden" style={{ fontFamily: font, fontSize: `${s.px}px`, lineHeight: String(lineHeight) }}>
                    <span className={`font-bold uppercase tracking-tighter ${s.step === 0 ? "text-accent" : "text-foreground"} group-hover:text-accent transition-colors`}>
                      {s.step === 0 ? "Base Size" : s.name.toUpperCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t-2 border-border p-4">
              <pre className="bg-muted border-2 border-border p-3 text-xs font-mono overflow-auto max-h-[200px] whitespace-pre-wrap text-foreground/80">{output}</pre>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
