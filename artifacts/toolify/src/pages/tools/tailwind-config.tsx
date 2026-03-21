import { useState, useMemo, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard, downloadFile } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Download } from "lucide-react";

type DarkMode = "class" | "media" | "selector";

interface TailwindConfig {
  darkMode: DarkMode;
  prefix: string;
  content: string[];
  colors: { name: string; value: string }[];
  fontFamilies: { name: string; value: string }[];
  breakpoints: { name: string; value: string }[];
  spacing: { name: string; value: string }[];
  borderRadius: { name: string; value: string }[];
  plugins: string[];
}

const DEFAULT_CONFIG: TailwindConfig = {
  darkMode: "class",
  prefix: "",
  content: ["./src/**/*.{js,ts,jsx,tsx}", "./index.html"],
  colors: [
    { name: "primary", value: "#3B82F6" },
    { name: "secondary", value: "#6366F1" },
    { name: "accent", value: "#F59E0B" },
    { name: "success", value: "#10B981" },
    { name: "danger", value: "#EF4444" },
  ],
  fontFamilies: [
    { name: "sans", value: "Inter, system-ui, sans-serif" },
    { name: "mono", value: "JetBrains Mono, monospace" },
  ],
  breakpoints: [
    { name: "xs", value: "480px" },
    { name: "sm", value: "640px" },
    { name: "md", value: "768px" },
    { name: "lg", value: "1024px" },
    { name: "xl", value: "1280px" },
    { name: "2xl", value: "1536px" },
  ],
  spacing: [],
  borderRadius: [],
  plugins: [],
};

const AVAILABLE_PLUGINS = ["@tailwindcss/typography", "@tailwindcss/forms", "@tailwindcss/aspect-ratio", "@tailwindcss/container-queries"];

const PRESETS = [
  { name: "DEFAULT", config: { ...DEFAULT_CONFIG } },
  {
    name: "MINIMAL",
    config: { ...DEFAULT_CONFIG, colors: [{ name: "primary", value: "#000000" }, { name: "accent", value: "#3B82F6" }], fontFamilies: [{ name: "sans", value: "system-ui, sans-serif" }], breakpoints: [{ name: "sm", value: "640px" }, { name: "lg", value: "1024px" }] },
  },
  {
    name: "DASHBOARD",
    config: { ...DEFAULT_CONFIG, plugins: ["@tailwindcss/forms", "@tailwindcss/typography"], colors: [{ name: "primary", value: "#6366F1" }, { name: "secondary", value: "#8B5CF6" }, { name: "accent", value: "#EC4899" }, { name: "surface", value: "#1E1B4B" }, { name: "muted", value: "#4338CA" }] },
  },
  {
    name: "LANDING PAGE",
    config: { ...DEFAULT_CONFIG, plugins: ["@tailwindcss/typography"], colors: [{ name: "primary", value: "#0F172A" }, { name: "accent", value: "#38BDF8" }, { name: "highlight", value: "#FACC15" }], fontFamilies: [{ name: "display", value: "Playfair Display, serif" }, { name: "body", value: "Inter, sans-serif" }] },
  },
  {
    name: "E-COMMERCE",
    config: { ...DEFAULT_CONFIG, plugins: ["@tailwindcss/forms", "@tailwindcss/aspect-ratio"], colors: [{ name: "brand", value: "#1A1A2E" }, { name: "accent", value: "#E94560" }, { name: "bg", value: "#F8F9FA" }, { name: "success", value: "#16A34A" }, { name: "warning", value: "#EAB308" }] },
  },
  {
    name: "BRUTALIST",
    config: { ...DEFAULT_CONFIG, darkMode: "class" as DarkMode, colors: [{ name: "bg", value: "#09090B" }, { name: "fg", value: "#FAFAFA" }, { name: "accent", value: "#DFE104" }, { name: "muted", value: "#27272A" }, { name: "border", value: "#3F3F46" }], fontFamilies: [{ name: "sans", value: "Space Grotesk, sans-serif" }, { name: "mono", value: "JetBrains Mono, monospace" }], borderRadius: [{ name: "none", value: "0px" }, { name: "DEFAULT", value: "0px" }] },
  },
];

