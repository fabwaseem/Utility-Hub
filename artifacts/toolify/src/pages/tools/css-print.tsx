import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

interface PrintConfig {
  pageSize: string;
  orientation: string;
  margin: string;
  hideNav: boolean;
  hideSidebar: boolean;
  hideFooter: boolean;
  hideAds: boolean;
  hideButtons: boolean;
  hideImages: boolean;
  bgColors: boolean;
  fontSize: number;
  lineHeight: number;
  fontFamily: string;
  pageBreakHeadings: boolean;
  orphans: number;
  widows: number;
  linkUrls: boolean;
  tableBreak: boolean;
}

const DEFAULT: PrintConfig = {
  pageSize: "A4", orientation: "portrait", margin: "2cm",
  hideNav: true, hideSidebar: true, hideFooter: true, hideAds: true, hideButtons: true, hideImages: false,
  bgColors: false, fontSize: 12, lineHeight: 1.5, fontFamily: "serif",
  pageBreakHeadings: true, orphans: 3, widows: 3, linkUrls: true, tableBreak: false,
};

const PAGE_SIZES = ["A4", "A3", "A5", "Letter", "Legal"];
const ORIENTATIONS = ["portrait", "landscape"];
const MARGINS = ["1cm", "1.5cm", "2cm", "2.5cm", "3cm"];
const FONTS = ["serif", "sans-serif", "Georgia, serif", "'Times New Roman', serif", "Arial, sans-serif", "Helvetica, sans-serif"];
const FONT_LABELS: Record<string, string> = { "serif": "SERIF", "sans-serif": "SANS", "Georgia, serif": "GEORGIA", "'Times New Roman', serif": "TIMES", "Arial, sans-serif": "ARIAL", "Helvetica, sans-serif": "HELV." };

const PRESETS = [
  { name: "CLEAN", config: { ...DEFAULT } },
  { name: "MINIMAL", config: { ...DEFAULT, hideImages: true, fontSize: 11 } },
  { name: "NEWSPAPER", config: { ...DEFAULT, fontFamily: "Georgia, serif", fontSize: 10, lineHeight: 1.4 } },
  { name: "LEGAL", config: { ...DEFAULT, pageSize: "Legal", fontFamily: "'Times New Roman', serif", fontSize: 12, lineHeight: 2, margin: "3cm" } },
  { name: "COMPACT", config: { ...DEFAULT, fontSize: 10, lineHeight: 1.3, margin: "1cm" } },
  { name: "LARGE PRINT", config: { ...DEFAULT, fontSize: 16, lineHeight: 1.8, margin: "2.5cm" } },
  { name: "LANDSCAPE", config: { ...DEFAULT, orientation: "landscape" } },
  { name: "NO IMAGES", config: { ...DEFAULT, hideImages: true } },
];

