import { useState, useMemo, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard, downloadFile } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Download } from "lucide-react";

type Format = "json" | "js" | "yaml";
type TrailingComma = "all" | "es5" | "none";
type EndOfLine = "lf" | "crlf" | "cr" | "auto";
type QuoteProps = "as-needed" | "consistent" | "preserve";
type ArrowParens = "always" | "avoid";
type ProseWrap = "always" | "never" | "preserve";
type HtmlWhitespaceSensitivity = "css" | "strict" | "ignore";

interface PrettierConfig {
  printWidth: number;
  tabWidth: number;
  useTabs: boolean;
  semi: boolean;
  singleQuote: boolean;
  jsxSingleQuote: boolean;
  trailingComma: TrailingComma;
  bracketSpacing: boolean;
  bracketSameLine: boolean;
  arrowParens: ArrowParens;
  proseWrap: ProseWrap;
  htmlWhitespaceSensitivity: HtmlWhitespaceSensitivity;
  endOfLine: EndOfLine;
  quoteProps: QuoteProps;
  singleAttributePerLine: boolean;
}

const DEFAULT: PrettierConfig = {
  printWidth: 80, tabWidth: 2, useTabs: false, semi: true, singleQuote: false,
  jsxSingleQuote: false, trailingComma: "all", bracketSpacing: true,
  bracketSameLine: false, arrowParens: "always", proseWrap: "preserve",
  htmlWhitespaceSensitivity: "css", endOfLine: "lf", quoteProps: "as-needed",
  singleAttributePerLine: false,
};

const PRESETS: { name: string; config: PrettierConfig }[] = [
  { name: "DEFAULT", config: { ...DEFAULT } },
  { name: "AIRBNB", config: { ...DEFAULT, singleQuote: true, trailingComma: "all", printWidth: 100, arrowParens: "always" } },
  { name: "GOOGLE", config: { ...DEFAULT, singleQuote: true, trailingComma: "all", printWidth: 80, bracketSpacing: false } },
  { name: "STANDARD", config: { ...DEFAULT, semi: false, singleQuote: true, trailingComma: "none" } },
  { name: "COMPACT", config: { ...DEFAULT, printWidth: 120, tabWidth: 4, singleQuote: true, semi: false } },
  { name: "READABLE", config: { ...DEFAULT, printWidth: 100, singleQuote: true, singleAttributePerLine: true, bracketSameLine: false } },
  { name: "TABS", config: { ...DEFAULT, useTabs: true, tabWidth: 4, singleQuote: true } },
  { name: "MINIMAL", config: { ...DEFAULT, semi: false, singleQuote: true, trailingComma: "none", arrowParens: "avoid", bracketSameLine: true } },
];

const SAMPLE_CODE = `import React, { useState, useEffect } from "react"

const UserProfile = ({ userId, onUpdate }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchUser(userId).then((data) => {
      setUser(data)
      setLoading(false)
    })
  }, [userId])

  if (loading) return <div>Loading...</div>

  return (
    <div className="profile">
      <h1>{user.name}</h1>
      <p>{user.email}</p>
      <button onClick={() => onUpdate(user)}>Update</button>
    </div>
  )
}

export default UserProfile`;

