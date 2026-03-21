import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

const CSS_TO_TW: Record<string, (v: string) => string> = {
  "display": v => ({ "flex": "flex", "grid": "grid", "block": "block", "inline": "inline", "inline-block": "inline-block", "inline-flex": "inline-flex", "none": "hidden", "contents": "contents" }[v] || `[display:${v}]`),
  "position": v => ({ "relative": "relative", "absolute": "absolute", "fixed": "fixed", "sticky": "sticky", "static": "static" }[v] || ""),
  "overflow": v => `overflow-${v}`,
  "overflow-x": v => `overflow-x-${v}`,
  "overflow-y": v => `overflow-y-${v}`,
  "cursor": v => `cursor-${v}`,
  "pointer-events": v => `pointer-events-${v}`,
  "visibility": v => v === "hidden" ? "invisible" : "visible",
  "opacity": v => `opacity-[${v}]`,
  "z-index": v => `z-[${v}]`,
  "flex-direction": v => ({ "row": "flex-row", "column": "flex-col", "row-reverse": "flex-row-reverse", "column-reverse": "flex-col-reverse" }[v] || ""),
  "flex-wrap": v => ({ "wrap": "flex-wrap", "nowrap": "flex-nowrap", "wrap-reverse": "flex-wrap-reverse" }[v] || ""),
  "justify-content": v => ({ "flex-start": "justify-start", "flex-end": "justify-end", "center": "justify-center", "space-between": "justify-between", "space-around": "justify-around", "space-evenly": "justify-evenly" }[v] || `justify-${v}`),
  "align-items": v => ({ "flex-start": "items-start", "flex-end": "items-end", "center": "items-center", "stretch": "items-stretch", "baseline": "items-baseline" }[v] || `items-${v}`),
  "align-self": v => ({ "auto": "self-auto", "flex-start": "self-start", "flex-end": "self-end", "center": "self-center", "stretch": "self-stretch" }[v] || `self-${v}`),
  "flex": v => ({ "1": "flex-1", "auto": "flex-auto", "none": "flex-none", "initial": "flex-initial" }[v] || `flex-[${v}]`),
  "flex-grow": v => v === "0" ? "grow-0" : "grow",
  "flex-shrink": v => v === "0" ? "shrink-0" : "shrink",
  "gap": v => `gap-[${v}]`,
  "row-gap": v => `gap-y-[${v}]`,
  "column-gap": v => `gap-x-[${v}]`,
  "width": v => v === "100%" ? "w-full" : v === "auto" ? "w-auto" : v === "fit-content" ? "w-fit" : `w-[${v}]`,
  "min-width": v => v === "100%" ? "min-w-full" : `min-w-[${v}]`,
  "max-width": v => v === "100%" ? "max-w-full" : v === "none" ? "max-w-none" : `max-w-[${v}]`,
  "height": v => v === "100%" ? "h-full" : v === "auto" ? "h-auto" : v === "100vh" ? "h-screen" : `h-[${v}]`,
  "min-height": v => v === "100vh" ? "min-h-screen" : `min-h-[${v}]`,
  "max-height": v => `max-h-[${v}]`,
  "padding": v => `p-[${v}]`,
  "padding-top": v => `pt-[${v}]`,
  "padding-right": v => `pr-[${v}]`,
  "padding-bottom": v => `pb-[${v}]`,
  "padding-left": v => `pl-[${v}]`,
  "margin": v => v === "auto" ? "m-auto" : `m-[${v}]`,
  "margin-top": v => v === "auto" ? "mt-auto" : `mt-[${v}]`,
  "margin-right": v => v === "auto" ? "mr-auto" : `mr-[${v}]`,
  "margin-bottom": v => v === "auto" ? "mb-auto" : `mb-[${v}]`,
  "margin-left": v => v === "auto" ? "ml-auto" : `ml-[${v}]`,
  "font-size": v => `text-[${v}]`,
  "font-weight": v => ({ "100": "font-thin", "200": "font-extralight", "300": "font-light", "400": "font-normal", "500": "font-medium", "600": "font-semibold", "700": "font-bold", "800": "font-extrabold", "900": "font-black", "bold": "font-bold", "normal": "font-normal" }[v] || `font-[${v}]`),
  "font-style": v => v === "italic" ? "italic" : "not-italic",
  "text-align": v => `text-${v}`,
  "text-decoration": v => ({ "underline": "underline", "line-through": "line-through", "none": "no-underline", "overline": "overline" }[v] || ""),
  "text-transform": v => ({ "uppercase": "uppercase", "lowercase": "lowercase", "capitalize": "capitalize", "none": "normal-case" }[v] || ""),
  "letter-spacing": v => `tracking-[${v}]`,
  "line-height": v => `leading-[${v}]`,
  "white-space": v => ({ "nowrap": "whitespace-nowrap", "pre": "whitespace-pre", "pre-wrap": "whitespace-pre-wrap", "normal": "whitespace-normal" }[v] || `whitespace-${v}`),
  "word-break": v => v === "break-all" ? "break-all" : v === "break-word" ? "break-words" : "",
  "color": v => `text-[${v}]`,
  "background-color": v => `bg-[${v}]`,
  "background": v => v.includes("gradient") ? `bg-[${v}]` : `bg-[${v}]`,
  "border": v => `border-[${v}]`,
  "border-width": v => v === "0" ? "border-0" : `border-[${v}]`,
  "border-color": v => `border-[${v}]`,
  "border-style": v => `border-${v}`,
  "border-radius": v => v === "0" || v === "0px" ? "rounded-none" : v === "9999px" || v === "50%" ? "rounded-full" : `rounded-[${v}]`,
  "box-shadow": v => v === "none" ? "shadow-none" : `shadow-[${v.replace(/\s+/g, "_")}]`,
  "outline": v => v === "none" ? "outline-none" : `outline-[${v}]`,
  "transform": v => `[transform:${v}]`,
  "transition": v => `[transition:${v}]`,
  "animation": v => `[animation:${v}]`,
  "top": v => `top-[${v}]`,
  "right": v => `right-[${v}]`,
  "bottom": v => `bottom-[${v}]`,
  "left": v => `left-[${v}]`,
  "list-style-type": v => `list-${v}`,
  "object-fit": v => `object-${v}`,
  "object-position": v => `object-${v}`,
  "aspect-ratio": v => `aspect-[${v.replace("/", "/")}]`,
  "grid-template-columns": v => `grid-cols-[${v.replace(/\s+/g, "_")}]`,
  "grid-template-rows": v => `grid-rows-[${v.replace(/\s+/g, "_")}]`,
};

