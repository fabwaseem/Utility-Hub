import { useState, useMemo, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, Shuffle, RotateCcw, CheckCircle, XCircle, Lightbulb } from "lucide-react";

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map(c => c + c).join("") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  return "#" + [r, g, b].map(c => c.toString(16).padStart(2, "0")).join("");
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const [rs, gs, bs] = [r, g, b].map(c => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function contrastRatio(c1: [number, number, number], c2: [number, number, number]): number {
  const l1 = relativeLuminance(c1);
  const l2 = relativeLuminance(c2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function suggestBetterColor(fg: string, bg: string, targetRatio: number): string {
  const bgRgb = hexToRgb(bg);
  let fgRgb = hexToRgb(fg);
  const bgLum = relativeLuminance(bgRgb);
  const fgLum = relativeLuminance(fgRgb);
  const shouldDarken = fgLum > bgLum;

  for (let i = 0; i < 100; i++) {
    const ratio = contrastRatio(fgRgb, bgRgb);
    if (ratio >= targetRatio) break;
    fgRgb = fgRgb.map(c => shouldDarken ? Math.max(0, c - 3) : Math.min(255, c + 3)) as [number, number, number];
  }
  return rgbToHex(...fgRgb);
}

const isValidHex = (s: string) => /^#[0-9a-fA-F]{3,8}$/.test(s);

const PRESETS = [
  { name: "BLACK ON WHITE", fg: "#000000", bg: "#FFFFFF" },
  { name: "WHITE ON BLACK", fg: "#FFFFFF", bg: "#000000" },
  { name: "TOOLIFY THEME", fg: "#FAFAFA", bg: "#09090B" },
  { name: "ACCENT TEXT", fg: "#DFE104", bg: "#09090B" },
  { name: "BLUE LINK", fg: "#3B82F6", bg: "#FFFFFF" },
  { name: "SUBTLE GRAY", fg: "#A1A1AA", bg: "#09090B" },
];

export default function ContrastChecker() {
  const [fg, setFg] = useState("#FAFAFA");
  const [bg, setBg] = useState("#09090B");

  const ratio = useMemo(() => {
    if (!isValidHex(fg) || !isValidHex(bg)) return 0;
    return contrastRatio(hexToRgb(fg), hexToRgb(bg));
  }, [fg, bg]);

  const aaLarge = ratio >= 3;
  const aaNormal = ratio >= 4.5;
  const aaaLarge = ratio >= 4.5;
  const aaaNormal = ratio >= 7;

  const suggested = useMemo(() => {
    if (!isValidHex(fg) || !isValidHex(bg) || ratio >= 4.5) return null;
    return suggestBetterColor(fg, bg, 4.5);
  }, [fg, bg, ratio]);

  const swap = () => { setFg(bg); setBg(fg); };
  const reset = () => { setFg("#FAFAFA"); setBg("#09090B"); };
  const randomize = () => {
    const rh = () => "#" + Array.from({ length: 3 }, () => Math.floor(Math.random() * 256).toString(16).padStart(2, "0")).join("");
    setFg(rh()); setBg(rh());
  };

  const cssVars = `--color-foreground: ${fg};\n--color-background: ${bg};`;

  const Badge = ({ pass, label }: { pass: boolean; label: string }) => (
    <div className={`border-2 px-3 py-2 flex items-center gap-2 ${pass ? "border-green-500/50 text-green-400" : "border-red-500/50 text-red-400"}`}>
      {pass ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
      <span className="text-xs font-bold uppercase tracking-widest">{label}</span>
    </div>
  );

  return (
    <>
      <Navbar />
      <ToolLayout id="contrast-checker">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-5 max-h-[80vh] overflow-y-auto">
            <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground block">Controls</span>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={randomize}><Shuffle className="w-3 h-3 mr-1" /> RANDOM</Button>
              <Button variant="outline" size="sm" onClick={reset}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
              <Button variant="outline" size="sm" onClick={swap}>SWAP</Button>
            </div>

            <div>
              <Label>FOREGROUND COLOR</Label>
              <div className="flex gap-2 mt-1">
                <input type="color" value={isValidHex(fg) ? fg : "#000000"} onChange={e => setFg(e.target.value)} className="w-12 h-10 border-2 border-border cursor-pointer bg-transparent" />
                <Input value={fg} onChange={e => setFg(e.target.value)} className="font-mono flex-1" spellCheck={false} />
              </div>
            </div>

            <div>
              <Label>BACKGROUND COLOR</Label>
              <div className="flex gap-2 mt-1">
                <input type="color" value={isValidHex(bg) ? bg : "#ffffff"} onChange={e => setBg(e.target.value)} className="w-12 h-10 border-2 border-border cursor-pointer bg-transparent" />
                <Input value={bg} onChange={e => setBg(e.target.value)} className="font-mono flex-1" spellCheck={false} />
              </div>
            </div>

            <div className="border-2 border-accent p-4 text-center">
              <div className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">CONTRAST RATIO</div>
              <div className="text-4xl font-bold font-mono text-accent">{ratio.toFixed(2)}:1</div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Badge pass={aaNormal} label="AA NORMAL" />
              <Badge pass={aaLarge} label="AA LARGE" />
              <Badge pass={aaaNormal} label="AAA NORMAL" />
              <Badge pass={aaaLarge} label="AAA LARGE" />
            </div>

            {suggested && (
              <div className="border-2 border-accent/30 p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Lightbulb className="w-4 h-4 text-accent" />
                  <span className="text-xs font-bold uppercase tracking-widest text-accent">SUGGESTION</span>
                </div>
                <p className="text-xs text-muted-foreground mb-2">Adjust foreground to pass AA Normal:</p>
                <button onClick={() => setFg(suggested)} className="flex items-center gap-2 border-2 border-border px-3 py-2 hover:border-accent transition-colors w-full">
                  <div className="w-6 h-6 border border-border" style={{ backgroundColor: suggested }} />
                  <span className="font-mono text-sm">{suggested}</span>
                  <span className="text-xs text-accent ml-auto">APPLY</span>
                </button>
              </div>
            )}

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-2 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => { setFg(p.fg); setBg(p.bg); }} className="border-2 border-border px-3 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors text-left">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="relative">
              <pre className="bg-muted border-2 border-border p-3 text-xs font-mono overflow-x-auto">{cssVars}</pre>
              <Button variant="ghost" size="icon" aria-label="Copy CSS" className="absolute top-1 right-1" onClick={() => { copyToClipboard(cssVars); toast.success("CSS copied"); }}><Copy className="w-3 h-3" /></Button>
            </div>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col items-center justify-center p-8 gap-8" style={{ backgroundColor: isValidHex(bg) ? bg : "#09090B" }}>
            <div className="text-center space-y-4 max-w-lg">
              <h2 className="text-5xl md:text-6xl font-bold uppercase tracking-tighter" style={{ color: isValidHex(fg) ? fg : "#FAFAFA" }}>
                SAMPLE TEXT
              </h2>
              <p className="text-lg leading-relaxed" style={{ color: isValidHex(fg) ? fg : "#FAFAFA" }}>
                This paragraph demonstrates how your color combination looks at body text size. Good contrast is essential for readability and accessibility.
              </p>
              <p className="text-sm" style={{ color: isValidHex(fg) ? fg : "#FAFAFA" }}>
                Small text requires higher contrast ratios. WCAG AA needs 4.5:1 for normal text and 3:1 for large text (18pt+ or 14pt bold).
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 w-full max-w-md">
              <button className="border-2 px-4 py-3 text-xs font-bold uppercase tracking-widest transition-opacity hover:opacity-80" style={{ borderColor: isValidHex(fg) ? fg : "#FAFAFA", color: isValidHex(fg) ? fg : "#FAFAFA" }}>BUTTON</button>
              <button className="border-2 px-4 py-3 text-xs font-bold uppercase tracking-widest" style={{ borderColor: isValidHex(fg) ? fg : "#FAFAFA", backgroundColor: isValidHex(fg) ? fg : "#FAFAFA", color: isValidHex(bg) ? bg : "#09090B" }}>FILLED</button>
              <a className="flex items-center justify-center text-xs font-bold uppercase tracking-widest underline" style={{ color: isValidHex(fg) ? fg : "#FAFAFA" }} href="#">LINK</a>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
