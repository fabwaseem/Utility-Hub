import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Plus, X } from "lucide-react";

interface ParsedURL {
  protocol: string;
  host: string;
  hostname: string;
  port: string;
  pathname: string;
  search: string;
  hash: string;
  origin: string;
  params: { key: string; value: string }[];
  valid: boolean;
  error?: string;
}

function parseURL(input: string): ParsedURL {
  const empty: ParsedURL = {
    protocol: "", host: "", hostname: "", port: "", pathname: "",
    search: "", hash: "", origin: "", params: [], valid: false,
  };

  if (!input.trim()) return { ...empty, error: "Enter a URL to parse" };

  let urlStr = input.trim();
  if (!/^[a-z]+:\/\//i.test(urlStr) && !urlStr.startsWith("//")) {
    urlStr = "https://" + urlStr;
  }

  try {
    const url = new URL(urlStr);
    const params: { key: string; value: string }[] = [];
    url.searchParams.forEach((value, key) => params.push({ key, value }));

    return {
      protocol: url.protocol,
      host: url.host,
      hostname: url.hostname,
      port: url.port,
      pathname: url.pathname,
      search: url.search,
      hash: url.hash,
      origin: url.origin,
      params,
      valid: true,
    };
  } catch (e: any) {
    return { ...empty, error: e.message || "Invalid URL" };
  }
}

function buildURL(parsed: ParsedURL, params: { key: string; value: string }[]): string {
  try {
    const url = new URL(`${parsed.protocol}//${parsed.host}${parsed.pathname}`);
    if (parsed.port) url.port = parsed.port;
    if (parsed.hash) url.hash = parsed.hash;
    params.filter(p => p.key.trim()).forEach(p => url.searchParams.set(p.key, p.value));
    return url.toString();
  } catch {
    return "";
  }
}

const PRESETS = [
  { name: "GITHUB", url: "https://github.com/search?q=react&type=repositories&l=TypeScript" },
  { name: "API CALL", url: "https://api.example.com/v2/users?page=1&limit=20&sort=name&order=asc" },
  { name: "LOCALHOST", url: "http://localhost:3000/dashboard?tab=settings&debug=true#section-2" },
  { name: "COMPLEX", url: "https://maps.google.com/maps?q=40.7128,-74.0060&z=12&output=embed&layer=traffic" },
  { name: "ENCODED", url: "https://example.com/search?q=hello%20world&lang=en&utm_source=toolify&utm_medium=web" },
  { name: "MINIMAL", url: "https://example.com" },
];