export default function TailwindConfig() {
  const [config, setConfig] = useState<TailwindConfig>({ ...DEFAULT_CONFIG });

  const output = useMemo(() => {
    const lines: string[] = ["/** @type {import('tailwindcss').Config} */", "export default {"];
    if (config.darkMode !== "media") lines.push(`  darkMode: "${config.darkMode}",`);
    if (config.prefix) lines.push(`  prefix: "${config.prefix}",`);

    lines.push("  content: [");
    for (const c of config.content) lines.push(`    "${c}",`);
    lines.push("  ],");

    lines.push("  theme: {");
    lines.push("    extend: {");

    if (config.colors.length) {
      lines.push("      colors: {");
      for (const c of config.colors) lines.push(`        "${c.name}": "${c.value}",`);
      lines.push("      },");
    }

    if (config.fontFamilies.length) {
      lines.push("      fontFamily: {");
      for (const f of config.fontFamilies) lines.push(`        "${f.name}": ["${f.value.split(",").map((s) => s.trim()).join('", "')}"],`);
      lines.push("      },");
    }

    if (config.breakpoints.length) {
      lines.push("      screens: {");
      for (const b of config.breakpoints) lines.push(`        "${b.name}": "${b.value}",`);
      lines.push("      },");
    }

    if (config.spacing.length) {
      lines.push("      spacing: {");
      for (const s of config.spacing) lines.push(`        "${s.name}": "${s.value}",`);
      lines.push("      },");
    }

    if (config.borderRadius.length) {
      lines.push("      borderRadius: {");
      for (const r of config.borderRadius) lines.push(`        "${r.name}": "${r.value}",`);
      lines.push("      },");
    }

    lines.push("    },");
    lines.push("  },");

    if (config.plugins.length) {
      lines.push("  plugins: [");
      for (const p of config.plugins) lines.push(`    require("${p}"),`);
      lines.push("  ],");
    }

    lines.push("};");
    return lines.join("\n");
  }, [config]);

  const updateColors = (idx: number, field: "name" | "value", val: string) => {
    const next = [...config.colors];
    next[idx] = { ...next[idx], [field]: val };
    setConfig({ ...config, colors: next });
  };

  const applyPreset = useCallback((p: typeof PRESETS[0]) => {
    setConfig(JSON.parse(JSON.stringify(p.config)));
  }, []);

  return (
    <>
      <Navbar />
      <ToolLayout id="tailwind-config">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-3 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>DARK MODE</Label>
              <div className="flex gap-1 mt-1">
                {(["class", "media", "selector"] as DarkMode[]).map((m) => (
                  <button key={m} onClick={() => setConfig({ ...config, darkMode: m })} aria-pressed={config.darkMode === m} className={`flex-1 border-2 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${config.darkMode === m ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{m}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>PREFIX (OPTIONAL)</Label>
              <input value={config.prefix} onChange={(e) => setConfig({ ...config, prefix: e.target.value })} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" placeholder="tw-" />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Label>COLORS — {config.colors.length}</Label>
                <button onClick={() => setConfig({ ...config, colors: [...config.colors, { name: "new", value: "#808080" }] })} className="text-[9px] font-bold text-accent hover:underline">+ ADD</button>
              </div>
              <div className="space-y-1 mt-1">
                {config.colors.map((c, i) => (
                  <div key={i} className="flex gap-1 items-center">
                    <input type="color" value={c.value} onChange={(e) => updateColors(i, "value", e.target.value)} className="w-6 h-6 border-2 border-border cursor-pointer bg-transparent" />
                    <input value={c.name} onChange={(e) => updateColors(i, "name", e.target.value)} className="w-20 bg-muted border-2 border-border px-1.5 py-0.5 text-[9px] font-mono focus:outline-none focus:border-accent text-foreground" />
                    <input value={c.value} onChange={(e) => updateColors(i, "value", e.target.value)} className="flex-1 bg-muted border-2 border-border px-1.5 py-0.5 text-[9px] font-mono focus:outline-none focus:border-accent text-foreground" />
                    <button onClick={() => setConfig({ ...config, colors: config.colors.filter((_, j) => j !== i) })} aria-label="Remove color" className="text-muted-foreground hover:text-red-400"><span className="text-xs">×</span></button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Label>FONTS — {config.fontFamilies.length}</Label>
                <button onClick={() => setConfig({ ...config, fontFamilies: [...config.fontFamilies, { name: "custom", value: "sans-serif" }] })} className="text-[9px] font-bold text-accent hover:underline">+ ADD</button>
              </div>
              <div className="space-y-1 mt-1">
                {config.fontFamilies.map((f, i) => (
                  <div key={i} className="flex gap-1 items-center">
                    <input value={f.name} onChange={(e) => { const next = [...config.fontFamilies]; next[i] = { ...next[i], name: e.target.value }; setConfig({ ...config, fontFamilies: next }); }} className="w-16 bg-muted border-2 border-border px-1.5 py-0.5 text-[9px] font-mono focus:outline-none focus:border-accent text-foreground" />
                    <input value={f.value} onChange={(e) => { const next = [...config.fontFamilies]; next[i] = { ...next[i], value: e.target.value }; setConfig({ ...config, fontFamilies: next }); }} className="flex-1 bg-muted border-2 border-border px-1.5 py-0.5 text-[9px] font-mono focus:outline-none focus:border-accent text-foreground" />
                    <button onClick={() => setConfig({ ...config, fontFamilies: config.fontFamilies.filter((_, j) => j !== i) })} aria-label="Remove font" className="text-muted-foreground hover:text-red-400"><span className="text-xs">×</span></button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Label>PLUGINS</Label>
              <div className="grid grid-cols-2 gap-1 mt-1">
                {AVAILABLE_PLUGINS.map((p) => {
                  const active = config.plugins.includes(p);
                  return (
                    <button key={p} onClick={() => setConfig({ ...config, plugins: active ? config.plugins.filter((x) => x !== p) : [...config.plugins, p] })} aria-pressed={active} className={`border-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${active ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{p.replace("@tailwindcss/", "")}</button>
                  );
                })}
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
              <Button onClick={() => { downloadFile(output, "tailwind.config.js", "text/javascript"); toast.success("Downloaded"); }} className="flex-1 gap-1"><Download className="w-3.5 h-3.5" />DOWNLOAD</Button>
              <Button variant="outline" onClick={() => { copyToClipboard(output); toast.success("Copied"); }}><Copy className="w-3.5 h-3.5" /></Button>
              <Button variant="outline" onClick={() => setConfig({ ...DEFAULT_CONFIG })}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>TAILWIND.CONFIG.JS</Label>
              <span className="text-[9px] font-mono text-muted-foreground">{output.split("\n").length} LINES • {config.colors.length} COLORS • {config.plugins.length} PLUGINS</span>
            </div>
            <div className="flex-1 border-2 border-border overflow-y-auto">
              <pre className="p-3 text-xs font-mono text-foreground whitespace-pre leading-relaxed">{output}</pre>
            </div>

            {config.colors.length > 0 && (
              <div className="mt-4">
                <Label>COLOR PALETTE PREVIEW</Label>
                <div className="flex h-12 border-2 border-border mt-1">
                  {config.colors.map((c, i) => (
                    <div key={i} className="flex-1 flex items-end justify-center pb-1" style={{ backgroundColor: c.value }}>
                      <span className="text-[7px] font-bold uppercase tracking-widest bg-black/50 px-1 text-white">{c.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
