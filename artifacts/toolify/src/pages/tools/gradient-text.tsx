import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

function sanitizeColor(c: string): string {
  return /^#[0-9a-fA-F]{3,8}$/.test(c) ? c : "#000000";
}

type Direction = "to right" | "to left" | "to bottom" | "to top" | "to bottom right" | "to top right" | "45deg" | "135deg" | "180deg" | "270deg";

const DIRECTIONS: { label: string; value: Direction }[] = [
  { label: "→", value: "to right" }, { label: "←", value: "to left" },
  { label: "↓", value: "to bottom" }, { label: "↑", value: "to top" },
  { label: "↘", value: "to bottom right" }, { label: "↗", value: "to top right" },
  { label: "45°", value: "45deg" }, { label: "135°", value: "135deg" },
];

interface GradientStop {
  color: string;
  position: number;
}

const FONTS = ["Space Grotesk", "Inter", "Arial", "Georgia", "Impact", "Courier New", "Verdana", "Trebuchet MS"];

const PRESETS = [
  { name: "SUNSET", stops: [{ color: "#FF6B35", position: 0 }, { color: "#F7931E", position: 50 }, { color: "#FFCD3C", position: 100 }], direction: "to right" as Direction },
  { name: "OCEAN", stops: [{ color: "#00D2FF", position: 0 }, { color: "#3A7BD5", position: 100 }], direction: "to right" as Direction },
  { name: "NEON", stops: [{ color: "#FF00FF", position: 0 }, { color: "#00FFFF", position: 100 }], direction: "to right" as Direction },
  { name: "FIRE", stops: [{ color: "#FF0000", position: 0 }, { color: "#FF6600", position: 50 }, { color: "#FFFF00", position: 100 }], direction: "to bottom right" as Direction },
  { name: "AURORA", stops: [{ color: "#00F260", position: 0 }, { color: "#0575E6", position: 100 }], direction: "135deg" as Direction },
  { name: "ROYAL", stops: [{ color: "#6A0572", position: 0 }, { color: "#AB83A1", position: 50 }, { color: "#FFD700", position: 100 }], direction: "to right" as Direction },
  { name: "ICE", stops: [{ color: "#E0EAFC", position: 0 }, { color: "#CFDEF3", position: 100 }], direction: "to right" as Direction },
  { name: "CANDY", stops: [{ color: "#FC466B", position: 0 }, { color: "#3F5EFB", position: 100 }], direction: "45deg" as Direction },
  { name: "MINT", stops: [{ color: "#00B09B", position: 0 }, { color: "#96C93D", position: 100 }], direction: "to right" as Direction },
  { name: "PURPLE HAZE", stops: [{ color: "#7303C0", position: 0 }, { color: "#EC38BC", position: 50 }, { color: "#FDEFF9", position: 100 }], direction: "to right" as Direction },
  { name: "ACID", stops: [{ color: "#DFE104", position: 0 }, { color: "#00FF00", position: 100 }], direction: "to right" as Direction },
  { name: "CHROME", stops: [{ color: "#C0C0C0", position: 0 }, { color: "#FFFFFF", position: 30 }, { color: "#808080", position: 60 }, { color: "#FFFFFF", position: 100 }], direction: "to right" as Direction },
];

