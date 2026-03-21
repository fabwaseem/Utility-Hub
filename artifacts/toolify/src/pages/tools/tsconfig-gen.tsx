import { useState, useMemo, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard, downloadFile } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Download } from "lucide-react";

type Module = "commonjs" | "es2015" | "es2020" | "es2022" | "esnext" | "node16" | "nodenext" | "preserve";
type Target = "es5" | "es6" | "es2015" | "es2017" | "es2020" | "es2022" | "esnext";
type ModuleResolution = "node" | "node16" | "nodenext" | "bundler" | "classic";
type Jsx = "react" | "react-jsx" | "react-jsxdev" | "preserve" | "react-native";

interface TsConfig {
  target: Target;
  module: Module;
  moduleResolution: ModuleResolution;
  jsx: Jsx | "";
  lib: string[];
  outDir: string;
  rootDir: string;
  strict: boolean;
  strictNullChecks: boolean;
  noImplicitAny: boolean;
  noImplicitReturns: boolean;
  noUnusedLocals: boolean;
  noUnusedParameters: boolean;
  esModuleInterop: boolean;
  allowSyntheticDefaultImports: boolean;
  skipLibCheck: boolean;
  forceConsistentCasingInFileNames: boolean;
  resolveJsonModule: boolean;
  declaration: boolean;
  declarationMap: boolean;
  sourceMap: boolean;
  composite: boolean;
  incremental: boolean;
  isolatedModules: boolean;
  noEmit: boolean;
  paths: { alias: string; path: string }[];
  include: string[];
  exclude: string[];
  baseUrl: string;
}

const TARGETS: Target[] = ["es5", "es6", "es2015", "es2017", "es2020", "es2022", "esnext"];
const MODULES: Module[] = ["commonjs", "es2015", "es2020", "es2022", "esnext", "node16", "nodenext", "preserve"];
const MODULE_RESOLUTIONS: ModuleResolution[] = ["node", "node16", "nodenext", "bundler", "classic"];
const JSXS: (Jsx | "")[] = ["", "react", "react-jsx", "react-jsxdev", "preserve", "react-native"];
const LIBS = ["es2015", "es2017", "es2020", "es2022", "esnext", "dom", "dom.iterable", "webworker", "scripthost"];

const DEFAULT: TsConfig = {
  target: "es2022", module: "esnext", moduleResolution: "bundler", jsx: "react-jsx",
  lib: ["es2022", "dom", "dom.iterable"], outDir: "./dist", rootDir: "./src",
  strict: true, strictNullChecks: true, noImplicitAny: true, noImplicitReturns: true,
  noUnusedLocals: true, noUnusedParameters: true, esModuleInterop: true,
  allowSyntheticDefaultImports: true, skipLibCheck: true, forceConsistentCasingInFileNames: true,
  resolveJsonModule: true, declaration: false, declarationMap: false, sourceMap: true,
  composite: false, incremental: false, isolatedModules: true, noEmit: false,
  paths: [{ alias: "@/*", path: "./src/*" }], include: ["src"], exclude: ["node_modules", "dist"],
  baseUrl: ".",
};

