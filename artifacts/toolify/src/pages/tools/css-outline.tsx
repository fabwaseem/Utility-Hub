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

type OutlineStyle = "solid" | "dashed" | "dotted" | "double" | "groove" | "ridge" | "inset" | "outset" | "none";

const OUTLINE_STYLES: OutlineStyle[] = ["solid", "dashed", "dotted", "double", "groove", "ridge", "inset", "outset", "none"];

type Shape = "rectangle" | "circle" | "rounded" | "card" | "button" | "input";

const SHAPES: { name: string; value: Shape }[] = [
  { name: "RECTANGLE", value: "rectangle" },
  { name: "CIRCLE", value: "circle" },
  { name: "ROUNDED", value: "rounded" },
  { name: "CARD", value: "card" },
  { name: "BUTTON", value: "button" },
  { name: "INPUT", value: "input" },
];

const PRESETS = [
  { name: "FOCUS RING", width: 3, style: "solid" as OutlineStyle, color: "#3B82F6", offset: 2, bgColor: "#FFFFFF", elColor: "#09090B", shape: "button" as Shape },
  { name: "ACCESSIBILITY", width: 3, style: "dashed" as OutlineStyle, color: "#EF4444", offset: 3, bgColor: "#FFFFFF", elColor: "#1F2937", shape: "input" as Shape },
  { name: "DOUBLE RING", width: 3, style: "double" as OutlineStyle, color: "#6366F1", offset: 2, bgColor: "#09090B", elColor: "#27272A", shape: "card" as Shape },
  { name: "DOTTED", width: 2, style: "dotted" as OutlineStyle, color: "#10B981", offset: 4, bgColor: "#09090B", elColor: "#27272A", shape: "rectangle" as Shape },
  { name: "NEON GLOW", width: 2, style: "solid" as OutlineStyle, color: "#DFE104", offset: 3, bgColor: "#09090B", elColor: "#27272A", shape: "rounded" as Shape },
  { name: "SUBTLE", width: 1, style: "solid" as OutlineStyle, color: "#A1A1AA", offset: 2, bgColor: "#FFFFFF", elColor: "#F4F4F5", shape: "card" as Shape },
  { name: "GROOVE", width: 3, style: "groove" as OutlineStyle, color: "#8B5CF6", offset: 0, bgColor: "#1E1B4B", elColor: "#312E81", shape: "rectangle" as Shape },
  { name: "RIDGE", width: 3, style: "ridge" as OutlineStyle, color: "#F59E0B", offset: 0, bgColor: "#1C1917", elColor: "#292524", shape: "rounded" as Shape },
  { name: "INSET", width: 4, style: "inset" as OutlineStyle, color: "#64748B", offset: 0, bgColor: "#0F172A", elColor: "#1E293B", shape: "card" as Shape },
  { name: "THICK", width: 6, style: "solid" as OutlineStyle, color: "#EC4899", offset: 4, bgColor: "#09090B", elColor: "#27272A", shape: "circle" as Shape },
  { name: "NEGATIVE OFF", width: 2, style: "solid" as OutlineStyle, color: "#F97316", offset: -2, bgColor: "#09090B", elColor: "#3F3F46", shape: "rectangle" as Shape },
  { name: "WIDE OFFSET", width: 2, style: "dashed" as OutlineStyle, color: "#14B8A6", offset: 8, bgColor: "#09090B", elColor: "#27272A", shape: "rounded" as Shape },
];

