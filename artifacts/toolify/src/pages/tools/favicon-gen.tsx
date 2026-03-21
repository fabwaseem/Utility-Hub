import { useState, useMemo, useRef } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard, downloadFile } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, Download, RotateCcw } from "lucide-react";

type FaviconMode = "emoji" | "letter" | "shape";

function escapeXml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function sanitizeHexColor(c: string): string {
  return /^#[0-9a-fA-F]{3,8}$/.test(c) ? c : "#000000";
}

const EMOJI_PRESETS = ["🚀", "⚡", "🎯", "💎", "🔥", "✨", "🎨", "🛠️", "📦", "🌟", "💡", "🎮", "🏗️", "🧩", "🔮", "⭐"];

const SHAPE_PRESETS: { name: string; shape: string; viewBox: string }[] = [
  { name: "CIRCLE", shape: '<circle cx="16" cy="16" r="14" />', viewBox: "0 0 32 32" },
  { name: "SQUARE", shape: '<rect x="2" y="2" width="28" height="28" />', viewBox: "0 0 32 32" },
  { name: "DIAMOND", shape: '<polygon points="16,2 30,16 16,30 2,16" />', viewBox: "0 0 32 32" },
  { name: "TRIANGLE", shape: '<polygon points="16,2 30,30 2,30" />', viewBox: "0 0 32 32" },
  { name: "HEXAGON", shape: '<polygon points="16,2 28,9 28,23 16,30 4,23 4,9" />', viewBox: "0 0 32 32" },
  { name: "STAR", shape: '<polygon points="16,2 20,12 30,12 22,19 25,30 16,23 7,30 10,19 2,12 12,12" />', viewBox: "0 0 32 32" },
];

const COLOR_PRESETS = [
  { bg: "#DFE104", fg: "#09090B" },
  { bg: "#09090B", fg: "#FAFAFA" },
  { bg: "#3B82F6", fg: "#FFFFFF" },
  { bg: "#EF4444", fg: "#FFFFFF" },
  { bg: "#22C55E", fg: "#FFFFFF" },
  { bg: "#8B5CF6", fg: "#FFFFFF" },
  { bg: "#F97316", fg: "#FFFFFF" },
  { bg: "#EC4899", fg: "#FFFFFF" },
];

