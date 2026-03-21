import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard, downloadFile } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, Download, RotateCcw } from "lucide-react";

const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200">
  <!-- A sample SVG with various elements -->
  <defs>
    <style>
      .cls-1 { fill: #DFE104; }
      .cls-2 { fill: #09090B; stroke: #3F3F46; stroke-width: 2; }
    </style>
  </defs>
  <rect class="cls-2" x="10" y="10" width="180" height="180" rx="0" ry="0" />
  <circle class="cls-1" cx="100" cy="80" r="30" />
  <text x="100" y="140" text-anchor="middle" font-family="Arial, sans-serif" font-size="24" font-weight="bold" fill="#FAFAFA">TOOLIFY</text>
  <line x1="30" y1="160" x2="170" y2="160" stroke="#3F3F46" stroke-width="2" />
  <rect x="30" y="170" width="140" height="4" fill="#DFE104" />
  <!-- decorative element -->
  <circle cx="50" cy="50" r="5" fill="#3F3F46" opacity="0.5" />
  <circle cx="150" cy="50" r="5" fill="#3F3F46" opacity="0.5" />
</svg>`;

interface OptConfig {
  removeComments: boolean;
  removeMetadata: boolean;
  removeEmptyAttrs: boolean;
  removeDefaultValues: boolean;
  minifyIds: boolean;
  collapseWhitespace: boolean;
  removeXmlDecl: boolean;
  shortenColors: boolean;
  removeStrokeWidth: boolean;
  roundNumbers: boolean;
  precision: number;
}

const DEFAULT: OptConfig = {
  removeComments: true,
  removeMetadata: true,
  removeEmptyAttrs: true,
  removeDefaultValues: true,
  minifyIds: false,
  collapseWhitespace: true,
  removeXmlDecl: true,
  shortenColors: true,
  removeStrokeWidth: false,
  roundNumbers: true,
  precision: 2,
};

function optimizeSvg(svg: string, config: OptConfig): string {
  let result = svg;
  if (config.removeXmlDecl) {
    result = result.replace(/<\?xml[^?]*\?>\s*/g, "");
  }
  if (config.removeComments) {
    result = result.replace(/<!--[\s\S]*?-->/g, "");
  }
  if (config.removeMetadata) {
    result = result.replace(/<metadata[\s\S]*?<\/metadata>/gi, "");
    result = result.replace(/<desc[\s\S]*?<\/desc>/gi, "");
    result = result.replace(/<title[\s\S]*?<\/title>/gi, "");
  }
  if (config.removeDefaultValues) {
    result = result.replace(/\s+rx="0"/g, "");
    result = result.replace(/\s+ry="0"/g, "");
    result = result.replace(/\s+opacity="1"/g, "");
    result = result.replace(/\s+fill-opacity="1"/g, "");
    result = result.replace(/\s+stroke-opacity="1"/g, "");
  }
  if (config.removeEmptyAttrs) {
    result = result.replace(/\s+\w+=""/g, "");
  }
  if (config.shortenColors) {
    result = result.replace(/#([0-9a-fA-F])\1([0-9a-fA-F])\2([0-9a-fA-F])\3/g, "#$1$2$3");
  }
  if (config.roundNumbers) {
    result = result.replace(/(\d+\.\d{3,})/g, (match) => {
      return parseFloat(match).toFixed(config.precision);
    });
  }
  if (config.collapseWhitespace) {
    result = result.replace(/\n\s*\n/g, "\n");
    result = result.replace(/\s{2,}/g, " ");
    result = result.trim();
  }
  return result;
}

export default function SVGOptimizerTool() {
  const [input, setInput] = useState(SAMPLE_SVG);
  const [config, setConfig] = useState<OptConfig>(DEFAULT);
  const update = (patch: Partial<OptConfig>) => setConfig(c => ({ ...c, ...patch }));

  const optimized = useMemo(() => optimizeSvg(input, config), [input, config]);

  const inputSize = new Blob([input]).size;
  const outputSize = new Blob([optimized]).size;
  const savings = inputSize > 0 ? Math.round((1 - outputSize / inputSize) * 100) : 0;

  const isValidSvg = input.includes("<svg");

  const TOGGLES: { key: keyof OptConfig; label: string }[] = [
    { key: "removeComments", label: "REMOVE COMMENTS" },
    { key: "removeMetadata", label: "REMOVE METADATA" },
    { key: "removeEmptyAttrs", label: "REMOVE EMPTY ATTRS" },
    { key: "removeDefaultValues", label: "REMOVE DEFAULTS" },
    { key: "collapseWhitespace", label: "COLLAPSE WHITESPACE" },
    { key: "removeXmlDecl", label: "REMOVE XML DECL" },
    { key: "shortenColors", label: "SHORTEN COLORS" },
    { key: "roundNumbers", label: "ROUND NUMBERS" },
  ];

  return (
    <>
      <Navbar />
      <ToolLayout id="svg-optimizer">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-border">
          <div className="bg-background border-2 border-border flex flex-col min-h-[500px]">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">INPUT — {(inputSize / 1024).toFixed(1)}KB</span>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" onClick={() => setInput(SAMPLE_SVG)}>SAMPLE</Button>
                <Button variant="ghost" size="sm" onClick={() => setInput("")}><RotateCcw className="w-3 h-3 mr-1" /> CLEAR</Button>
              </div>
            </div>
            <textarea value={input} onChange={e => setInput(e.target.value)} className="flex-1 bg-transparent p-4 font-mono text-xs resize-none focus:outline-none text-foreground min-h-[200px]" spellCheck={false} placeholder="Paste SVG code here..." />

            <div className="border-t-2 border-border p-4 space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">OPTIMIZATIONS</span>
              <div className="grid grid-cols-2 gap-1">
                {TOGGLES.map(t => (
                  <button key={t.key} onClick={() => update({ [t.key]: !config[t.key] })} className={`border-2 py-1.5 text-[7px] font-bold uppercase tracking-widest transition-colors ${config[t.key] ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`} aria-pressed={config[t.key] as boolean}>{t.label}</button>
                ))}
              </div>
              {config.roundNumbers && (
                <div>
                  <Label>PRECISION — {config.precision} decimals</Label>
                  <input type="range" min="0" max="4" value={config.precision} onChange={e => update({ precision: +e.target.value })} className="w-full accent-accent mt-1" />
                </div>
              )}
            </div>
          </div>

          <div className="bg-background border-2 border-border flex flex-col min-h-[500px]">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-widest text-accent">OUTPUT — {(outputSize / 1024).toFixed(1)}KB</span>
                {savings > 0 && (
                  <span className="text-[9px] font-bold text-green-400 border border-green-400/30 px-1.5 py-0.5">-{savings}%</span>
                )}
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" onClick={() => { copyToClipboard(optimized); toast.success("SVG copied"); }}><Copy className="w-3 h-3 mr-1" /> COPY</Button>
                <Button variant="ghost" size="sm" onClick={() => { downloadFile("optimized.svg", optimized, "image/svg+xml"); toast.success("Downloaded"); }}><Download className="w-3 h-3 mr-1" /> DL</Button>
              </div>
            </div>

            <div className="border-b-2 border-border p-4">
              <div className="grid grid-cols-3 gap-2">
                <div className="border-2 border-border p-2 text-center">
                  <span className="text-lg font-mono font-bold text-foreground/80 block">{inputSize}B</span>
                  <span className="text-[7px] text-muted-foreground">ORIGINAL</span>
                </div>
                <div className="border-2 border-border p-2 text-center">
                  <span className="text-lg font-mono font-bold text-accent block">{outputSize}B</span>
                  <span className="text-[7px] text-muted-foreground">OPTIMIZED</span>
                </div>
                <div className="border-2 border-border p-2 text-center">
                  <span className={`text-lg font-mono font-bold block ${savings > 0 ? "text-green-400" : "text-muted-foreground"}`}>{savings}%</span>
                  <span className="text-[7px] text-muted-foreground">SAVED</span>
                </div>
              </div>
            </div>

            {isValidSvg && (
              <div className="border-b-2 border-border p-4">
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">PREVIEW</span>
                <div className="flex gap-4 items-center justify-center">
                  <div className="text-center">
                    <div className="w-24 h-24 border-2 border-border flex items-center justify-center overflow-hidden">
                      <img src={`data:image/svg+xml,${encodeURIComponent(input)}`} alt="Original SVG" className="max-w-full max-h-full" />
                    </div>
                    <span className="text-[7px] text-muted-foreground mt-1 block">ORIGINAL</span>
                  </div>
                  <span className="text-lg text-muted-foreground">→</span>
                  <div className="text-center">
                    <div className="w-24 h-24 border-2 border-accent/30 flex items-center justify-center overflow-hidden">
                      <img src={`data:image/svg+xml,${encodeURIComponent(optimized)}`} alt="Optimized SVG" className="max-w-full max-h-full" />
                    </div>
                    <span className="text-[7px] text-muted-foreground mt-1 block">OPTIMIZED</span>
                  </div>
                </div>
              </div>
            )}

            <pre className="flex-1 p-4 font-mono text-xs overflow-auto whitespace-pre-wrap text-foreground/90">{optimized}</pre>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
