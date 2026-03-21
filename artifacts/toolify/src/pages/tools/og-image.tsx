import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function sanitizeHexColor(c: string): string {
  return /^#[0-9a-fA-F]{3,8}$/.test(c) ? c : "#000000";
}

function clampNum(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

interface OGConfig {
  title: string;
  subtitle: string;
  author: string;
  bgColor: string;
  textColor: string;
  accentColor: string;
  template: string;
  fontSize: number;
  padding: number;
}

const DEFAULT: OGConfig = {
  title: "Building the Future", subtitle: "A deep dive into modern web development", author: "toolify.dev",
  bgColor: "#09090B", textColor: "#FAFAFA", accentColor: "#DFE104",
  template: "minimal", fontSize: 48, padding: 60,
};

const TEMPLATES = ["minimal", "blog", "product", "event", "gradient", "split"];
const SIZES = [
  { name: "OG (1200×630)", w: 1200, h: 630 },
  { name: "TWITTER (1200×675)", w: 1200, h: 675 },
  { name: "SQUARE (1200×1200)", w: 1200, h: 1200 },
];

const COLOR_THEMES = [
  { name: "DARK", bg: "#09090B", text: "#FAFAFA", accent: "#DFE104" },
  { name: "LIGHT", bg: "#FFFFFF", text: "#111111", accent: "#3B82F6" },
  { name: "BLUE", bg: "#1E3A5F", text: "#FFFFFF", accent: "#60A5FA" },
  { name: "PURPLE", bg: "#1A1030", text: "#FFFFFF", accent: "#A78BFA" },
  { name: "GREEN", bg: "#0A1F1A", text: "#FFFFFF", accent: "#4ADE80" },
  { name: "RED", bg: "#1F0A0A", text: "#FFFFFF", accent: "#F87171" },
  { name: "WARM", bg: "#FDF6E3", text: "#5C4033", accent: "#E2725B" },
  { name: "NEON", bg: "#0D0D0D", text: "#FFFFFF", accent: "#39FF14" },
];

const PRESETS = [
  { name: "BLOG POST", config: { ...DEFAULT, template: "blog", title: "10 Things I Learned Building a SaaS", subtitle: "Lessons from the trenches of indie development", author: "John Doe" } },
  { name: "PRODUCT", config: { ...DEFAULT, template: "product", title: "Ship Faster", subtitle: "The all-in-one developer toolkit", author: "toolify.dev" } },
  { name: "EVENT", config: { ...DEFAULT, template: "event", title: "DevConf 2024", subtitle: "March 15-17 — San Francisco", author: "Register Now" } },
  { name: "MINIMAL", config: { ...DEFAULT, template: "minimal" } },
  { name: "GRADIENT", config: { ...DEFAULT, template: "gradient", title: "Create Beautiful Gradients", subtitle: "CSS gradient generator with live preview" } },
  { name: "SPLIT", config: { ...DEFAULT, template: "split", title: "Design System", subtitle: "Brutalist components for modern web" } },
];

export default function OGImageTool() {
  const [config, setConfig] = useState<OGConfig>(DEFAULT);
  const [sizeIdx, setSizeIdx] = useState(0);

  const update = (patch: Partial<OGConfig>) => setConfig(c => ({ ...c, ...patch }));
  const size = SIZES[sizeIdx];

  const svgCode = useMemo(() => {
    const safeTitle = escapeHtml(config.title);
    const safeSub = escapeHtml(config.subtitle);
    const safeAuthor = escapeHtml(config.author);
    const bgColor = sanitizeHexColor(config.bgColor);
    const textColor = sanitizeHexColor(config.textColor);
    const accentColor = sanitizeHexColor(config.accentColor);
    const fontSize = clampNum(config.fontSize, 12, 120);
    const padding = clampNum(config.padding, 0, 200);
    const w = size.w;
    const h = size.h;

    switch (config.template) {
      case "minimal":
        return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="${bgColor}" />
  <rect x="0" y="${h - 4}" width="${w}" height="4" fill="${accentColor}" />
  <text x="${padding}" y="${h / 2 - 20}" font-family="sans-serif" font-weight="900" font-size="${fontSize}" fill="${textColor}" text-transform="uppercase">${safeTitle}</text>
  <text x="${padding}" y="${h / 2 + 30}" font-family="sans-serif" font-size="24" fill="${textColor}" opacity="0.6">${safeSub}</text>
  <text x="${padding}" y="${h - padding}" font-family="sans-serif" font-size="18" fill="${accentColor}">${safeAuthor}</text>
</svg>`;

      case "blog":
        return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="${bgColor}" />
  <rect x="0" y="0" width="6" height="${h}" fill="${accentColor}" />
  <text x="${padding + 6}" y="${padding + fontSize}" font-family="sans-serif" font-weight="900" font-size="${fontSize}" fill="${textColor}">${safeTitle}</text>
  <text x="${padding + 6}" y="${padding + fontSize + 40}" font-family="sans-serif" font-size="24" fill="${textColor}" opacity="0.5">${safeSub}</text>
  <circle cx="${padding + 20}" cy="${h - padding}" r="14" fill="${accentColor}" />
  <text x="${padding + 46}" y="${h - padding + 6}" font-family="sans-serif" font-size="18" fill="${textColor}" opacity="0.7">${safeAuthor}</text>
</svg>`;

      case "product":
        return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="${bgColor}" />
  <rect x="${padding}" y="${padding}" width="${w - padding * 2}" height="${h - padding * 2}" fill="none" stroke="${accentColor}" stroke-width="2" />
  <text x="${w / 2}" y="${h / 2 - 20}" font-family="sans-serif" font-weight="900" font-size="${fontSize}" fill="${textColor}" text-anchor="middle">${safeTitle}</text>
  <text x="${w / 2}" y="${h / 2 + 30}" font-family="sans-serif" font-size="22" fill="${textColor}" text-anchor="middle" opacity="0.5">${safeSub}</text>
  <rect x="${w / 2 - 80}" y="${h - padding - 50}" width="160" height="40" fill="${accentColor}" />
  <text x="${w / 2}" y="${h - padding - 24}" font-family="sans-serif" font-weight="bold" font-size="16" fill="${bgColor}" text-anchor="middle">${safeAuthor}</text>
</svg>`;

      case "event":
        return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="${bgColor}" />
  <rect x="0" y="${h - 80}" width="${w}" height="80" fill="${accentColor}" />
  <text x="${w / 2}" y="${h / 2 - 40}" font-family="sans-serif" font-weight="900" font-size="${fontSize * 1.2}" fill="${textColor}" text-anchor="middle">${safeTitle}</text>
  <text x="${w / 2}" y="${h / 2 + 20}" font-family="sans-serif" font-size="28" fill="${textColor}" text-anchor="middle" opacity="0.6">${safeSub}</text>
  <text x="${w / 2}" y="${h - 32}" font-family="sans-serif" font-weight="bold" font-size="22" fill="${bgColor}" text-anchor="middle">${safeAuthor}</text>
</svg>`;

      case "gradient":
        return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs><linearGradient id="og-grad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${bgColor}" /><stop offset="100%" stop-color="${accentColor}" /></linearGradient></defs>
  <rect width="${w}" height="${h}" fill="url(#og-grad)" />
  <text x="${padding}" y="${h / 2}" font-family="sans-serif" font-weight="900" font-size="${fontSize}" fill="${textColor}">${safeTitle}</text>
  <text x="${padding}" y="${h / 2 + 40}" font-family="sans-serif" font-size="22" fill="${textColor}" opacity="0.8">${safeSub}</text>
</svg>`;

      case "split":
        return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w / 2}" height="${h}" fill="${accentColor}" />
  <rect x="${w / 2}" width="${w / 2}" height="${h}" fill="${bgColor}" />
  <text x="${w / 4}" y="${h / 2 + 10}" font-family="sans-serif" font-weight="900" font-size="${fontSize * 0.8}" fill="${bgColor}" text-anchor="middle">${safeTitle.split(" ")[0] || ""}</text>
  <text x="${w * 3 / 4}" y="${h / 2 - 10}" font-family="sans-serif" font-weight="900" font-size="${fontSize}" fill="${textColor}" text-anchor="middle">${safeTitle}</text>
  <text x="${w * 3 / 4}" y="${h / 2 + 35}" font-family="sans-serif" font-size="20" fill="${textColor}" text-anchor="middle" opacity="0.5">${safeSub}</text>
</svg>`;
      default:
        return "";
    }
  }, [config, size]);

  return (
    <>
      <Navbar />
      <ToolLayout id="og-image">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Controls</span>
              <Button variant="outline" size="sm" onClick={() => setConfig(DEFAULT)}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <div>
              <Label>TITLE</Label>
              <Input value={config.title} onChange={e => update({ title: e.target.value })} className="mt-1" spellCheck={false} />
            </div>
            <div>
              <Label>SUBTITLE</Label>
              <Input value={config.subtitle} onChange={e => update({ subtitle: e.target.value })} className="mt-1" spellCheck={false} />
            </div>
            <div>
              <Label>AUTHOR / BRAND</Label>
              <Input value={config.author} onChange={e => update({ author: e.target.value })} className="mt-1" spellCheck={false} />
            </div>

            <div>
              <Label>TEMPLATE</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {TEMPLATES.map(t => (
                  <button key={t} onClick={() => update({ template: t })} className={`border-2 px-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${config.template === t ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{t}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>SIZE</Label>
              <div className="flex gap-1 mt-1">
                {SIZES.map((s, i) => (
                  <button key={s.name} onClick={() => setSizeIdx(i)} className={`flex-1 border-2 px-1 py-1.5 text-[7px] font-bold uppercase tracking-widest transition-colors ${sizeIdx === i ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{s.name}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>COLOR THEME</Label>
              <div className="grid grid-cols-4 gap-1 mt-1">
                {COLOR_THEMES.map(t => (
                  <button key={t.name} onClick={() => update({ bgColor: t.bg, textColor: t.text, accentColor: t.accent })} className="border-2 border-border h-8 flex items-center justify-center hover:border-accent transition-colors" style={{ backgroundColor: t.bg }}>
                    <span className="text-[7px] font-bold" style={{ color: t.accent }}>{t.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <Label>BG</Label>
                <input type="color" value={config.bgColor} onChange={e => update({ bgColor: e.target.value })} className="w-full h-8 border border-border cursor-pointer bg-transparent mt-1" />
              </div>
              <div>
                <Label>TEXT</Label>
                <input type="color" value={config.textColor} onChange={e => update({ textColor: e.target.value })} className="w-full h-8 border border-border cursor-pointer bg-transparent mt-1" />
              </div>
              <div>
                <Label>ACCENT</Label>
                <input type="color" value={config.accentColor} onChange={e => update({ accentColor: e.target.value })} className="w-full h-8 border border-border cursor-pointer bg-transparent mt-1" />
              </div>
            </div>

            <div>
              <Label>FONT SIZE — {config.fontSize}</Label>
              <input type="range" min="24" max="72" value={config.fontSize} onChange={e => update({ fontSize: +e.target.value })} className="w-full accent-accent mt-1" />
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => setConfig(p.config)} className="border-2 border-border px-2 py-1.5 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <Button variant="outline" className="w-full" onClick={() => { copyToClipboard(svgCode); toast.success("SVG copied"); }}><Copy className="w-3 h-3 mr-2" /> COPY SVG</Button>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">PREVIEW — {size.w}×{size.h}</span>
            </div>
            <div className="flex-1 flex items-center justify-center p-8 overflow-auto">
              <img src={`data:image/svg+xml,${encodeURIComponent(svgCode)}`} alt="OG Image preview" className="w-full max-w-2xl border-2 border-border" style={{ aspectRatio: `${size.w}/${size.h}` }} />
            </div>
            <div className="border-t-2 border-border p-4">
              <pre className="bg-muted border-2 border-border p-3 text-xs font-mono overflow-auto max-h-[120px] whitespace-pre-wrap">{svgCode}</pre>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