function convertCSS(css: string): { classes: string; details: { prop: string; value: string; tw: string; converted: boolean }[] } {
  const details: { prop: string; value: string; tw: string; converted: boolean }[] = [];
  const lines = css.replace(/\{[^}]*\}/g, m => m).split(/[;\n]/).map(l => l.trim()).filter(l => l && !l.startsWith("{") && !l.startsWith("}") && !l.startsWith("/*") && !l.startsWith("//") && !l.startsWith(".") && !l.startsWith("#") && !l.startsWith("@"));

  for (const line of lines) {
    const clean = line.replace(/[{}]/g, "").trim();
    const colonIdx = clean.indexOf(":");
    if (colonIdx === -1) continue;
    const prop = clean.slice(0, colonIdx).trim().toLowerCase();
    const value = clean.slice(colonIdx + 1).trim().replace(/;$/, "").trim();
    if (!prop || !value) continue;

    const converter = CSS_TO_TW[prop];
    if (converter) {
      const tw = converter(value);
      details.push({ prop, value, tw, converted: !!tw });
    } else {
      details.push({ prop, value, tw: `[${prop}:${value}]`, converted: false });
    }
  }

  return { classes: details.map(d => d.tw).filter(Boolean).join(" "), details };
}

const SAMPLE = `display: flex;
flex-direction: column;
align-items: center;
justify-content: center;
padding: 2rem;
gap: 1rem;
width: 100%;
max-width: 600px;
margin: 0 auto;
background-color: #09090B;
color: #FAFAFA;
border: 2px solid #3F3F46;
font-size: 16px;
font-weight: 700;
text-transform: uppercase;
letter-spacing: 0.05em;
line-height: 1.5;`;

