import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

type StrokeMode = "stroke" | "outline" | "shadow-stroke";

function sanitizeColor(c: string): string {
  return /^#[0-9a-fA-F]{3,8}$/.test(c) ? c : "#000000";
}

const FONTS = ["Space Grotesk", "Arial", "Georgia", "Courier New", "Impact", "Verdana", "Trebuchet MS", "Comic Sans MS"];

const PRESETS = [
  { name: "NEON GLOW", mode: "stroke" as StrokeMode, strokeWidth: 2, strokeColor: "#00FFFF", fillColor: "transparent", bgColor: "#000000", fontSize: 72, text: "NEON GLOW", font: "Impact" },
  { name: "OUTLINE", mode: "stroke" as StrokeMode, strokeWidth: 1, strokeColor: "#FAFAFA", fillColor: "transparent", bgColor: "#09090B", fontSize: 80, text: "OUTLINE", font: "Space Grotesk" },
  { name: "BOLD FILL", mode: "stroke" as StrokeMode, strokeWidth: 3, strokeColor: "#000000", fillColor: "#DFE104", bgColor: "#09090B", fontSize: 64, text: "BOLD", font: "Impact" },
  { name: "RETRO", mode: "shadow-stroke" as StrokeMode, strokeWidth: 3, strokeColor: "#FF6B35", fillColor: "#FAFAFA", bgColor: "#1A1A2E", fontSize: 60, text: "RETRO", font: "Georgia" },
  { name: "SHADOW OUTLINE", mode: "shadow-stroke" as StrokeMode, strokeWidth: 2, strokeColor: "#EF4444", fillColor: "transparent", bgColor: "#000000", fontSize: 72, text: "SHADOW", font: "Arial" },
  { name: "DOUBLE STROKE", mode: "outline" as StrokeMode, strokeWidth: 4, strokeColor: "#6366F1", fillColor: "#FAFAFA", bgColor: "#09090B", fontSize: 56, text: "DOUBLE", font: "Trebuchet MS" },
  { name: "SUBTLE", mode: "stroke" as StrokeMode, strokeWidth: 1, strokeColor: "#A1A1AA", fillColor: "#27272A", bgColor: "#09090B", fontSize: 48, text: "SUBTLE STROKE", font: "Space Grotesk" },
  { name: "CANDY", mode: "stroke" as StrokeMode, strokeWidth: 2, strokeColor: "#FF69B4", fillColor: "#FACC15", bgColor: "#1E1B4B", fontSize: 64, text: "CANDY", font: "Comic Sans MS" },
  { name: "HOLLOW", mode: "stroke" as StrokeMode, strokeWidth: 2, strokeColor: "#10B981", fillColor: "transparent", bgColor: "#022C22", fontSize: 80, text: "HOLLOW", font: "Impact" },
  { name: "ICE", mode: "shadow-stroke" as StrokeMode, strokeWidth: 1, strokeColor: "#38BDF8", fillColor: "#FFFFFF", bgColor: "#0C4A6E", fontSize: 64, text: "ICE COLD", font: "Arial" },
  { name: "FIRE", mode: "stroke" as StrokeMode, strokeWidth: 3, strokeColor: "#EF4444", fillColor: "#F97316", bgColor: "#0A0A0A", fontSize: 72, text: "FIRE", font: "Impact" },
  { name: "MINIMAL", mode: "stroke" as StrokeMode, strokeWidth: 1, strokeColor: "#3F3F46", fillColor: "#FAFAFA", bgColor: "#09090B", fontSize: 48, text: "MINIMAL", font: "Space Grotesk" },
];