export default function URLParser() {
  const [urlInput, setUrlInput] = useState("https://api.example.com/v2/users?page=1&limit=20&sort=name&order=asc#results");
  const [editedParams, setEditedParams] = useState<{ key: string; value: string }[] | null>(null);

  const parsed = useMemo(() => parseURL(urlInput), [urlInput]);
  const activeParams = editedParams || parsed.params;

  const rebuilt = useMemo(() => {
    if (!parsed.valid) return "";
    return buildURL(parsed, activeParams);
  }, [parsed, activeParams]);

  const updateParam = (i: number, field: "key" | "value", val: string) => {
    const params = [...activeParams];
    params[i] = { ...params[i], [field]: val };
    setEditedParams(params);
  };

  const addParam = () => setEditedParams([...activeParams, { key: "", value: "" }]);
  const removeParam = (i: number) => setEditedParams(activeParams.filter((_, idx) => idx !== i));
  const reset = () => { setEditedParams(null); setUrlInput("https://api.example.com/v2/users?page=1&limit=20&sort=name&order=asc#results"); };

  const applyRebuilt = () => {
    if (rebuilt) {
      setUrlInput(rebuilt);
      setEditedParams(null);
    }
  };

  const Part = ({ label, value, color = "text-foreground" }: { label: string; value: string; color?: string }) => (
    value ? (
      <div className="flex items-start gap-3 py-2 border-b border-border last:border-0">
        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground w-24 shrink-0 pt-0.5">{label}</span>
        <button onClick={() => { copyToClipboard(value); toast.success(`${label} copied`); }} className={`font-mono text-sm ${color} hover:text-accent transition-colors text-left break-all`}>{value}</button>
      </div>
    ) : null
  );

  return (
    <>
      <Navbar />
      <ToolLayout id="url-parser">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border flex flex-col min-h-[500px]">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">URL INPUT</span>
              <Button variant="ghost" size="sm" onClick={reset}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <div className="p-4">
              <textarea
                value={urlInput}
                onChange={e => { setUrlInput(e.target.value); setEditedParams(null); }}
                className="w-full bg-muted border-2 border-border p-3 font-mono text-sm resize-none min-h-[80px] focus:outline-none focus:border-accent text-foreground break-all"
                spellCheck={false}
                placeholder="Enter a URL to parse..."
              />
            </div>

            {parsed.valid && (
              <div className="flex-1 p-4 pt-0 space-y-0">
                <Part label="PROTOCOL" value={parsed.protocol} color="text-green-400" />
                <Part label="HOST" value={parsed.host} color="text-blue-400" />
                <Part label="HOSTNAME" value={parsed.hostname} />
                <Part label="PORT" value={parsed.port} color="text-orange-400" />
                <Part label="PATHNAME" value={parsed.pathname} color="text-accent" />
                <Part label="SEARCH" value={parsed.search} color="text-purple-400" />
                <Part label="HASH" value={parsed.hash} color="text-red-400" />
                <Part label="ORIGIN" value={parsed.origin} />
              </div>
            )}

            {parsed.error && (
              <div className="p-4">
                <p className="text-sm text-red-400 font-mono">{parsed.error}</p>
              </div>
            )}

            <div className="border-t-2 border-border p-4">
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => { setUrlInput(p.url); setEditedParams(null); }} className="border-2 border-border px-3 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors text-left">{p.name}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-background border-2 border-border flex flex-col min-h-[500px]">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">QUERY PARAMS ({activeParams.length})</span>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={addParam}><Plus className="w-3 h-3 mr-1" /> ADD</Button>
                <Button variant="ghost" size="sm" onClick={() => { copyToClipboard(urlInput); toast.success("URL copied"); }}><Copy className="w-3 h-3 mr-1" /> COPY URL</Button>
              </div>
            </div>

            <div className="flex-1 p-4 space-y-2 overflow-auto">
              {activeParams.length === 0 && (
                <p className="text-sm text-muted-foreground">No query parameters. Click ADD to add one.</p>
              )}
              {activeParams.map((p, i) => (
                <div key={i} className="flex gap-1 items-center">
                  <Input value={p.key} onChange={e => updateParam(i, "key", e.target.value)} placeholder="Key" className="font-mono text-xs flex-1" />
                  <span className="text-muted-foreground">=</span>
                  <Input value={p.value} onChange={e => updateParam(i, "value", e.target.value)} placeholder="Value" className="font-mono text-xs flex-1" />
                  <Button variant="ghost" size="icon" onClick={() => removeParam(i)} className="shrink-0"><X className="w-3 h-3" /></Button>
                  <Button variant="ghost" size="icon" onClick={() => { copyToClipboard(`${p.key}=${p.value}`); toast.success("Param copied"); }} className="shrink-0"><Copy className="w-3 h-3" /></Button>
                </div>
              ))}
            </div>

            {editedParams && rebuilt && (
              <div className="border-t-2 border-border p-4 space-y-3">
                <Label>REBUILT URL</Label>
                <div className="relative">
                  <pre className="bg-muted border-2 border-border p-3 text-xs font-mono overflow-x-auto break-all">{rebuilt}</pre>
                  <Button variant="ghost" size="icon" aria-label="Copy rebuilt URL" className="absolute top-1 right-1" onClick={() => { copyToClipboard(rebuilt); toast.success("Rebuilt URL copied"); }}><Copy className="w-3 h-3" /></Button>
                </div>
                <Button variant="outline" size="sm" onClick={applyRebuilt}>APPLY TO INPUT</Button>
              </div>
            )}

            <div className="border-t-2 border-border p-4">
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1" onClick={() => { copyToClipboard(urlInput); toast.success("URL copied"); }}><Copy className="w-3 h-3 mr-1" /> FULL URL</Button>
                <Button variant="outline" size="sm" className="flex-1" onClick={() => { copyToClipboard(JSON.stringify(Object.fromEntries(activeParams.map(p => [p.key, p.value])), null, 2)); toast.success("Params JSON copied"); }}><Copy className="w-3 h-3 mr-1" /> PARAMS JSON</Button>
              </div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