const PRESETS = [
  { name: "CARD", css: "display: flex;\nflex-direction: column;\npadding: 1.5rem;\nborder: 1px solid #e5e7eb;\nborder-radius: 8px;\nbackground-color: #ffffff;\nbox-shadow: 0 1px 3px rgba(0,0,0,0.1);" },
  { name: "CENTER", css: "display: flex;\nalign-items: center;\njustify-content: center;\nmin-height: 100vh;" },
  { name: "NAV", css: "display: flex;\nalign-items: center;\njustify-content: space-between;\npadding: 1rem 2rem;\nposition: sticky;\ntop: 0;\nz-index: 50;\nbackground-color: #ffffff;\nborder-bottom: 1px solid #e5e7eb;" },
  { name: "GRID", css: "display: grid;\ngrid-template-columns: repeat(3, 1fr);\ngap: 1.5rem;\npadding: 2rem;" },
  { name: "BUTTON", css: "display: inline-flex;\nalign-items: center;\njustify-content: center;\npadding: 0.5rem 1rem;\nfont-weight: 600;\nfont-size: 0.875rem;\nborder-radius: 6px;\ncursor: pointer;\nbackground-color: #3b82f6;\ncolor: #ffffff;" },
  { name: "TEXT", css: "font-size: 3rem;\nfont-weight: 900;\ntext-transform: uppercase;\nletter-spacing: -0.05em;\nline-height: 1;\ncolor: #111827;" },
];

export default function TailwindConvert() {
  const [css, setCss] = useState(SAMPLE);

  const result = useMemo(() => convertCSS(css), [css]);

  const converted = result.details.filter(d => d.converted).length;
  const total = result.details.length;

  return (
    <>
      <Navbar />
      <ToolLayout id="tailwind-convert">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-border">
          <div className="bg-background border-2 border-border flex flex-col min-h-[500px]">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">CSS INPUT</span>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" onClick={() => setCss(SAMPLE)}>SAMPLE</Button>
                <Button variant="ghost" size="sm" onClick={() => setCss("")}><RotateCcw className="w-3 h-3 mr-1" /> CLEAR</Button>
              </div>
            </div>
            <textarea value={css} onChange={e => setCss(e.target.value)} className="flex-1 bg-transparent p-4 font-mono text-sm resize-none focus:outline-none text-foreground min-h-[200px]" spellCheck={false} placeholder="Paste your CSS properties here..." />
            <div className="border-t-2 border-border p-3">
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => setCss(p.css)} className="border-2 border-border px-2 py-1.5 text-[9px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{p.name}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-background border-2 border-border flex flex-col min-h-[500px]">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">TAILWIND OUTPUT</span>
              <Button variant="ghost" size="sm" onClick={() => { copyToClipboard(result.classes); toast.success("Classes copied"); }}><Copy className="w-3 h-3 mr-1" /> COPY</Button>
            </div>

            <div className="border-b-2 border-border p-4">
              <pre className="bg-accent/10 border-2 border-accent/30 p-3 text-sm font-mono break-all whitespace-pre-wrap text-accent">{result.classes || "..."}</pre>
            </div>

            <div className="border-b-2 border-border p-4 flex gap-3 text-xs font-mono">
              <span className="text-green-400">{converted} converted</span>
              <span className="text-muted-foreground">{total - converted} arbitrary</span>
              <span className="text-foreground/50">{total} total</span>
            </div>

            <div className="flex-1 p-4 overflow-auto">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">CONVERSION DETAILS</span>
              <div className="space-y-0 divide-y divide-border">
                {result.details.map((d, i) => (
                  <div key={i} className="flex items-center py-2 gap-2 text-xs">
                    <span className={`w-3 h-3 shrink-0 ${d.converted ? "bg-green-400/20 border border-green-400" : "bg-yellow-400/20 border border-yellow-400"}`} />
                    <span className="font-mono text-muted-foreground w-40 shrink-0">{d.prop}: {d.value}</span>
                    <span className="font-mono text-accent">→</span>
                    <span className="font-mono text-foreground">{d.tw}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