export default function FaviconGenTool() {
  const [mode, setMode] = useState<FaviconMode>("emoji");
  const [emoji, setEmoji] = useState("🚀");
  const [letter, setLetter] = useState("T");
  const [bgColor, setBgColor] = useState("#DFE104");
  const [fgColor, setFgColor] = useState("#09090B");
  const [fontSize, setFontSize] = useState(20);
  const [borderRadius, setBorderRadius] = useState(0);
  const [shapeIdx, setShapeIdx] = useState(0);

  const svgCode = useMemo(() => {
    const safeBg = sanitizeHexColor(bgColor);
    const safeFg = sanitizeHexColor(fgColor);
    const br = borderRadius;

    if (mode === "emoji") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">
  <rect width="32" height="32" rx="${br}" fill="${safeBg}" />
  <text x="16" y="16" text-anchor="middle" dominant-baseline="central" font-size="${fontSize}">${escapeXml(emoji)}</text>
</svg>`;
    }
    if (mode === "letter") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">
  <rect width="32" height="32" rx="${br}" fill="${safeBg}" />
  <text x="16" y="16" text-anchor="middle" dominant-baseline="central" font-family="sans-serif" font-weight="bold" font-size="${fontSize}" fill="${safeFg}">${escapeXml(letter)}</text>
</svg>`;
    }
    const shape = SHAPE_PRESETS[shapeIdx];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${shape.viewBox}" width="32" height="32">
  ${shape.shape.replace("/>", `fill="${safeFg}" />`)}
</svg>`;
  }, [mode, emoji, letter, bgColor, fgColor, fontSize, borderRadius, shapeIdx]);

  const dataUri = useMemo(() => {
    return `data:image/svg+xml,${encodeURIComponent(svgCode)}`;
  }, [svgCode]);

  const htmlCode = useMemo(() => {
    return `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />`;
  }, []);

  return (
    <>
      <Navbar />
      <ToolLayout id="favicon-gen">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Controls</span>
              <Button variant="outline" size="sm" onClick={() => { setEmoji("🚀"); setLetter("T"); setBgColor("#DFE104"); setFgColor("#09090B"); setFontSize(20); setBorderRadius(0); }}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <div>
              <Label>MODE</Label>
              <div className="flex gap-1 mt-1">
                {(["emoji", "letter", "shape"] as FaviconMode[]).map(m => (
                  <button key={m} onClick={() => setMode(m)} className={`flex-1 border-2 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${mode === m ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{m}</button>
                ))}
              </div>
            </div>

            {mode === "emoji" && (
              <>
                <div>
                  <Label>EMOJI</Label>
                  <Input value={emoji} onChange={e => setEmoji(e.target.value)} className="text-2xl mt-1" maxLength={4} />
                </div>
                <div>
                  <Label>PRESETS</Label>
                  <div className="grid grid-cols-8 gap-1 mt-1">
                    {EMOJI_PRESETS.map(e => (
                      <button key={e} onClick={() => setEmoji(e)} className={`border-2 text-xl p-1 transition-colors ${emoji === e ? "border-accent" : "border-border hover:border-accent/50"}`}>{e}</button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {mode === "letter" && (
              <div>
                <Label>LETTER</Label>
                <Input value={letter} onChange={e => setLetter(e.target.value.slice(0, 2).toUpperCase())} className="text-2xl font-bold mt-1" maxLength={2} />
              </div>
            )}

            {mode === "shape" && (
              <div>
                <Label>SHAPE</Label>
                <div className="grid grid-cols-3 gap-1 mt-1">
                  {SHAPE_PRESETS.map((s, i) => (
                    <button key={s.name} onClick={() => setShapeIdx(i)} className={`border-2 px-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${shapeIdx === i ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{s.name}</button>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>BG COLOR</Label>
                <div className="flex gap-1 mt-1">
                  <input type="color" value={bgColor} onChange={e => setBgColor(e.target.value)} className="w-8 h-8 border border-border cursor-pointer bg-transparent" />
                  <span className="text-xs font-mono text-muted-foreground self-center">{bgColor}</span>
                </div>
              </div>
              <div>
                <Label>FG COLOR</Label>
                <div className="flex gap-1 mt-1">
                  <input type="color" value={fgColor} onChange={e => setFgColor(e.target.value)} className="w-8 h-8 border border-border cursor-pointer bg-transparent" />
                  <span className="text-xs font-mono text-muted-foreground self-center">{fgColor}</span>
                </div>
              </div>
            </div>

            <div>
              <Label>COLOR PRESETS</Label>
              <div className="grid grid-cols-4 gap-1 mt-1">
                {COLOR_PRESETS.map((p, i) => (
                  <button key={i} onClick={() => { setBgColor(p.bg); setFgColor(p.fg); }} className="border-2 border-border h-8 flex items-center justify-center hover:border-accent transition-colors" style={{ backgroundColor: p.bg }}>
                    <span className="text-[8px] font-bold" style={{ color: p.fg }}>Aa</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <Label>FONT SIZE — {fontSize}</Label>
              <input type="range" min="8" max="28" value={fontSize} onChange={e => setFontSize(+e.target.value)} className="w-full accent-accent mt-1" />
            </div>

            {mode !== "shape" && (
              <div>
                <Label>BORDER RADIUS — {borderRadius}</Label>
                <input type="range" min="0" max="16" value={borderRadius} onChange={e => setBorderRadius(+e.target.value)} className="w-full accent-accent mt-1" />
              </div>
            )}

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => { copyToClipboard(svgCode); toast.success("SVG copied"); }}><Copy className="w-3 h-3 mr-1" /> SVG</Button>
              <Button variant="outline" className="flex-1" onClick={() => { downloadFile("favicon.svg", svgCode, "image/svg+xml"); toast.success("Downloaded"); }}><Download className="w-3 h-3 mr-1" /> DOWNLOAD</Button>
            </div>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">PREVIEW</span>
            </div>

            <div className="border-b-2 border-border p-8 flex items-center justify-center gap-8">
              <div className="text-center">
                <div className="w-16 h-16 border-2 border-border flex items-center justify-center">
                  <img src={dataUri} alt="Favicon preview 16px" width="16" height="16" />
                </div>
                <span className="text-[8px] text-muted-foreground mt-1 block">16×16</span>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 border-2 border-border flex items-center justify-center">
                  <img src={dataUri} alt="Favicon preview 32px" width="32" height="32" />
                </div>
                <span className="text-[8px] text-muted-foreground mt-1 block">32×32</span>
              </div>
              <div className="text-center">
                <div className="w-24 h-24 border-2 border-border flex items-center justify-center">
                  <img src={dataUri} alt="Favicon preview 64px" width="64" height="64" />
                </div>
                <span className="text-[8px] text-muted-foreground mt-1 block">64×64</span>
              </div>
              <div className="text-center">
                <div className="w-32 h-32 border-2 border-border flex items-center justify-center">
                  <img src={dataUri} alt="Favicon preview 128px" width="128" height="128" />
                </div>
                <span className="text-[8px] text-muted-foreground mt-1 block">128×128</span>
              </div>
            </div>

            <div className="border-b-2 border-border p-6">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-3">BROWSER TAB PREVIEW</span>
              <div className="bg-[#1a1a1a] border border-border p-2 flex items-center gap-2">
                <img src={dataUri} alt="Tab favicon" width="16" height="16" />
                <span className="text-xs text-foreground/70">My Website — Home</span>
                <span className="text-xs text-muted-foreground ml-auto">×</span>
              </div>
            </div>

            <div className="border-b-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">HTML</span>
              <div className="relative">
                <pre className="bg-muted border-2 border-border p-3 text-xs font-mono">{htmlCode}</pre>
                <Button variant="ghost" size="icon" aria-label="Copy HTML" className="absolute top-1 right-1" onClick={() => { copyToClipboard(htmlCode); toast.success("HTML copied"); }}><Copy className="w-3 h-3" /></Button>
              </div>
            </div>

            <div className="flex-1 p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">SVG CODE</span>
              <pre className="bg-muted border-2 border-border p-3 text-xs font-mono overflow-auto max-h-[150px] whitespace-pre-wrap">{svgCode}</pre>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
