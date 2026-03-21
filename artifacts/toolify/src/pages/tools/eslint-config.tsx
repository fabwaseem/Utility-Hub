import { useState, useMemo, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard, downloadFile } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Download } from "lucide-react";

type Format = "json" | "js" | "yaml";
type Severity = "off" | "warn" | "error";

interface Rule {
  name: string;
  severity: Severity;
  description: string;
  category: string;
}

const DEFAULT_RULES: Rule[] = [
  { name: "no-unused-vars", severity: "warn", description: "Disallow unused variables", category: "Variables" },
  { name: "no-undef", severity: "error", description: "Disallow use of undeclared variables", category: "Variables" },
  { name: "no-var", severity: "error", description: "Require let or const instead of var", category: "Variables" },
  { name: "prefer-const", severity: "warn", description: "Require const for never-reassigned variables", category: "Variables" },
  { name: "no-console", severity: "warn", description: "Disallow console statements", category: "Best Practices" },
  { name: "no-debugger", severity: "error", description: "Disallow debugger statements", category: "Best Practices" },
  { name: "eqeqeq", severity: "error", description: "Require === and !== over == and !=", category: "Best Practices" },
  { name: "curly", severity: "error", description: "Require braces around blocks", category: "Best Practices" },
  { name: "no-eval", severity: "error", description: "Disallow use of eval()", category: "Security" },
  { name: "no-implied-eval", severity: "error", description: "Disallow implied eval via setTimeout/setInterval", category: "Security" },
  { name: "no-new-func", severity: "error", description: "Disallow new Function()", category: "Security" },
  { name: "no-return-await", severity: "warn", description: "Disallow unnecessary return await", category: "Async" },
  { name: "no-await-in-loop", severity: "warn", description: "Disallow await inside loops", category: "Async" },
  { name: "prefer-promise-reject-errors", severity: "warn", description: "Require Error objects in Promise.reject", category: "Async" },
  { name: "no-duplicate-imports", severity: "error", description: "Disallow duplicate imports", category: "Imports" },
  { name: "sort-imports", severity: "off", description: "Enforce sorted import declarations", category: "Imports" },
  { name: "arrow-body-style", severity: "off", description: "Require or disallow arrow function body braces", category: "Style" },
  { name: "prefer-arrow-callback", severity: "warn", description: "Prefer arrow functions as callbacks", category: "Style" },
  { name: "prefer-template", severity: "warn", description: "Prefer template literals over concatenation", category: "Style" },
  { name: "object-shorthand", severity: "warn", description: "Require object literal shorthand", category: "Style" },
];

const ENVS = ["browser", "node", "es2024", "jest", "mocha", "vitest"];
const EXTENDS_OPTIONS = ["eslint:recommended", "plugin:react/recommended", "plugin:react-hooks/recommended", "plugin:@typescript-eslint/recommended", "plugin:import/recommended", "plugin:jsx-a11y/recommended", "prettier"];
const PLUGINS = ["react", "react-hooks", "@typescript-eslint", "import", "jsx-a11y", "prettier"];
const PARSERS = ["", "@typescript-eslint/parser", "@babel/eslint-parser"];
const RULE_CATEGORIES = ["All", ...Array.from(new Set(DEFAULT_RULES.map((r) => r.category)))];
const SEVERITIES: Severity[] = ["off", "warn", "error"];

const PRESETS = [
  { name: "RECOMMENDED", extends: ["eslint:recommended"], plugins: [], parser: "", envs: ["browser", "es2024"] },
  { name: "REACT + TS", extends: ["eslint:recommended", "plugin:react/recommended", "plugin:react-hooks/recommended", "plugin:@typescript-eslint/recommended"], plugins: ["react", "react-hooks", "@typescript-eslint"], parser: "@typescript-eslint/parser", envs: ["browser", "es2024"] },
  { name: "NODE.JS", extends: ["eslint:recommended"], plugins: [], parser: "", envs: ["node", "es2024"] },
  { name: "NEXT.JS", extends: ["eslint:recommended", "plugin:react/recommended", "plugin:react-hooks/recommended", "plugin:@typescript-eslint/recommended", "plugin:jsx-a11y/recommended"], plugins: ["react", "react-hooks", "@typescript-eslint", "jsx-a11y"], parser: "@typescript-eslint/parser", envs: ["browser", "node", "es2024"] },
  { name: "PRETTIER", extends: ["eslint:recommended", "prettier"], plugins: ["prettier"], parser: "", envs: ["browser", "es2024"] },
  { name: "STRICT", extends: ["eslint:recommended", "plugin:@typescript-eslint/recommended"], plugins: ["@typescript-eslint"], parser: "@typescript-eslint/parser", envs: ["browser", "es2024"] },
];