function formatPreview(code: string, config: PrettierConfig): string {
  let result = code;
  if (config.semi) {
    result = result.replace(/^((?:import|const|let|var|return|export).*[^;{(,>])$/gm, "$1;");
  }
  if (config.singleQuote) {
    result = result.replace(/"([^"]*?)"/g, "'$1'");
  }
  const indentStr = config.useTabs ? "\t" : " ".repeat(config.tabWidth);
  result = result.replace(/^( +)/gm, (match) => {
    const spaces = match.length;
    const indentLevel = Math.round(spaces / 2);
    return indentStr.repeat(indentLevel);
  });
  return result;
}

export default function PrettierConfig() {
  const [config, setConfig] = useState<PrettierConfig>({ ...DEFAULT });
  const [format, setFormat] = useState<Format>("json");

  const output = useMemo(() => {
    const obj: Record<string, unknown> = {};
    if (config.printWidth !== 80) obj.printWidth = config.printWidth;
    if (config.tabWidth !== 2) obj.tabWidth = config.tabWidth;
    if (config.useTabs) obj.useTabs = config.useTabs;
    if (!config.semi) obj.semi = config.semi;
    if (config.singleQuote) obj.singleQuote = config.singleQuote;
    if (config.jsxSingleQuote) obj.jsxSingleQuote = config.jsxSingleQuote;
    if (config.trailingComma !== "all") obj.trailingComma = config.trailingComma;
    if (!config.bracketSpacing) obj.bracketSpacing = config.bracketSpacing;
    if (config.bracketSameLine) obj.bracketSameLine = config.bracketSameLine;
    if (config.arrowParens !== "always") obj.arrowParens = config.arrowParens;
    if (config.proseWrap !== "preserve") obj.proseWrap = config.proseWrap;
    if (config.htmlWhitespaceSensitivity !== "css") obj.htmlWhitespaceSensitivity = config.htmlWhitespaceSensitivity;
    if (config.endOfLine !== "lf") obj.endOfLine = config.endOfLine;
    if (config.quoteProps !== "as-needed") obj.quoteProps = config.quoteProps;
    if (config.singleAttributePerLine) obj.singleAttributePerLine = config.singleAttributePerLine;

    if (Object.keys(obj).length === 0) {
      obj.printWidth = config.printWidth;
      obj.tabWidth = config.tabWidth;
      obj.semi = config.semi;
      obj.singleQuote = config.singleQuote;
      obj.trailingComma = config.trailingComma;
    }

    if (format === "json") return JSON.stringify(obj, null, 2);
    if (format === "js") return `module.exports = ${JSON.stringify(obj, null, 2)};`;
    return Object.entries(obj).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join("\n");
  }, [config, format]);

  const preview = useMemo(() => formatPreview(SAMPLE_CODE, config), [config]);

  const Toggle = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) => (
    <button onClick={() => onChange(!checked)} aria-pressed={checked} className={`border-2 px-2 py-1.5 text-[7px] font-bold uppercase tracking-widest transition-colors ${checked ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{label}</button>
  );

  const applyPreset = useCallback((p: typeof PRESETS[0]) => {
    setConfig(JSON.parse(JSON.stringify(p.config)));
  }, []);

  const fileName = format === "json" ? ".prettierrc" : format === "js" ? ".prettierrc.js" : ".prettierrc.yml";

  return (
    <>
      <Navbar />
      <ToolLayout id="prettier-config">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-3 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>FORMAT</Label>
              <div className="flex gap-1 mt-1">
                {(["json", "js", "yaml"] as Format[]).map((f) => (
                  <button key={f} onClick={() => setFormat(f)} aria-pressed={format === f} className={`flex-1 border-2 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${format === f ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{f}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>PRINT WIDTH — {config.printWidth}</Label>
              <div className="flex gap-1 mt-1">
                {[80, 100, 120, 140].map((n) => (
                  <button key={n} onClick={() => setConfig({ ...config, printWidth: n })} aria-pressed={config.printWidth === n} className={`flex-1 border-2 py-1 text-[8px] font-bold tracking-widest transition-colors ${config.printWidth === n ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{n}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>TAB WIDTH — {config.tabWidth}</Label>
              <div className="flex gap-1 mt-1">
                {[2, 4, 8].map((n) => (
                  <button key={n} onClick={() => setConfig({ ...config, tabWidth: n })} aria-pressed={config.tabWidth === n} className={`flex-1 border-2 py-1 text-[8px] font-bold tracking-widest transition-colors ${config.tabWidth === n ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{n}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>FORMATTING</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                <Toggle label="SEMICOLONS" checked={config.semi} onChange={(v) => setConfig({ ...config, semi: v })} />
                <Toggle label="SINGLE QUOTES" checked={config.singleQuote} onChange={(v) => setConfig({ ...config, singleQuote: v })} />
                <Toggle label="JSX SINGLE Q" checked={config.jsxSingleQuote} onChange={(v) => setConfig({ ...config, jsxSingleQuote: v })} />
                <Toggle label="USE TABS" checked={config.useTabs} onChange={(v) => setConfig({ ...config, useTabs: v })} />
                <Toggle label="BRACKET SPACING" checked={config.bracketSpacing} onChange={(v) => setConfig({ ...config, bracketSpacing: v })} />
                <Toggle label="BRACKET SAME LINE" checked={config.bracketSameLine} onChange={(v) => setConfig({ ...config, bracketSameLine: v })} />
                <Toggle label="SINGLE ATTR/LINE" checked={config.singleAttributePerLine} onChange={(v) => setConfig({ ...config, singleAttributePerLine: v })} />
              </div>
            </div>

            <div>
              <Label>TRAILING COMMA</Label>
              <div className="flex gap-1 mt-1">
                {(["all", "es5", "none"] as TrailingComma[]).map((t) => (
                  <button key={t} onClick={() => setConfig({ ...config, trailingComma: t })} aria-pressed={config.trailingComma === t} className={`flex-1 border-2 py-1 text-[8px] font-bold uppercase tracking-widest transition-colors ${config.trailingComma === t ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{t}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>ARROW PARENS</Label>
              <div className="flex gap-1 mt-1">
                {(["always", "avoid"] as ArrowParens[]).map((a) => (
                  <button key={a} onClick={() => setConfig({ ...config, arrowParens: a })} aria-pressed={config.arrowParens === a} className={`flex-1 border-2 py-1 text-[8px] font-bold uppercase tracking-widest transition-colors ${config.arrowParens === a ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{a}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>END OF LINE</Label>
              <div className="flex gap-1 mt-1">
                {(["lf", "crlf", "cr", "auto"] as EndOfLine[]).map((e) => (
                  <button key={e} onClick={() => setConfig({ ...config, endOfLine: e })} aria-pressed={config.endOfLine === e} className={`flex-1 border-2 py-1 text-[8px] font-bold uppercase tracking-widest transition-colors ${config.endOfLine === e ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{e}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-4 gap-1 mt-1">
                {PRESETS.map((p) => (
                  <button key={p.name} onClick={() => applyPreset(p)} className="border-2 border-border px-1 py-1 text-[6px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-1">
              <Button onClick={() => { downloadFile(output, fileName, "text/plain"); toast.success("Downloaded"); }} className="flex-1 gap-1"><Download className="w-3.5 h-3.5" />DOWNLOAD</Button>
              <Button variant="outline" onClick={() => { copyToClipboard(output); toast.success("Copied"); }}><Copy className="w-3.5 h-3.5" /></Button>
              <Button variant="outline" onClick={() => setConfig({ ...DEFAULT })}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>{fileName.toUpperCase()}</Label>
              <span className="text-[9px] font-mono text-muted-foreground">{output.split("\n").length} LINES</span>
            </div>
            <div className="border-2 border-border overflow-y-auto mb-4" style={{ maxHeight: "30%" }}>
              <pre className="p-3 text-xs font-mono text-foreground whitespace-pre leading-relaxed">{output}</pre>
            </div>

            <Label className="mb-1">CODE PREVIEW</Label>
            <div className="flex-1 border-2 border-border overflow-y-auto">
              <pre className="p-3 text-xs font-mono text-foreground whitespace-pre leading-relaxed">{preview}</pre>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