export default function CSSOutline() {
  const [width, setWidth] = useState(3);
  const [style, setStyle] = useState<OutlineStyle>("solid");
  const [color, setColor] = useState("#3B82F6");
  const [offset, setOffset] = useState(2);
  const [bgColor, setBgColor] = useState("#09090B");
  const [elColor, setElColor] = useState("#27272A");
  const [shape, setShape] = useState<Shape>("rectangle");

  const cssOutput = useMemo(() => {
    const safeColor = sanitizeColor(color);
    return `.element {\n  outline: ${width}px ${style} ${safeColor};\n  outline-offset: ${offset}px;\n}`;
  }, [width, style, color, offset]);

  const focusCss = useMemo(() => {
    const safeColor = sanitizeColor(color);
    return `.element:focus-visible {\n  outline: ${width}px ${style} ${safeColor};\n  outline-offset: ${offset}px;\n}`;
  }, [width, style, color, offset]);

  const shapeClasses = useMemo(() => {
    switch (shape) {
      case "circle": return "w-32 h-32 rounded-full";
      case "rounded": return "w-48 h-32 rounded-2xl";
      case "card": return "w-56 h-40 rounded-lg";
      case "button": return "px-8 py-3 rounded-md";
      case "input": return "w-56 h-10 rounded-md";
      default: return "w-48 h-32";
    }
  }, [shape]);

  const applyPreset = (p: typeof PRESETS[0]) => {
    setWidth(p.width);
    setStyle(p.style);
    setColor(p.color);
    setOffset(p.offset);
    setBgColor(p.bgColor);
    setElColor(p.elColor);
    setShape(p.shape);
  };

  return (
    <>
      <Navbar />
      <ToolLayout id="css-outline">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-3 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>OUTLINE STYLE</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {OUTLINE_STYLES.map((s) => (
                  <button key={s} onClick={() => setStyle(s)} aria-pressed={style === s} className={`border-2 py-1.5 text-[7px] font-bold uppercase tracking-widest transition-colors ${style === s ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{s}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>OUTLINE WIDTH — {width}px</Label>
              <input type="range" min={1} max={10} value={width} onChange={(e) => setWidth(parseInt(e.target.value))} className="w-full mt-1 accent-[hsl(var(--accent))]" />
            </div>

            <div>
              <Label>OUTLINE OFFSET — {offset}px</Label>
              <input type="range" min={-10} max={20} value={offset} onChange={(e) => setOffset(parseInt(e.target.value))} className="w-full mt-1 accent-[hsl(var(--accent))]" />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <Label>OUTLINE</Label>
                <div className="flex gap-1 mt-1">
                  <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-8 h-8 border-2 border-border cursor-pointer bg-transparent" />
                  <input value={color} onChange={(e) => setColor(e.target.value)} className="flex-1 bg-muted border-2 border-border px-1 py-1 text-[9px] font-mono focus:outline-none focus:border-accent text-foreground min-w-0" />
                </div>
              </div>
              <div>
                <Label>ELEMENT</Label>
                <div className="flex gap-1 mt-1">
                  <input type="color" value={elColor} onChange={(e) => setElColor(e.target.value)} className="w-8 h-8 border-2 border-border cursor-pointer bg-transparent" />
                  <input value={elColor} onChange={(e) => setElColor(e.target.value)} className="flex-1 bg-muted border-2 border-border px-1 py-1 text-[9px] font-mono focus:outline-none focus:border-accent text-foreground min-w-0" />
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
              <Label>PREVIEW SHAPE</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {SHAPES.map((s) => (
                  <button key={s.value} onClick={() => setShape(s.value)} aria-pressed={shape === s.value} className={`border-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${shape === s.value ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{s.name}</button>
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
              <Button variant="outline" onClick={() => { setWidth(3); setStyle("solid"); setColor("#3B82F6"); setOffset(2); }}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <Label className="mb-2">PREVIEW</Label>
            <div className="border-2 border-border flex items-center justify-center p-12 mb-4" style={{ backgroundColor: sanitizeColor(bgColor) }}>
              <div className={`${shapeClasses} flex items-center justify-center`} style={{ backgroundColor: sanitizeColor(elColor), outline: `${width}px ${style} ${sanitizeColor(color)}`, outlineOffset: `${offset}px` }}>
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground pointer-events-none">ELEMENT</span>
              </div>
            </div>

            <Label className="mb-1">OUTLINE CSS</Label>
            <div className="border-2 border-border overflow-y-auto mb-4">
              <pre className="p-3 text-xs font-mono text-foreground whitespace-pre leading-relaxed">{cssOutput}</pre>
            </div>

            <Label className="mb-1">FOCUS-VISIBLE VARIANT</Label>
            <div className="border-2 border-border overflow-y-auto mb-4">
              <pre className="p-3 text-xs font-mono text-foreground whitespace-pre leading-relaxed">{focusCss}</pre>
            </div>

            <Label className="mb-1">OUTLINE VS BORDER</Label>
            <div className="border-2 border-border p-3">
              <div className="space-y-1 text-[9px] text-muted-foreground">
                <div className="flex"><span className="text-accent font-bold w-16">OUTLINE</span> Does not affect layout (no box model impact)</div>
                <div className="flex"><span className="text-accent font-bold w-16">BORDER</span> Part of the box model, affects element size</div>
                <div className="flex"><span className="text-accent font-bold w-16">OUTLINE</span> Can be offset from the element edge</div>
                <div className="flex"><span className="text-accent font-bold w-16">BORDER</span> Always at the element edge</div>
                <div className="flex"><span className="text-accent font-bold w-16">OUTLINE</span> Cannot have individual side control</div>
                <div className="flex"><span className="text-accent font-bold w-16">BORDER</span> Can control each side independently</div>
              </div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
