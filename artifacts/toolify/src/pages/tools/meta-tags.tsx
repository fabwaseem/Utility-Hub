import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

interface MetaState {
  title: string;
  description: string;
  url: string;
  image: string;
  siteName: string;
  locale: string;
  type: string;
  twitterCard: string;
  twitterSite: string;
  author: string;
  keywords: string;
  robots: string;
  canonical: string;
  themeColor: string;
  viewport: string;
}

const DEFAULT: MetaState = {
  title: "Toolify — Developer & Designer Utilities",
  description: "40 pro-grade tools for developers and designers. Free, fast, and fully client-side.",
  url: "https://toolify.dev",
  image: "https://toolify.dev/og-image.png",
  siteName: "Toolify",
  locale: "en_US",
  type: "website",
  twitterCard: "summary_large_image",
  twitterSite: "@toolify",
  author: "Toolify Team",
  keywords: "developer tools, design tools, CSS generator, JSON formatter",
  robots: "index, follow",
  canonical: "https://toolify.dev",
  themeColor: "#DFE104",
  viewport: "width=device-width, initial-scale=1",
};

const PRESETS = [
  { name: "LANDING PAGE", state: { ...DEFAULT } },
  { name: "BLOG POST", state: { ...DEFAULT, title: "How to Build a Design System", type: "article", description: "A comprehensive guide to building your own design system from scratch." } },
  { name: "PRODUCT", state: { ...DEFAULT, title: "ProductName — The Best Tool", type: "product", twitterCard: "summary_large_image" } },
  { name: "PORTFOLIO", state: { ...DEFAULT, title: "Jane Doe — Designer & Developer", type: "profile", description: "Portfolio of Jane Doe, a full-stack developer and UI designer." } },
  { name: "NO INDEX", state: { ...DEFAULT, robots: "noindex, nofollow" } },
  { name: "MINIMAL", state: { ...DEFAULT, image: "", twitterSite: "", keywords: "", author: "" } },
];

