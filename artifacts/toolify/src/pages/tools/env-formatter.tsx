import { useState, useMemo, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

type InputFormat = "env" | "json" | "yaml" | "docker" | "shell" | "toml";
type OutputFormat = InputFormat;

const FORMATS: InputFormat[] = ["env", "json", "yaml", "docker", "shell", "toml"];

interface EnvVar {
  key: string;
  value: string;
  comment?: string;
}

function parseEnvFile(input: string): EnvVar[] {
  const vars: EnvVar[] = [];
  for (const line of input.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let value = trimmed.slice(eqIdx + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (key) vars.push({ key, value });
  }
  return vars;
}

function parseJSON(input: string): EnvVar[] {
  try {
    const obj = JSON.parse(input);
    return Object.entries(obj).map(([key, value]) => ({ key, value: String(value) }));
  } catch {
    return [];
  }
}

function parseYAML(input: string): EnvVar[] {
  const vars: EnvVar[] = [];
  for (const line of input.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const colonIdx = trimmed.indexOf(":");
    if (colonIdx === -1) continue;
    const key = trimmed.slice(0, colonIdx).trim();
    let value = trimmed.slice(colonIdx + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (key && !key.startsWith("-")) vars.push({ key, value });
  }
  return vars;
}

function parseDocker(input: string): EnvVar[] {
  const vars: EnvVar[] = [];
  for (const line of input.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    const envMatch = trimmed.match(/^(?:ENV\s+)?([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (envMatch) vars.push({ key: envMatch[1], value: envMatch[2].replace(/^["']|["']$/g, "") });
    const argMatch = trimmed.match(/^-e\s+([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (argMatch) vars.push({ key: argMatch[1], value: argMatch[2].replace(/^["']|["']$/g, "") });
  }
  return vars;
}

function parseShell(input: string): EnvVar[] {
  const vars: EnvVar[] = [];
  for (const line of input.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const match = trimmed.match(/^export\s+([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
    if (match) {
      let value = match[2].replace(/^["']|["']$/g, "");
      vars.push({ key: match[1], value });
    }
  }
  return vars;
}

function parseTOML(input: string): EnvVar[] {
  const vars: EnvVar[] = [];
  for (const line of input.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || trimmed.startsWith("[")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let value = trimmed.slice(eqIdx + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (key) vars.push({ key, value });
  }
  return vars;
}

function parseInput(input: string, format: InputFormat): EnvVar[] {
  switch (format) {
    case "env": return parseEnvFile(input);
    case "json": return parseJSON(input);
    case "yaml": return parseYAML(input);
    case "docker": return parseDocker(input);
    case "shell": return parseShell(input);
    case "toml": return parseTOML(input);
  }
}

function needsQuote(v: string): boolean {
  return /[\s"'#=]/.test(v) || v.includes("$");
}

function formatOutput(vars: EnvVar[], format: OutputFormat): string {
  if (!vars.length) return "";
  switch (format) {
    case "env":
      return vars.map((v) => `${v.key}=${needsQuote(v.value) ? `"${v.value}"` : v.value}`).join("\n");
    case "json":
      return JSON.stringify(Object.fromEntries(vars.map((v) => [v.key, v.value])), null, 2);
    case "yaml":
      return vars.map((v) => `${v.key}: "${v.value}"`).join("\n");
    case "docker":
      return vars.map((v) => `ENV ${v.key}="${v.value}"`).join("\n");
    case "shell":
      return vars.map((v) => `export ${v.key}="${v.value}"`).join("\n");
    case "toml":
      return `[env]\n${vars.map((v) => `${v.key} = "${v.value}"`).join("\n")}`;
  }
}

const PRESETS = [
  { name: "WEB APP", vars: `DATABASE_URL=postgresql://user:pass@localhost:5432/mydb\nREDIS_URL=redis://localhost:6379\nPORT=3000\nNODE_ENV=production\nSECRET_KEY=super-secret-key-123\nAPI_BASE_URL=https://api.example.com` },
  { name: "NEXT.JS", vars: `NEXT_PUBLIC_API_URL=https://api.example.com\nNEXTAUTH_SECRET=mysecret\nNEXTAUTH_URL=http://localhost:3000\nDATABASE_URL=postgresql://localhost/nextdb\nGOOGLE_CLIENT_ID=123.apps.googleusercontent.com\nGOOGLE_CLIENT_SECRET=secret` },
  { name: "AWS", vars: `AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE\nAWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY\nAWS_DEFAULT_REGION=us-east-1\nAWS_S3_BUCKET=my-bucket\nAWS_CLOUDFRONT_DOMAIN=d111111abcdef8.cloudfront.net` },
  { name: "DOCKER COMPOSE", vars: `POSTGRES_USER=admin\nPOSTGRES_PASSWORD=strongpass\nPOSTGRES_DB=appdb\nREDIS_PASSWORD=redispass\nNGINX_PORT=80\nAPP_PORT=8080` },
  { name: "FIREBASE", vars: `FIREBASE_API_KEY=AIzaSyExample\nFIREBASE_AUTH_DOMAIN=myapp.firebaseapp.com\nFIREBASE_PROJECT_ID=myapp-12345\nFIREBASE_STORAGE_BUCKET=myapp-12345.appspot.com\nFIREBASE_MESSAGING_ID=123456789` },
  { name: "STRIPE", vars: `STRIPE_PUBLISHABLE_KEY=pk_test_example\nSTRIPE_SECRET_KEY=sk_test_example\nSTRIPE_WEBHOOK_SECRET=whsec_example\nSTRIPE_PRICE_ID=price_1Example` },
];

export default function EnvFormatter() {
  const [input, setInput] = useState(PRESETS[0].vars);
  const [inputFormat, setInputFormat] = useState<InputFormat>("env");
  const [outputFormat, setOutputFormat] = useState<OutputFormat>("json");

  const parsed = useMemo(() => parseInput(input, inputFormat), [input, inputFormat]);
  const output = useMemo(() => formatOutput(parsed, outputFormat), [parsed, outputFormat]);

  const validation = useMemo(() => {
    const issues: string[] = [];
    const keys = new Set<string>();
    for (const v of parsed) {
      if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(v.key)) issues.push(`Invalid key: ${v.key}`);
      if (keys.has(v.key)) issues.push(`Duplicate: ${v.key}`);
      keys.add(v.key);
      if (!v.value) issues.push(`Empty value: ${v.key}`);
    }
    return issues;
  }, [parsed]);

  return (
    <>
      <Navbar />
      <ToolLayout id="env-formatter">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>INPUT FORMAT</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {FORMATS.map((f) => (
                  <button key={f} onClick={() => setInputFormat(f)} aria-pressed={inputFormat === f} className={`border-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${inputFormat === f ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{f}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>INPUT</Label>
              <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={10} className="w-full bg-muted border-2 border-border px-3 py-2 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground resize-none" spellCheck={false} />
            </div>

            <div>
              <Label>OUTPUT FORMAT</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {FORMATS.map((f) => (
                  <button key={f} onClick={() => setOutputFormat(f)} aria-pressed={outputFormat === f} className={`border-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${outputFormat === f ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{f}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {PRESETS.map((p) => (
                  <button key={p.name} onClick={() => { setInput(p.vars); setInputFormat("env"); }} className="border-2 border-border px-1 py-1 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            {validation.length > 0 && (
              <div>
                <Label className="text-red-400">VALIDATION ISSUES — {validation.length}</Label>
                <div className="mt-1 space-y-0.5">
                  {validation.map((v, i) => (
                    <div key={i} className="text-[9px] font-mono text-red-400 border-2 border-red-500/30 px-2 py-1">{v}</div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-1">
              <Button onClick={() => { copyToClipboard(output); toast.success("Output copied"); }} className="flex-1 gap-1"><Copy className="w-3.5 h-3.5" />COPY OUTPUT</Button>
              <Button variant="outline" onClick={() => { setInput(""); }}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>OUTPUT — {outputFormat.toUpperCase()}</Label>
              <span className="text-[9px] font-mono text-muted-foreground">{parsed.length} VARIABLES • {output.split("\n").length} LINES</span>
            </div>
            <div className="flex-1 border-2 border-border overflow-y-auto">
              <pre className="p-3 text-xs font-mono text-foreground whitespace-pre leading-relaxed">{output || "NO VARIABLES PARSED"}</pre>
            </div>

            <div className="mt-4">
              <Label>PARSED VARIABLES — {parsed.length}</Label>
              <div className="border-2 border-border mt-1 max-h-48 overflow-y-auto">
                {parsed.length === 0 ? (
                  <p className="text-center text-muted-foreground text-xs font-bold uppercase tracking-widest py-6">NO VARIABLES FOUND</p>
                ) : (
                  <div className="divide-y divide-border">
                    {parsed.map((v, i) => (
                      <div key={i} className="flex items-center px-3 py-1.5">
                        <span className="text-[9px] font-mono font-bold text-accent w-1/3 truncate">{v.key}</span>
                        <span className="text-[9px] font-mono text-muted-foreground">=</span>
                        <span className="text-[9px] font-mono text-foreground flex-1 truncate ml-1">{v.value}</span>
                        <button onClick={() => { copyToClipboard(`${v.key}=${v.value}`); toast.success("Copied"); }} aria-label={`Copy ${v.key}`} className="ml-1 text-muted-foreground hover:text-accent"><Copy className="w-3 h-3" /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