export default function GradientText() {
  const [stops, setStops] = useState<GradientStop[]>(PRESETS[0].stops);
  const [direction, setDirection] = useState<Direction>("to right");
  const [text, setText] = useState("GRADIENT TEXT");
  const [fontSize, setFontSize] = useState(72);
  const [fontWeight, setFontWeight] = useState(700);
  const [font, setFont] = useState("Space Grotesk");
  const [letterSpacing, setLetterSpacing] = useState(2);
  const [animated, setAnimated] = useState(false);
  const [animDuration, setAnimDuration] = useState(3);
  const [bgColor, setBgColor] = useState("#09090B");

  const gradient = useMemo(() => {
    return `linear-gradient(${direction}, ${stops.map((s) => `${sanitizeColor(s.color)} ${s.position}%`).join(", ")})`;
  }, [stops, direction]);

  const cssOutput = useMemo(() => {
    const lines: string[] = [
      `.gradient-text {`,
      `  font-family: "${font}", sans-serif;`,
      `  font-size: ${fontSize}px;`,
      `  font-weight: ${fontWeight};`,
      `  letter-spacing: ${letterSpacing}px;`,
      `  background: ${gradient};`,
      `  -webkit-background-clip: text;`,
      `  -webkit-text-fill-color: transparent;`,
      `  background-clip: text;`,
    ];
    if (animated) {
      lines.push(`  background-size: 200% 200%;`);
      lines.push(`  animation: gradient-shift ${animDuration}s ease infinite;`);
    }
    lines.push(`}`);
    if (animated) {
      lines.push(``);
      lines.push(`@keyframes gradient-shift {`);
      lines.push(`  0% { background-position: 0% 50%; }`);
      lines.push(`  50% { background-position: 100% 50%; }`);
      lines.push(`  100% { background-position: 0% 50%; }`);
      lines.push(`}`);
    }
    return lines.join("\n");
  }, [gradient, fontSize, fontWeight, font, letterSpacing, animated, animDuration]);

  const previewStyle: React.CSSProperties = useMemo(() => ({
    fontFamily: `"${font}", sans-serif`,
    fontSize: `${fontSize}px`,
    fontWeight,
    letterSpacing: `${letterSpacing}px`,
    background: gradient,
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    backgroundClip: "text",
    lineHeight: 1.1,
    textTransform: "uppercase" as const,
    ...(animated ? { backgroundSize: "200% 200%", animation: `gradient-shift ${animDuration}s ease infinite` } : {}),
  }), [gradient, fontSize, fontWeight, font, letterSpacing, animated, animDuration]);

  const addStop = () => setStops([...stops, { color: "#808080", position: 50 }]);
  const removeStop = (idx: number) => { if (stops.length > 2) setStops(stops.filter((_, i) => i !== idx)); };

  const applyPreset = (p: typeof PRESETS[0]) => {
    setStops([...p.stops]);
    setDirection(p.direction);
  };

  return (
    <>
      <Navbar />
      {animated && (
        <style>{`@keyframes gradient-shift { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }`}</style>
      )}
      <ToolLayout id="gradient-text">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-3 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>PREVIEW TEXT</Label>
              <input value={text} onChange={(e) => setText(e.target.value)} className="w-full bg-muted border-2 border-border px-3 py-1.5 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" />
            </div>

            <div>
              <Label>DIRECTION</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {DIRECTIONS.map((d) => (
                  <button key={d.value} onClick={() => setDirection(d.value)} aria-pressed={direction === d.value} className={`border-2 px-2 py-1.5 text-[9px] font-bold transition-colors ${direction === d.value ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{d.label}</button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Label>COLOR STOPS — {stops.length}</Label>
                <button onClick={addStop} className="text-[9px] font-bold text-accent hover:underline">+ ADD</button>
              </div>
              <div className="space-y-2 mt-1">
                {stops.map((s, i) => (
                  <div key={i} className="flex items-center gap-1">
                    <input type="color" value={s.color} onChange={(e) => { const next = [...stops]; next[i] = { ...next[i], color: e.target.value }; setStops(next); }} className="w-7 h-7 border-2 border-border cursor-pointer bg-transparent" />
                    <input value={s.color} onChange={(e) => { const next = [...stops]; next[i] = { ...next[i], color: e.target.value }; setStops(next); }} className="w-20 bg-muted border-2 border-border px-1 py-0.5 text-[9px] font-mono focus:outline-none focus:border-accent text-foreground" />
                    <input type="range" min={0} max={100} value={s.position} onChange={(e) => { const next = [...stops]; next[i] = { ...next[i], position: parseInt(e.target.value) }; setStops(next); }} className="flex-1 accent-[hsl(var(--accent))]" />
                    <span className="text-[8px] font-mono text-muted-foreground w-8">{s.position}%</span>
                    {stops.length > 2 && <button onClick={() => removeStop(i)} aria-label="Remove stop" className="text-muted-foreground hover:text-red-400 text-xs">×</button>}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label>FONT SIZE — {fontSize}px</Label>
              <input type="range" min={24} max={120} value={fontSize} onChange={(e) => setFontSize(parseInt(e.target.value))} className="w-full mt-1 accent-[hsl(var(--accent))]" />
            </div>

            <div>
              <Label>FONT WEIGHT</Label>
              <div className="flex gap-1 mt-1">
                {[400, 500, 600, 700, 800, 900].map((w) => (
                  <button key={w} onClick={() => setFontWeight(w)} aria-pressed={fontWeight === w} className={`flex-1 border-2 py-1 text-[8px] font-bold tracking-widest transition-colors ${fontWeight === w ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{w}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>FONT FAMILY</Label>
              <div className="grid grid-cols-2 gap-1 mt-1">
                {FONTS.map((f) => (
                  <button key={f} onClick={() => setFont(f)} aria-pressed={font === f} className={`border-2 px-1 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${font === f ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{f}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>LETTER SPACING — {letterSpacing}px</Label>
              <input type="range" min={0} max={20} value={letterSpacing} onChange={(e) => setLetterSpacing(parseInt(e.target.value))} className="w-full mt-1 accent-[hsl(var(--accent))]" />
            </div>

            <div>
              <Label>ANIMATION</Label>
              <div className="flex gap-1 mt-1 items-center">
                <button onClick={() => setAnimated(!animated)} aria-pressed={animated} className={`border-2 px-3 py-1 text-[8px] font-bold uppercase tracking-widest transition-colors ${animated ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{animated ? "ON" : "OFF"}</button>
                {animated && (
                  <>
                    <span className="text-[8px] text-muted-foreground ml-1">{animDuration}s</span>
                    <input type="range" min={1} max={10} value={animDuration} onChange={(e) => setAnimDuration(parseInt(e.target.value))} className="flex-1 accent-[hsl(var(--accent))]" />
                  </>
                )}
              </div>
            </div>

            <div>
              <Label>BACKGROUND</Label>
              <div className="flex gap-1 mt-1 items-center">
                <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-7 h-7 border-2 border-border cursor-pointer bg-transparent" />
                <input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="flex-1 bg-muted border-2 border-border px-2 py-1 text-xs font-mono focus:outline-none focus:border-accent text-foreground" />
              </div>
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {PRESETS.map((p) => (
                  <button key={p.name} onClick={() => applyPreset(p)} className="border-2 border-border px-1 py-1 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-1">
              <Button onClick={() => { copyToClipboard(cssOutput); toast.success("CSS copied"); }} className="flex-1 gap-1"><Copy className="w-3.5 h-3.5" />COPY CSS</Button>
              <Button variant="outline" onClick={() => { setStops(PRESETS[0].stops); setDirection("to right"); setText("GRADIENT TEXT"); }}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <Label className="mb-2">PREVIEW</Label>
            <div className="border-2 border-border flex items-center justify-center p-8 mb-4" style={{ backgroundColor: sanitizeColor(bgColor), minHeight: "200px" }}>
              <p style={previewStyle} className="text-center break-words max-w-full">{text || "GRADIENT TEXT"}</p>
            </div>

            <div className="border-2 border-border h-8 mb-4" style={{ background: gradient }} />

            <Label className="mb-1">CSS OUTPUT</Label>
            <div className="flex-1 border-2 border-border overflow-y-auto">
              <pre className="p-3 text-xs font-mono text-foreground whitespace-pre leading-relaxed">{cssOutput}</pre>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