function escapeAttr(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/'/g, "&#39;");
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function generateMeta(s: MetaState): string {
  const lines: string[] = [];
  lines.push(`<title>${escapeHtml(s.title)}</title>`);
  lines.push(`<meta charset="UTF-8">`);
  lines.push(`<meta name="viewport" content="${escapeAttr(s.viewport)}">`);
  if (s.description) lines.push(`<meta name="description" content="${escapeAttr(s.description)}">`);
  if (s.keywords) lines.push(`<meta name="keywords" content="${escapeAttr(s.keywords)}">`);
  if (s.author) lines.push(`<meta name="author" content="${escapeAttr(s.author)}">`);
  if (s.robots) lines.push(`<meta name="robots" content="${escapeAttr(s.robots)}">`);
  if (s.themeColor) lines.push(`<meta name="theme-color" content="${escapeAttr(s.themeColor)}">`);
  if (s.canonical) lines.push(`<link rel="canonical" href="${escapeAttr(s.canonical)}">`);
  lines.push("");
  lines.push("<!-- Open Graph / Facebook -->");
  lines.push(`<meta property="og:type" content="${escapeAttr(s.type)}">`);
  lines.push(`<meta property="og:title" content="${escapeAttr(s.title)}">`);
  if (s.description) lines.push(`<meta property="og:description" content="${escapeAttr(s.description)}">`);
  if (s.url) lines.push(`<meta property="og:url" content="${escapeAttr(s.url)}">`);
  if (s.image) lines.push(`<meta property="og:image" content="${escapeAttr(s.image)}">`);
  if (s.siteName) lines.push(`<meta property="og:site_name" content="${escapeAttr(s.siteName)}">`);
  if (s.locale) lines.push(`<meta property="og:locale" content="${escapeAttr(s.locale)}">`);
  lines.push("");
  lines.push("<!-- Twitter -->");
  lines.push(`<meta name="twitter:card" content="${escapeAttr(s.twitterCard)}">`);
  lines.push(`<meta name="twitter:title" content="${escapeAttr(s.title)}">`);
  if (s.description) lines.push(`<meta name="twitter:description" content="${escapeAttr(s.description)}">`);
  if (s.image) lines.push(`<meta name="twitter:image" content="${escapeAttr(s.image)}">`);
  if (s.twitterSite) lines.push(`<meta name="twitter:site" content="${escapeAttr(s.twitterSite)}">`);
  return lines.join("\n");
}

function generateNextHead(s: MetaState): string {
  const lines: string[] = [];
  lines.push("import Head from 'next/head';");
  lines.push("");
  lines.push("export default function Meta() {");
  lines.push("  return (");
  lines.push("    <Head>");
  lines.push(`      <title>${escapeHtml(s.title)}</title>`);
  if (s.description) lines.push(`      <meta name="description" content="${escapeAttr(s.description)}" />`);
  if (s.canonical) lines.push(`      <link rel="canonical" href="${escapeAttr(s.canonical)}" />`);
  lines.push(`      <meta property="og:title" content="${escapeAttr(s.title)}" />`);
  if (s.description) lines.push(`      <meta property="og:description" content="${escapeAttr(s.description)}" />`);
  if (s.image) lines.push(`      <meta property="og:image" content="${escapeAttr(s.image)}" />`);
  lines.push(`      <meta name="twitter:card" content="${escapeAttr(s.twitterCard)}" />`);
  lines.push("    </Head>");
  lines.push("  );");
  lines.push("}");
  return lines.join("\n");
}

export default function MetaTags() {
  const [state, setState] = useState<MetaState>(DEFAULT);
  const update = (patch: Partial<MetaState>) => setState(s => ({ ...s, ...patch }));
  const reset = () => setState(DEFAULT);

  const metaHtml = useMemo(() => generateMeta(state), [state]);
  const nextHead = useMemo(() => generateNextHead(state), [state]);

  const titleLength = state.title.length;
  const descLength = state.description.length;
  const titleOk = titleLength >= 30 && titleLength <= 60;
  const descOk = descLength >= 120 && descLength <= 160;

  const Field = ({ label, field, maxLen, multiline }: { label: string; field: keyof MetaState; maxLen?: number; multiline?: boolean }) => (
    <div>
      <div className="flex items-center justify-between">
        <Label>{label}</Label>
        {maxLen && <span className={`text-[9px] font-mono ${(state[field] as string).length > maxLen ? "text-red-400" : "text-muted-foreground"}`}>{(state[field] as string).length}/{maxLen}</span>}
      </div>
      {multiline ? (
        <textarea value={state[field] as string} onChange={e => update({ [field]: e.target.value })} className="w-full bg-muted border-2 border-border p-2 text-sm font-mono resize-none min-h-[60px] mt-1 focus:outline-none focus:border-accent text-foreground" spellCheck={false} />
      ) : (
        <Input value={state[field] as string} onChange={e => update({ [field]: e.target.value })} className="mt-1 font-mono text-sm" spellCheck={false} />
      )}
    </div>
  );

  return (
    <>
      <Navbar />
      <ToolLayout id="meta-tags">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Controls</span>
              <Button variant="outline" size="sm" onClick={reset}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <Field label="TITLE" field="title" maxLen={60} />
            <Field label="DESCRIPTION" field="description" maxLen={160} multiline />
            <Field label="URL" field="url" />
            <Field label="OG IMAGE URL" field="image" />
            <Field label="SITE NAME" field="siteName" />
            <Field label="AUTHOR" field="author" />
            <Field label="KEYWORDS" field="keywords" multiline />

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label>OG TYPE</Label>
                <select value={state.type} onChange={e => update({ type: e.target.value })} className="w-full bg-muted border-2 border-border px-2 py-1.5 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground">
                  {["website", "article", "product", "profile", "book", "music.song", "video.movie"].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <Label>TWITTER CARD</Label>
                <select value={state.twitterCard} onChange={e => update({ twitterCard: e.target.value })} className="w-full bg-muted border-2 border-border px-2 py-1.5 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground">
                  {["summary", "summary_large_image", "app", "player"].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>

            <Field label="TWITTER @HANDLE" field="twitterSite" />
            <Field label="CANONICAL URL" field="canonical" />
            <Field label="THEME COLOR" field="themeColor" />
            <Field label="ROBOTS" field="robots" />

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => setState(p.state)} className="border-2 border-border px-2 py-2 text-[9px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors text-left">{p.name}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-6">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-3">SEO SCORE</span>
              <div className="grid grid-cols-2 gap-3">
                <div className={`border-2 p-3 ${titleOk ? "border-green-500/30" : "border-red-500/30"}`}>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">TITLE</div>
                  <div className={`text-sm font-bold ${titleOk ? "text-green-400" : "text-red-400"}`}>{titleLength} chars {titleOk ? "✓" : titleLength < 30 ? "(too short)" : "(too long)"}</div>
                </div>
                <div className={`border-2 p-3 ${descOk ? "border-green-500/30" : "border-red-500/30"}`}>
                  <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">DESCRIPTION</div>
                  <div className={`text-sm font-bold ${descOk ? "text-green-400" : "text-red-400"}`}>{descLength} chars {descOk ? "✓" : descLength < 120 ? "(too short)" : "(too long)"}</div>
                </div>
              </div>
            </div>

            <div className="border-b-2 border-border p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-widest text-accent">GOOGLE PREVIEW</span>
              </div>
              <div className="border-2 border-border p-4 bg-white">
                <a href="#" className="text-blue-600 text-lg font-normal hover:underline" style={{ fontFamily: "Arial, sans-serif" }}>{state.title || "Page Title"}</a>
                <div className="text-green-700 text-sm" style={{ fontFamily: "Arial, sans-serif" }}>{state.url || "https://example.com"}</div>
                <p className="text-gray-600 text-sm mt-1" style={{ fontFamily: "Arial, sans-serif" }}>{state.description || "Page description..."}</p>
              </div>
            </div>

            <div className="flex-1 p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-widest text-accent">HTML OUTPUT</span>
                <div className="flex gap-2">
                  <Button variant="ghost" size="sm" onClick={() => { copyToClipboard(metaHtml); toast.success("HTML copied"); }}><Copy className="w-3 h-3 mr-1" /> HTML</Button>
                  <Button variant="ghost" size="sm" onClick={() => { copyToClipboard(nextHead); toast.success("Next.js copied"); }}><Copy className="w-3 h-3 mr-1" /> NEXT.JS</Button>
                </div>
              </div>
              <pre className="bg-muted border-2 border-border p-4 text-xs font-mono overflow-auto max-h-[300px] whitespace-pre-wrap text-foreground/80">{metaHtml}</pre>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