const PRESETS: { name: string; config: TsConfig }[] = [
  { name: "REACT + VITE", config: { ...DEFAULT } },
  { name: "NEXT.JS", config: { ...DEFAULT, module: "esnext", moduleResolution: "bundler", jsx: "preserve", noEmit: true, incremental: true, isolatedModules: true, paths: [{ alias: "@/*", path: "./src/*" }], include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"], exclude: ["node_modules"] } },
  { name: "NODE.JS", config: { ...DEFAULT, jsx: "", module: "nodenext", moduleResolution: "nodenext", target: "es2022", lib: ["es2022"], declaration: true, outDir: "./dist", rootDir: "./src", paths: [] } },
  { name: "LIBRARY", config: { ...DEFAULT, jsx: "", declaration: true, declarationMap: true, composite: true, sourceMap: true, outDir: "./dist", rootDir: "./src", noEmit: false, paths: [] } },
  { name: "STRICT MAX", config: { ...DEFAULT, strict: true, strictNullChecks: true, noImplicitAny: true, noImplicitReturns: true, noUnusedLocals: true, noUnusedParameters: true } },
  { name: "MINIMAL", config: { ...DEFAULT, strict: false, strictNullChecks: false, noImplicitAny: false, noImplicitReturns: false, noUnusedLocals: false, noUnusedParameters: false, declaration: false, sourceMap: false } },
];

export default function TsConfigGen() {
  const [config, setConfig] = useState<TsConfig>({ ...DEFAULT });

  const output = useMemo(() => {
    const co: Record<string, unknown> = {};
    co.target = config.target;
    co.module = config.module;
    co.moduleResolution = config.moduleResolution;
    if (config.jsx) co.jsx = config.jsx;
    if (config.lib.length) co.lib = config.lib;
    if (config.outDir && !config.noEmit) co.outDir = config.outDir;
    if (config.rootDir) co.rootDir = config.rootDir;
    if (config.baseUrl) co.baseUrl = config.baseUrl;
    co.strict = config.strict;
    if (config.strictNullChecks !== config.strict) co.strictNullChecks = config.strictNullChecks;
    if (config.noImplicitAny !== config.strict) co.noImplicitAny = config.noImplicitAny;
    if (config.noImplicitReturns) co.noImplicitReturns = config.noImplicitReturns;
    if (config.noUnusedLocals) co.noUnusedLocals = config.noUnusedLocals;
    if (config.noUnusedParameters) co.noUnusedParameters = config.noUnusedParameters;
    co.esModuleInterop = config.esModuleInterop;
    if (config.allowSyntheticDefaultImports) co.allowSyntheticDefaultImports = config.allowSyntheticDefaultImports;
    co.skipLibCheck = config.skipLibCheck;
    co.forceConsistentCasingInFileNames = config.forceConsistentCasingInFileNames;
    if (config.resolveJsonModule) co.resolveJsonModule = config.resolveJsonModule;
    if (config.declaration) co.declaration = true;
    if (config.declarationMap) co.declarationMap = true;
    if (config.sourceMap) co.sourceMap = true;
    if (config.composite) co.composite = true;
    if (config.incremental) co.incremental = true;
    if (config.isolatedModules) co.isolatedModules = true;
    if (config.noEmit) co.noEmit = true;
    if (config.paths.length) {
      co.paths = Object.fromEntries(config.paths.filter((p) => p.alias).map((p) => [p.alias, [p.path]]));
    }
    const result: Record<string, unknown> = { compilerOptions: co };
    if (config.include.length) result.include = config.include;
    if (config.exclude.length) result.exclude = config.exclude;
    return JSON.stringify(result, null, 2);
  }, [config]);

  const Toggle = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) => (
    <button onClick={() => onChange(!checked)} aria-pressed={checked} className={`border-2 px-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${checked ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{label}</button>
  );

  const applyPreset = useCallback((p: typeof PRESETS[0]) => {
    setConfig(JSON.parse(JSON.stringify(p.config)));
  }, []);

  return (
    <>
      <Navbar />
      <ToolLayout id="tsconfig-gen">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-3 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>TARGET</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {TARGETS.map((t) => (
                  <button key={t} onClick={() => setConfig({ ...config, target: t })} aria-pressed={config.target === t} className={`border-2 px-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${config.target === t ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{t}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>MODULE</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {MODULES.map((m) => (
                  <button key={m} onClick={() => setConfig({ ...config, module: m })} aria-pressed={config.module === m} className={`border-2 px-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${config.module === m ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{m}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>MODULE RESOLUTION</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {MODULE_RESOLUTIONS.map((m) => (
                  <button key={m} onClick={() => setConfig({ ...config, moduleResolution: m })} aria-pressed={config.moduleResolution === m} className={`border-2 px-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${config.moduleResolution === m ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{m}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>JSX</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {JSXS.map((j) => (
                  <button key={j || "none"} onClick={() => setConfig({ ...config, jsx: j })} aria-pressed={config.jsx === j} className={`border-2 px-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${config.jsx === j ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{j || "NONE"}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>LIB</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {LIBS.map((l) => {
                  const active = config.lib.includes(l);
                  return <button key={l} onClick={() => setConfig({ ...config, lib: active ? config.lib.filter((x) => x !== l) : [...config.lib, l] })} aria-pressed={active} className={`border-2 px-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${active ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{l}</button>;
                })}
              </div>
            </div>

            <div>
              <Label>STRICTNESS</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                <Toggle label="STRICT" checked={config.strict} onChange={(v) => setConfig({ ...config, strict: v, strictNullChecks: v, noImplicitAny: v })} />
                <Toggle label="NULL CHECKS" checked={config.strictNullChecks} onChange={(v) => setConfig({ ...config, strictNullChecks: v })} />
                <Toggle label="NO IMPLICIT ANY" checked={config.noImplicitAny} onChange={(v) => setConfig({ ...config, noImplicitAny: v })} />
                <Toggle label="NO IMPLICIT RETURNS" checked={config.noImplicitReturns} onChange={(v) => setConfig({ ...config, noImplicitReturns: v })} />
                <Toggle label="NO UNUSED LOCALS" checked={config.noUnusedLocals} onChange={(v) => setConfig({ ...config, noUnusedLocals: v })} />
                <Toggle label="NO UNUSED PARAMS" checked={config.noUnusedParameters} onChange={(v) => setConfig({ ...config, noUnusedParameters: v })} />
              </div>
            </div>

            <div>
              <Label>EMIT & BUILD</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                <Toggle label="DECLARATION" checked={config.declaration} onChange={(v) => setConfig({ ...config, declaration: v })} />
                <Toggle label="DECL MAP" checked={config.declarationMap} onChange={(v) => setConfig({ ...config, declarationMap: v })} />
                <Toggle label="SOURCE MAP" checked={config.sourceMap} onChange={(v) => setConfig({ ...config, sourceMap: v })} />
                <Toggle label="COMPOSITE" checked={config.composite} onChange={(v) => setConfig({ ...config, composite: v })} />
                <Toggle label="INCREMENTAL" checked={config.incremental} onChange={(v) => setConfig({ ...config, incremental: v })} />
                <Toggle label="ISOLATED" checked={config.isolatedModules} onChange={(v) => setConfig({ ...config, isolatedModules: v })} />
                <Toggle label="NO EMIT" checked={config.noEmit} onChange={(v) => setConfig({ ...config, noEmit: v })} />
              </div>
            </div>

            <div>
              <Label>INTEROP</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                <Toggle label="ES INTEROP" checked={config.esModuleInterop} onChange={(v) => setConfig({ ...config, esModuleInterop: v })} />
                <Toggle label="SYNTHETIC DEFAULT" checked={config.allowSyntheticDefaultImports} onChange={(v) => setConfig({ ...config, allowSyntheticDefaultImports: v })} />
                <Toggle label="SKIP LIB CHECK" checked={config.skipLibCheck} onChange={(v) => setConfig({ ...config, skipLibCheck: v })} />
                <Toggle label="RESOLVE JSON" checked={config.resolveJsonModule} onChange={(v) => setConfig({ ...config, resolveJsonModule: v })} />
                <Toggle label="CONSISTENT CASING" checked={config.forceConsistentCasingInFileNames} onChange={(v) => setConfig({ ...config, forceConsistentCasingInFileNames: v })} />
              </div>
            </div>

            <div className="flex gap-2">
              <div className="flex-1">
                <Label>OUT DIR</Label>
                <input value={config.outDir} onChange={(e) => setConfig({ ...config, outDir: e.target.value })} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" />
              </div>
              <div className="flex-1">
                <Label>ROOT DIR</Label>
                <input value={config.rootDir} onChange={(e) => setConfig({ ...config, rootDir: e.target.value })} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" />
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
              <Button onClick={() => { downloadFile(output, "tsconfig.json", "application/json"); toast.success("Downloaded"); }} className="flex-1 gap-1"><Download className="w-3.5 h-3.5" />DOWNLOAD</Button>
              <Button variant="outline" onClick={() => { copyToClipboard(output); toast.success("Copied"); }}><Copy className="w-3.5 h-3.5" /></Button>
              <Button variant="outline" onClick={() => setConfig({ ...DEFAULT })}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>TSCONFIG.JSON</Label>
              <span className="text-[9px] font-mono text-muted-foreground">{output.split("\n").length} LINES • {new Blob([output]).size} B</span>
            </div>
            <div className="flex-1 border-2 border-border overflow-y-auto">
              <pre className="p-3 text-xs font-mono text-foreground whitespace-pre leading-relaxed">{output}</pre>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