export default function CSSPrintTool() {
  const [config, setConfig] = useState<PrintConfig>(DEFAULT);
  const update = (patch: Partial<PrintConfig>) => setConfig(c => ({ ...c, ...patch }));

  const css = useMemo(() => {
    const lines: string[] = ["@media print {"];
    lines.push(`  @page {`);
    lines.push(`    size: ${config.pageSize} ${config.orientation};`);
    lines.push(`    margin: ${config.margin};`);
    lines.push(`  }`);
    lines.push("");
    lines.push(`  body {`);
    lines.push(`    font-family: ${config.fontFamily};`);
    lines.push(`    font-size: ${config.fontSize}pt;`);
    lines.push(`    line-height: ${config.lineHeight};`);
    lines.push(`    color: #000;`);
    if (!config.bgColors) lines.push(`    background: #fff;`);
    lines.push(`  }`);
    lines.push("");

    const hideSelectors: string[] = [];
    if (config.hideNav) hideSelectors.push("nav", "header", ".navbar", ".nav");
    if (config.hideSidebar) hideSelectors.push("aside", ".sidebar");
    if (config.hideFooter) hideSelectors.push("footer", ".footer");
    if (config.hideAds) hideSelectors.push(".ad", ".ads", ".advertisement", "[class*='ad-']");
    if (config.hideButtons) hideSelectors.push("button", ".btn", "[role='button']");
    if (config.hideImages) hideSelectors.push("img", "svg", "video", "iframe");

    if (hideSelectors.length > 0) {
      lines.push(`  ${hideSelectors.join(",\n  ")} {`);
      lines.push(`    display: none !important;`);
      lines.push(`  }`);
      lines.push("");
    }

    if (!config.bgColors) {
      lines.push(`  * {`);
      lines.push(`    background: transparent !important;`);
      lines.push(`    color: #000 !important;`);
      lines.push(`    box-shadow: none !important;`);
      lines.push(`    text-shadow: none !important;`);
      lines.push(`  }`);
      lines.push("");
    }

    if (config.linkUrls) {
      lines.push(`  a[href]::after {`);
      lines.push(`    content: " (" attr(href) ")";`);
      lines.push(`    font-size: 0.8em;`);
      lines.push(`    color: #555;`);
      lines.push(`  }`);
      lines.push("");
    }

    if (config.pageBreakHeadings) {
      lines.push(`  h1, h2, h3, h4 {`);
      lines.push(`    page-break-after: avoid;`);
      lines.push(`    break-after: avoid;`);
      lines.push(`  }`);
      lines.push("");
    }

    lines.push(`  p, li {`);
    lines.push(`    orphans: ${config.orphans};`);
    lines.push(`    widows: ${config.widows};`);
    lines.push(`  }`);

    if (!config.tableBreak) {
      lines.push("");
      lines.push(`  table, tr, td {`);
      lines.push(`    page-break-inside: avoid;`);
      lines.push(`  }`);
    }

    lines.push("}");
    return lines.join("\n");
  }, [config]);

  const hiddenCount = [config.hideNav, config.hideSidebar, config.hideFooter, config.hideAds, config.hideButtons, config.hideImages].filter(Boolean).length;

  return (
    <>
      <Navbar />
      <ToolLayout id="css-print">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Print Config</span>
              <Button variant="outline" size="sm" onClick={() => setConfig(DEFAULT)}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <div>
              <Label>PAGE SIZE</Label>
              <div className="flex gap-1 mt-1">
                {PAGE_SIZES.map(s => (
                  <button key={s} onClick={() => update({ pageSize: s })} aria-pressed={config.pageSize === s} className={`flex-1 border-2 py-1 text-[8px] font-bold uppercase tracking-widest transition-colors ${config.pageSize === s ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{s}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>ORIENTATION</Label>
              <div className="flex gap-1 mt-1">
                {ORIENTATIONS.map(o => (
                  <button key={o} onClick={() => update({ orientation: o })} aria-pressed={config.orientation === o} className={`flex-1 border-2 py-1 text-[9px] font-bold uppercase tracking-widest transition-colors ${config.orientation === o ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{o}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>MARGINS</Label>
              <div className="flex gap-1 mt-1">
                {MARGINS.map(m => (
                  <button key={m} onClick={() => update({ margin: m })} aria-pressed={config.margin === m} className={`flex-1 border-2 py-1 text-[8px] font-bold font-mono tracking-widest transition-colors ${config.margin === m ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{m}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>HIDE ELEMENTS — {hiddenCount}</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {[
                  { key: "hideNav", label: "NAV" }, { key: "hideSidebar", label: "SIDEBAR" }, { key: "hideFooter", label: "FOOTER" },
                  { key: "hideAds", label: "ADS" }, { key: "hideButtons", label: "BUTTONS" }, { key: "hideImages", label: "IMAGES" },
                ].map(h => (
                  <button key={h.key} onClick={() => update({ [h.key]: !config[h.key as keyof PrintConfig] })} className={`border-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${config[h.key as keyof PrintConfig] ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`} aria-pressed={config[h.key as keyof PrintConfig] as boolean}>{h.label}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>FONT FAMILY</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {FONTS.map(f => (
                  <button key={f} onClick={() => update({ fontFamily: f })} aria-pressed={config.fontFamily === f} className={`border-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${config.fontFamily === f ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{FONT_LABELS[f] || f.slice(0, 6)}</button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>FONT SIZE — {config.fontSize}pt</Label>
                <input type="range" min="8" max="24" value={config.fontSize} onChange={e => update({ fontSize: +e.target.value })} className="w-full accent-accent mt-1" />
              </div>
              <div>
                <Label>LINE HEIGHT — {config.lineHeight}</Label>
                <input type="range" min="1" max="2.5" step="0.1" value={config.lineHeight} onChange={e => update({ lineHeight: +e.target.value })} className="w-full accent-accent mt-1" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1">
              {[
                { key: "bgColors", label: "KEEP BG COLORS" },
                { key: "linkUrls", label: "SHOW LINK URLS" },
                { key: "pageBreakHeadings", label: "KEEP HEADINGS" },
                { key: "tableBreak", label: "ALLOW TABLE BREAK" },
              ].map(t => (
                <button key={t.key} onClick={() => update({ [t.key]: !config[t.key as keyof PrintConfig] })} className={`border-2 py-1.5 text-[7px] font-bold uppercase tracking-widest transition-colors ${config[t.key as keyof PrintConfig] ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`} aria-pressed={config[t.key as keyof PrintConfig] as boolean}>{t.label}</button>
              ))}
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-4 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => setConfig(p.config)} className="border-2 border-border px-1 py-1.5 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <Button variant="outline" className="w-full" onClick={() => { copyToClipboard(css); toast.success("CSS copied"); }}><Copy className="w-3 h-3 mr-2" /> COPY CSS</Button>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">PRINT STYLESHEET — {config.pageSize} {config.orientation.toUpperCase()}</span>
            </div>
            <pre className="flex-1 p-4 font-mono text-xs overflow-auto whitespace-pre-wrap text-foreground/90">{css}</pre>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