export default function ESLintConfig() {
  const [format, setFormat] = useState<Format>("json");
  const [rules, setRules] = useState<Rule[]>(DEFAULT_RULES.map((r) => ({ ...r })));
  const [envs, setEnvs] = useState<string[]>(["browser", "es2024"]);
  const [extendsArr, setExtendsArr] = useState<string[]>(["eslint:recommended"]);
  const [plugins, setPlugins] = useState<string[]>([]);
  const [parser, setParser] = useState("");
  const [filterCat, setFilterCat] = useState("All");

  const filteredRules = useMemo(() => {
    if (filterCat === "All") return rules;
    return rules.filter((r) => r.category === filterCat);
  }, [rules, filterCat]);

  const output = useMemo(() => {
    const config: Record<string, unknown> = {};
    config.env = Object.fromEntries(envs.map((e) => [e, true]));
    if (extendsArr.length) config.extends = extendsArr;
    if (plugins.length) config.plugins = plugins;
    if (parser) config.parser = parser;
    config.parserOptions = { ecmaVersion: "latest", sourceType: "module", ...(plugins.includes("react") ? { ecmaFeatures: { jsx: true } } : {}) };
    config.rules = Object.fromEntries(rules.filter((r) => r.severity !== "off").map((r) => [r.name, r.severity]));

    if (format === "json") return JSON.stringify(config, null, 2);
    if (format === "js") return `module.exports = ${JSON.stringify(config, null, 2)};`;
    const yamlLines: string[] = [];
    yamlLines.push(`env:`);
    for (const e of envs) yamlLines.push(`  ${e}: true`);
    if (extendsArr.length) {
      yamlLines.push(`extends:`);
      for (const e of extendsArr) yamlLines.push(`  - "${e}"`);
    }
    if (plugins.length) {
      yamlLines.push(`plugins:`);
      for (const p of plugins) yamlLines.push(`  - "${p}"`);
    }
    yamlLines.push(`rules:`);
    for (const r of rules) {
      if (r.severity !== "off") yamlLines.push(`  ${r.name}: "${r.severity}"`);
    }
    return yamlLines.join("\n");
  }, [rules, envs, extendsArr, plugins, parser, format]);

  const toggleSeverity = (name: string) => {
    setRules(rules.map((r) => {
      if (r.name !== name) return r;
      const next: Severity = r.severity === "off" ? "warn" : r.severity === "warn" ? "error" : "off";
      return { ...r, severity: next };
    }));
  };

  const applyPreset = useCallback((p: typeof PRESETS[0]) => {
    setExtendsArr([...p.extends]);
    setPlugins([...p.plugins]);
    setParser(p.parser);
    setEnvs([...p.envs]);
  }, []);

  const fileName = format === "json" ? ".eslintrc.json" : format === "js" ? ".eslintrc.js" : ".eslintrc.yml";

  return (
    <>
      <Navbar />
      <ToolLayout id="eslint-config">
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
              <Label>ENVIRONMENTS</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {ENVS.map((e) => {
                  const active = envs.includes(e);
                  return <button key={e} onClick={() => setEnvs(active ? envs.filter((x) => x !== e) : [...envs, e])} aria-pressed={active} className={`border-2 px-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${active ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{e}</button>;
                })}
              </div>
            </div>

            <div>
              <Label>EXTENDS</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {EXTENDS_OPTIONS.map((e) => {
                  const active = extendsArr.includes(e);
                  const short = e.replace("plugin:", "").replace("eslint:", "").replace("/recommended", "");
                  return <button key={e} onClick={() => setExtendsArr(active ? extendsArr.filter((x) => x !== e) : [...extendsArr, e])} aria-pressed={active} className={`border-2 px-1.5 py-0.5 text-[6px] font-bold uppercase tracking-widest transition-colors ${active ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{short}</button>;
                })}
              </div>
            </div>

            <div>
              <Label>PLUGINS</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {PLUGINS.map((p) => {
                  const active = plugins.includes(p);
                  return <button key={p} onClick={() => setPlugins(active ? plugins.filter((x) => x !== p) : [...plugins, p])} aria-pressed={active} className={`border-2 px-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${active ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{p}</button>;
                })}
              </div>
            </div>

            <div>
              <Label>PARSER</Label>
              <div className="flex gap-1 mt-1">
                {PARSERS.map((p) => (
                  <button key={p || "default"} onClick={() => setParser(p)} aria-pressed={parser === p} className={`flex-1 border-2 py-1 text-[6px] font-bold uppercase tracking-widest transition-colors ${parser === p ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{p || "DEFAULT"}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>RULES — {rules.filter((r) => r.severity !== "off").length} ACTIVE</Label>
              <div className="flex flex-wrap gap-1 mt-1 mb-1">
                {RULE_CATEGORIES.map((c) => (
                  <button key={c} onClick={() => setFilterCat(c)} aria-pressed={filterCat === c} className={`border-2 px-1.5 py-0.5 text-[6px] font-bold uppercase tracking-widest transition-colors ${filterCat === c ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{c}</button>
                ))}
              </div>
              <div className="space-y-0.5 max-h-48 overflow-y-auto">
                {filteredRules.map((r) => (
                  <button key={r.name} onClick={() => toggleSeverity(r.name)} className="flex items-center w-full border-2 border-border px-2 py-1 hover:border-accent transition-colors text-left">
                    <span className={`text-[7px] font-bold uppercase tracking-widest w-10 ${r.severity === "error" ? "text-red-400" : r.severity === "warn" ? "text-amber-400" : "text-muted-foreground"}`}>{r.severity}</span>
                    <span className="text-[8px] font-mono text-foreground flex-1">{r.name}</span>
                  </button>
                ))}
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
              <Button onClick={() => { downloadFile(output, fileName, "text/plain"); toast.success("Downloaded"); }} className="flex-1 gap-1"><Download className="w-3.5 h-3.5" />DOWNLOAD</Button>
              <Button variant="outline" onClick={() => { copyToClipboard(output); toast.success("Copied"); }}><Copy className="w-3.5 h-3.5" /></Button>
              <Button variant="outline" onClick={() => { setRules(DEFAULT_RULES.map((r) => ({ ...r }))); }}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>{fileName.toUpperCase()}</Label>
              <span className="text-[9px] font-mono text-muted-foreground">{output.split("\n").length} LINES • {rules.filter((r) => r.severity !== "off").length} RULES</span>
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