export default function CSSTextStroke() {
  const [mode, setMode] = useState<StrokeMode>("stroke");
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [strokeColor, setStrokeColor] = useState("#FAFAFA");
  const [fillColor, setFillColor] = useState("transparent");
  const [bgColor, setBgColor] = useState("#09090B");
  const [fontSize, setFontSize] = useState(72);
  const [fontWeight, setFontWeight] = useState(700);
  const [text, setText] = useState("TEXT STROKE");
  const [font, setFont] = useState("Space Grotesk");
  const [letterSpacing, setLetterSpacing] = useState(2);

  const cssOutput = useMemo(() => {
    const safeSC = sanitizeColor(strokeColor);
    const lines: string[] = [
      `.text-stroke {`,
      `  font-family: "${font}", sans-serif;`,
      `  font-size: ${fontSize}px;`,
      `  font-weight: ${fontWeight};`,
      `  letter-spacing: ${letterSpacing}px;`,
    ];

    const safeFC = fillColor === "transparent" ? "transparent" : sanitizeColor(fillColor);

    if (mode === "stroke") {
      lines.push(`  -webkit-text-stroke: ${strokeWidth}px ${safeSC};`);
      lines.push(`  color: ${safeFC};`);
      lines.push(`  paint-order: stroke fill;`);
    } else if (mode === "outline") {
      lines.push(`  color: ${safeFC};`);
      lines.push(`  text-shadow:`);
      lines.push(`    -${strokeWidth}px -${strokeWidth}px 0 ${safeSC},`);
      lines.push(`     ${strokeWidth}px -${strokeWidth}px 0 ${safeSC},`);
      lines.push(`    -${strokeWidth}px  ${strokeWidth}px 0 ${safeSC},`);
      lines.push(`     ${strokeWidth}px  ${strokeWidth}px 0 ${safeSC};`);
    } else {
      const w = strokeWidth;
      const shadows: string[] = [];
      for (let x = -w; x <= w; x++) {
        for (let y = -w; y <= w; y++) {
          if (x === 0 && y === 0) continue;
          shadows.push(`${x}px ${y}px 0 ${safeSC}`);
        }
      }
      lines.push(`  color: ${safeFC};`);
      lines.push(`  text-shadow: ${shadows.join(",\n    ")};`);
    }

    lines.push(`}`);
    return lines.join("\n");
  }, [mode, strokeWidth, strokeColor, fillColor, fontSize, fontWeight, font, letterSpacing]);

  const previewStyle: React.CSSProperties = useMemo(() => {
    const safe = sanitizeColor(strokeColor);
    const base: React.CSSProperties = {
      fontFamily: `"${font}", sans-serif`,
      fontSize: `${fontSize}px`,
      fontWeight,
      letterSpacing: `${letterSpacing}px`,
      lineHeight: 1.1,
      textTransform: "uppercase",
    };

    const safeFill = fillColor === "transparent" ? "transparent" : sanitizeColor(fillColor);

    if (mode === "stroke") {
      return { ...base, WebkitTextStroke: `${strokeWidth}px ${safe}`, color: safeFill, paintOrder: "stroke fill" };
    } else if (mode === "outline") {
      return { ...base, color: safeFill, textShadow: `${-strokeWidth}px ${-strokeWidth}px 0 ${safe}, ${strokeWidth}px ${-strokeWidth}px 0 ${safe}, ${-strokeWidth}px ${strokeWidth}px 0 ${safe}, ${strokeWidth}px ${strokeWidth}px 0 ${safe}` };
    } else {
      const w = strokeWidth;
      const shadows: string[] = [];
      for (let x = -w; x <= w; x++) {
        for (let y = -w; y <= w; y++) {
          if (x === 0 && y === 0) continue;
          shadows.push(`${x}px ${y}px 0 ${safe}`);
        }
      }
      return { ...base, color: safeFill, textShadow: shadows.join(", ") };
    }
  }, [mode, strokeWidth, strokeColor, fillColor, fontSize, fontWeight, font, letterSpacing]);

  const applyPreset = (p: typeof PRESETS[0]) => {
    setMode(p.mode);
    setStrokeWidth(p.strokeWidth);
    setStrokeColor(p.strokeColor);
    setFillColor(p.fillColor);
    setBgColor(p.bgColor);
    setFontSize(p.fontSize);
    setText(p.text);
    setFont(p.font);
  };

  return (
    <>
      <Navbar />
      <ToolLayout id="css-text-stroke">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-3 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>STROKE MODE</Label>
              <div className="flex gap-1 mt-1">
                {(["stroke", "outline", "shadow-stroke"] as StrokeMode[]).map((m) => (
                  <button key={m} onClick={() => setMode(m)} aria-pressed={mode === m} className={`flex-1 border-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${mode === m ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{m === "stroke" ? "WEBKIT" : m === "outline" ? "4-SHADOW" : "FULL SHADOW"}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>PREVIEW TEXT</Label>
              <input value={text} onChange={(e) => setText(e.target.value)} className="w-full bg-muted border-2 border-border px-3 py-1.5 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <Label>STROKE</Label>
                <div className="flex gap-1 mt-1">
                  <input type="color" value={strokeColor} onChange={(e) => setStrokeColor(e.target.value)} className="w-8 h-8 border-2 border-border cursor-pointer bg-transparent" />
                  <input value={strokeColor} onChange={(e) => setStrokeColor(e.target.value)} className="flex-1 bg-muted border-2 border-border px-1 py-1 text-[9px] font-mono focus:outline-none focus:border-accent text-foreground min-w-0" />
                </div>
              </div>
              <div>
                <Label>FILL</Label>
                <div className="flex gap-1 mt-1">
                  <input type="color" value={fillColor === "transparent" ? "#000000" : fillColor} onChange={(e) => setFillColor(e.target.value)} className="w-8 h-8 border-2 border-border cursor-pointer bg-transparent" />
                  <input value={fillColor} onChange={(e) => setFillColor(e.target.value)} className="flex-1 bg-muted border-2 border-border px-1 py-1 text-[9px] font-mono focus:outline-none focus:border-accent text-foreground min-w-0" />
                </div>
              </div>
              <div>
                <Label>BG</Label>
                <div className="flex gap-1 mt-1">
                  <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-8 h-8 border-2 border-border cursor-pointer bg-transparent" />
                  <input value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="flex-1 bg-muted border-2 border-border px-1 py-1 text-[9px] font-mono focus:outline-none focus:border-accent text-foreground min-w-0" />
                </div>
              </div>
            </div>

            <div>
              <Label>STROKE WIDTH — {strokeWidth}px</Label>
              <input type="range" min={1} max={10} value={strokeWidth} onChange={(e) => setStrokeWidth(parseInt(e.target.value))} className="w-full mt-1 accent-[hsl(var(--accent))]" />
            </div>

            <div>
              <Label>FONT SIZE — {fontSize}px</Label>
              <input type="range" min={24} max={120} value={fontSize} onChange={(e) => setFontSize(parseInt(e.target.value))} className="w-full mt-1 accent-[hsl(var(--accent))]" />
            </div>

            <div>
              <Label>FONT WEIGHT — {fontWeight}</Label>
              <div className="flex gap-1 mt-1">
                {[400, 500, 600, 700, 800, 900].map((w) => (
                  <button key={w} onClick={() => setFontWeight(w)} aria-pressed={fontWeight === w} className={`flex-1 border-2 py-1 text-[8px] font-bold tracking-widest transition-colors ${fontWeight === w ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{w}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>LETTER SPACING — {letterSpacing}px</Label>
              <input type="range" min={0} max={20} value={letterSpacing} onChange={(e) => setLetterSpacing(parseInt(e.target.value))} className="w-full mt-1 accent-[hsl(var(--accent))]" />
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
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {PRESETS.map((p) => (
                  <button key={p.name} onClick={() => applyPreset(p)} className="border-2 border-border px-1 py-1 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-1">
              <Button onClick={() => { copyToClipboard(cssOutput); toast.success("CSS copied"); }} className="flex-1 gap-1"><Copy className="w-3.5 h-3.5" />COPY CSS</Button>
              <Button variant="outline" onClick={() => { setMode("stroke"); setStrokeWidth(2); setStrokeColor("#FAFAFA"); setFillColor("transparent"); setText("TEXT STROKE"); }}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <Label className="mb-2">PREVIEW</Label>
            <div className="border-2 border-border flex items-center justify-center p-8 mb-4" style={{ backgroundColor: sanitizeColor(bgColor), minHeight: "200px" }}>
              <p style={previewStyle} className="text-center break-words max-w-full">{text || "TEXT STROKE"}</p>
            </div>

            <Label className="mb-1">CSS OUTPUT</Label>
            <div className="flex-1 border-2 border-border overflow-y-auto">
              <pre className="p-3 text-xs font-mono text-foreground whitespace-pre leading-relaxed">{cssOutput}</pre>
            </div>

            <div className="mt-4">
              <Label>BROWSER SUPPORT</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {mode === "stroke" ? (
                  <>
                    <div className="border-2 border-border p-2 text-center">
                      <div className="text-xs font-bold text-green-400">CHROME</div>
                      <div className="text-[8px] text-muted-foreground">FULL</div>
                    </div>
                    <div className="border-2 border-border p-2 text-center">
                      <div className="text-xs font-bold text-green-400">SAFARI</div>
                      <div className="text-[8px] text-muted-foreground">FULL</div>
                    </div>
                    <div className="border-2 border-border p-2 text-center">
                      <div className="text-xs font-bold text-amber-400">FIREFOX</div>
                      <div className="text-[8px] text-muted-foreground">PARTIAL</div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="border-2 border-border p-2 text-center">
                      <div className="text-xs font-bold text-green-400">CHROME</div>
                      <div className="text-[8px] text-muted-foreground">FULL</div>
                    </div>
                    <div className="border-2 border-border p-2 text-center">
                      <div className="text-xs font-bold text-green-400">FIREFOX</div>
                      <div className="text-[8px] text-muted-foreground">FULL</div>
                    </div>
                    <div className="border-2 border-border p-2 text-center">
                      <div className="text-xs font-bold text-green-400">SAFARI</div>
                      <div className="text-[8px] text-muted-foreground">FULL</div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
