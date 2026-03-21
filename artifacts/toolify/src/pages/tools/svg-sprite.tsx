import { useState, useMemo, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard, downloadFile } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Download, Plus, Trash2 } from "lucide-react";

interface SVGIcon {
  id: number;
  name: string;
  svg: string;
  viewBox: string;
}

let nextId = 1;
const genId = () => nextId++;

function extractViewBox(svg: string): string {
  const match = svg.match(/viewBox=["']([^"']+)["']/);
  return match ? match[1] : "0 0 24 24";
}

function extractInner(svg: string): string {
  return svg.replace(/<\/?svg[^>]*>/g, "").trim();
}

function sanitizeName(name: string): string {
  return name.replace(/[^a-zA-Z0-9-_]/g, "-").toLowerCase();
}

const SAMPLE_ICONS: { name: string; svg: string }[] = [
  { name: "home", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>' },
  { name: "search", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>' },
  { name: "user", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>' },
  { name: "heart", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>' },
  { name: "star", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>' },
  { name: "settings", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>' },
  { name: "mail", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>' },
  { name: "bell", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>' },
  { name: "check", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>' },
  { name: "x-mark", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' },
  { name: "arrow-right", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>' },
  { name: "menu", svg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>' },
];

export default function SVGSprite() {
  const [icons, setIcons] = useState<SVGIcon[]>(
    SAMPLE_ICONS.slice(0, 6).map((s) => ({
      id: genId(),
      name: s.name,
      svg: s.svg,
      viewBox: extractViewBox(s.svg),
    }))
  );
  const [newSvg, setNewSvg] = useState("");
  const [newName, setNewName] = useState("");
  const [cssSize, setCssSize] = useState(24);
  const [cssColor, setCssColor] = useState("currentColor");

  const spriteOutput = useMemo(() => {
    if (!icons.length) return "";
    const symbols = icons.map((icon) => {
      const inner = extractInner(icon.svg);
      return `  <symbol id="${sanitizeName(icon.name)}" viewBox="${icon.viewBox}">\n    ${inner}\n  </symbol>`;
    }).join("\n");
    return `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n${symbols}\n</svg>`;
  }, [icons]);

  const usageCode = useMemo(() => {
    if (!icons.length) return "";
    const lines = icons.map((icon) =>
      `<svg width="${cssSize}" height="${cssSize}" fill="none" stroke="${cssColor}" stroke-width="2">\n  <use href="#${sanitizeName(icon.name)}" />\n</svg>`
    );
    return lines.join("\n\n");
  }, [icons, cssSize, cssColor]);

  const addIcon = useCallback(() => {
    if (!newSvg.trim() || !newName.trim()) {
      toast.error("Enter name and SVG");
      return;
    }
    setIcons([...icons, {
      id: genId(),
      name: sanitizeName(newName),
      svg: newSvg,
      viewBox: extractViewBox(newSvg),
    }]);
    setNewSvg("");
    setNewName("");
    toast.success("Icon added");
  }, [newSvg, newName, icons]);

  const addSample = useCallback((sample: typeof SAMPLE_ICONS[0]) => {
    if (icons.some((i) => i.name === sample.name)) {
      toast.error("Already added");
      return;
    }
    setIcons([...icons, {
      id: genId(),
      name: sample.name,
      svg: sample.svg,
      viewBox: extractViewBox(sample.svg),
    }]);
  }, [icons]);

  return (
    <>
      <Navbar />
      <ToolLayout id="svg-sprite">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>ADD CUSTOM SVG</Label>
              <input value={newName} onChange={(e) => setNewName(e.target.value)} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" placeholder="icon-name" spellCheck={false} />
              <textarea value={newSvg} onChange={(e) => setNewSvg(e.target.value)} rows={3} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground resize-none" placeholder='<svg viewBox="0 0 24 24">...</svg>' spellCheck={false} />
              <Button onClick={addIcon} className="w-full mt-1 gap-1" size="sm"><Plus className="w-3 h-3" />ADD TO SPRITE</Button>
            </div>

            <div>
              <Label>SAMPLE ICONS — {SAMPLE_ICONS.length}</Label>
              <div className="grid grid-cols-4 gap-1 mt-1">
                {SAMPLE_ICONS.map((s) => {
                  const added = icons.some((i) => i.name === s.name);
                  return (
                    <button key={s.name} onClick={() => addSample(s)} disabled={added} className={`border-2 py-2 text-center transition-colors ${added ? "border-accent bg-accent/10 opacity-50" : "border-border hover:border-accent"}`}>
                      <img src={`data:image/svg+xml,${encodeURIComponent(s.svg.replace('stroke="currentColor"', 'stroke="%23A1A1AA"'))}`} alt={s.name} className="w-5 h-5 mx-auto" />
                      <div className="text-[6px] font-bold uppercase tracking-widest text-muted-foreground mt-1">{s.name}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <Label>ICONS IN SPRITE — {icons.length}</Label>
              <div className="space-y-1 mt-1">
                {icons.map((icon) => (
                  <div key={icon.id} className="flex items-center gap-2 border-2 border-border px-2 py-1">
                    <img src={`data:image/svg+xml,${encodeURIComponent(icon.svg.replace('stroke="currentColor"', 'stroke="%23A1A1AA"'))}`} alt={icon.name} className="w-4 h-4" />
                    <span className="text-[9px] font-mono text-foreground flex-1">{icon.name}</span>
                    <span className="text-[7px] text-muted-foreground font-mono">{icon.viewBox}</span>
                    <button onClick={() => setIcons(icons.filter((i) => i.id !== icon.id))} aria-label={`Remove ${icon.name}`} className="text-muted-foreground hover:text-red-400"><Trash2 className="w-3 h-3" /></button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <div className="flex-1">
                <Label>USAGE SIZE — {cssSize}px</Label>
                <input type="range" min={12} max={64} value={cssSize} onChange={(e) => setCssSize(parseInt(e.target.value))} className="w-full mt-1 accent-[hsl(var(--accent))]" />
              </div>
              <div className="flex-1">
                <Label>STROKE COLOR</Label>
                <input value={cssColor} onChange={(e) => setCssColor(e.target.value)} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" />
              </div>
            </div>

            <div className="flex gap-1">
              <Button onClick={() => { downloadFile(spriteOutput, "sprite.svg", "image/svg+xml"); toast.success("Downloaded"); }} className="flex-1 gap-1" disabled={!icons.length}><Download className="w-3.5 h-3.5" />SVG SPRITE</Button>
              <Button variant="outline" onClick={() => { copyToClipboard(spriteOutput); toast.success("Copied"); }} disabled={!icons.length}><Copy className="w-3.5 h-3.5" /></Button>
              <Button variant="outline" onClick={() => setIcons([])}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>SVG SPRITE OUTPUT</Label>
              <span className="text-[9px] font-mono text-muted-foreground">{icons.length} SYMBOLS • {new Blob([spriteOutput]).size} B</span>
            </div>
            <div className="border-2 border-border overflow-y-auto mb-4" style={{ maxHeight: "40%" }}>
              <pre className="p-3 text-xs font-mono text-foreground whitespace-pre leading-relaxed">{spriteOutput || "ADD ICONS TO GENERATE SPRITE"}</pre>
            </div>

            <Label className="mb-1">USAGE CODE</Label>
            <div className="border-2 border-border overflow-y-auto mb-4 flex-1">
              <pre className="p-3 text-xs font-mono text-foreground whitespace-pre leading-relaxed">{usageCode || "—"}</pre>
            </div>

            <div className="flex items-center justify-between mb-1">
              <Label>ICON PREVIEW</Label>
              <Button variant="outline" size="sm" onClick={() => { copyToClipboard(usageCode); toast.success("Usage copied"); }}><Copy className="w-3 h-3 mr-1" />USAGE</Button>
            </div>
            <div className="border-2 border-border p-4 flex flex-wrap gap-4">
              {icons.map((icon) => (
                <div key={icon.id} className="flex flex-col items-center gap-1">
                  <img src={`data:image/svg+xml,${encodeURIComponent(icon.svg.replace('stroke="currentColor"', 'stroke="%23FAFAFA"'))}`} alt={icon.name} style={{ width: cssSize, height: cssSize }} />
                  <span className="text-[7px] font-mono text-muted-foreground">{icon.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
