import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Plus, Trash2 } from "lucide-react";

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
type OutputFormat = "curl" | "fetch" | "axios" | "python" | "go";
type BodyFormat = "json" | "form" | "raw" | "none";

interface Header { id: string; key: string; value: string; enabled: boolean; }

let _hid = 0;
function nextId(): string { return `h-${++_hid}`; }

const DEFAULT_HEADERS: Header[] = [
  { id: nextId(), key: "Content-Type", value: "application/json", enabled: true },
  { id: nextId(), key: "Authorization", value: "Bearer your-token-here", enabled: false },
  { id: nextId(), key: "Accept", value: "application/json", enabled: true },
];

function escapeShell(s: string): string {
  return s.replace(/'/g, "'\\''");
}

const PRESETS = [
  { name: "GET JSON", method: "GET" as Method, url: "https://api.example.com/users", headers: [{ key: "Accept", value: "application/json", enabled: true }], body: "", bodyFormat: "none" as BodyFormat },
  { name: "POST JSON", method: "POST" as Method, url: "https://api.example.com/users", headers: [{ key: "Content-Type", value: "application/json", enabled: true }], body: '{\n  "name": "John",\n  "email": "john@example.com"\n}', bodyFormat: "json" as BodyFormat },
  { name: "AUTH", method: "GET" as Method, url: "https://api.example.com/me", headers: [{ key: "Authorization", value: "Bearer your-token-here", enabled: true }, { key: "Accept", value: "application/json", enabled: true }], body: "", bodyFormat: "none" as BodyFormat },
  { name: "FORM", method: "POST" as Method, url: "https://api.example.com/upload", headers: [{ key: "Content-Type", value: "application/x-www-form-urlencoded", enabled: true }], body: "username=john&password=secret", bodyFormat: "form" as BodyFormat },
  { name: "PATCH", method: "PATCH" as Method, url: "https://api.example.com/users/1", headers: [{ key: "Content-Type", value: "application/json", enabled: true }], body: '{\n  "status": "active"\n}', bodyFormat: "json" as BodyFormat },
  { name: "DELETE", method: "DELETE" as Method, url: "https://api.example.com/users/1", headers: [{ key: "Authorization", value: "Bearer your-token-here", enabled: true }], body: "", bodyFormat: "none" as BodyFormat },
];

export default function RequestBuilderTool() {
  const [method, setMethod] = useState<Method>("GET");
  const [url, setUrl] = useState("https://api.example.com/users");
  const [headers, setHeaders] = useState<Header[]>(DEFAULT_HEADERS);
  const [body, setBody] = useState('{\n  "name": "John",\n  "email": "john@example.com"\n}');
  const [bodyFormat, setBodyFormat] = useState<BodyFormat>("json");
  const [outputFormat, setOutputFormat] = useState<OutputFormat>("curl");

  const activeHeaders = headers.filter(h => h.enabled && h.key);

  const addHeader = () => {
    setHeaders(hs => [...hs, { id: nextId(), key: "", value: "", enabled: true }]);
  };

  const updateHeader = (id: string, patch: Partial<Header>) => {
    setHeaders(hs => hs.map(h => h.id === id ? { ...h, ...patch } : h));
  };

  const removeHeader = (id: string) => {
    setHeaders(hs => hs.filter(h => h.id !== id));
  };

  const hasBody = method !== "GET" && method !== "DELETE" && bodyFormat !== "none";

  const output = useMemo(() => {
    switch (outputFormat) {
      case "curl": {
        let cmd = `curl -X ${method}`;
        activeHeaders.forEach(h => { cmd += ` \\\n  -H '${escapeShell(h.key)}: ${escapeShell(h.value)}'`; });
        if (hasBody && body) {
          cmd += ` \\\n  -d '${escapeShell(body)}'`;
        }
        cmd += ` \\\n  '${escapeShell(url)}'`;
        return cmd;
      }
      case "fetch": {
        const opts: string[] = [`  method: "${method}"`];
        if (activeHeaders.length > 0) {
          opts.push(`  headers: {\n${activeHeaders.map(h => `    "${h.key}": "${h.value}"`).join(",\n")}\n  }`);
        }
        if (hasBody && body) {
          opts.push(`  body: ${bodyFormat === "json" ? `JSON.stringify(${body})` : `"${body.replace(/"/g, '\\"').replace(/\n/g, "\\n")}"`}`);
        }
        return `const response = await fetch("${url}", {\n${opts.join(",\n")}\n});\n\nconst data = await response.json();\nconsole.log(data);`;
      }
      case "axios": {
        const config: string[] = [];
        if (activeHeaders.length > 0) {
          config.push(`  headers: {\n${activeHeaders.map(h => `    "${h.key}": "${h.value}"`).join(",\n")}\n  }`);
        }
        const m = method.toLowerCase();
        if (hasBody && body) {
          return `const { data } = await axios.${m}("${url}", ${bodyFormat === "json" ? body : `"${body.replace(/"/g, '\\"')}"`}${config.length > 0 ? `, {\n${config.join(",\n")}\n}` : ""});`;
        }
        return `const { data } = await axios.${m}("${url}"${config.length > 0 ? `, {\n${config.join(",\n")}\n}` : ""});`;
      }
      case "python": {
        let code = "import requests\n\n";
        if (activeHeaders.length > 0) {
          code += `headers = {\n${activeHeaders.map(h => `    "${h.key}": "${h.value}"`).join(",\n")}\n}\n\n`;
        }
        const m = method.toLowerCase();
        if (hasBody && body) {
          code += `response = requests.${m}(\n    "${url}",\n${activeHeaders.length > 0 ? "    headers=headers,\n" : ""}    json=${body}\n)`;
        } else {
          code += `response = requests.${m}("${url}"${activeHeaders.length > 0 ? ", headers=headers" : ""})`;
        }
        code += "\ndata = response.json()\nprint(data)";
        return code;
      }
      case "go": {
        let code = `package main\n\nimport (\n    "fmt"\n    "net/http"\n    "io"\n`;
        if (hasBody) code += `    "strings"\n`;
        code += `)\n\nfunc main() {\n`;
        if (hasBody && body) {
          code += `    body := strings.NewReader(\`${body}\`)\n`;
          code += `    req, _ := http.NewRequest("${method}", "${url}", body)\n`;
        } else {
          code += `    req, _ := http.NewRequest("${method}", "${url}", nil)\n`;
        }
        activeHeaders.forEach(h => { code += `    req.Header.Set("${h.key}", "${h.value}")\n`; });
        code += `\n    resp, _ := http.DefaultClient.Do(req)\n    defer resp.Body.Close()\n    data, _ := io.ReadAll(resp.Body)\n    fmt.Println(string(data))\n}`;
        return code;
      }
    }
  }, [method, url, activeHeaders, body, bodyFormat, outputFormat, hasBody]);

  const applyPreset = (p: typeof PRESETS[0]) => {
    setMethod(p.method);
    setUrl(p.url);
    setHeaders(p.headers.map(h => ({ ...h, id: nextId() })));
    setBody(p.body);
    setBodyFormat(p.bodyFormat);
  };

  const METHOD_COLORS: Record<Method, string> = {
    GET: "text-green-400", POST: "text-blue-400", PUT: "text-yellow-400", PATCH: "text-orange-400", DELETE: "text-red-400",
  };

  return (
    <>
      <Navbar />
      <ToolLayout id="request-builder">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Request</span>
              <Button variant="outline" size="sm" onClick={() => applyPreset(PRESETS[0])}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <div>
              <Label>METHOD</Label>
              <div className="flex gap-1 mt-1">
                {(["GET", "POST", "PUT", "PATCH", "DELETE"] as Method[]).map(m => (
                  <button key={m} onClick={() => setMethod(m)} className={`flex-1 border-2 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${method === m ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{m}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>URL</Label>
              <Input value={url} onChange={e => setUrl(e.target.value)} className="mt-1 font-mono text-xs" spellCheck={false} placeholder="https://api.example.com/..." />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Label>HEADERS — {activeHeaders.length}</Label>
                <button onClick={addHeader} className="text-[9px] font-bold text-accent hover:underline">+ ADD</button>
              </div>
              <div className="space-y-1 mt-2">
                {headers.map(h => (
                  <div key={h.id} className="flex items-center gap-1">
                    <button onClick={() => updateHeader(h.id, { enabled: !h.enabled })} aria-label={`Toggle ${h.key}`} className={`w-4 h-4 border-2 shrink-0 transition-colors ${h.enabled ? "bg-accent border-accent" : "border-border"}`} />
                    <input value={h.key} onChange={e => updateHeader(h.id, { key: e.target.value })} className="bg-transparent border-b border-border px-1 py-0.5 text-[10px] font-mono w-28 focus:outline-none focus:border-accent text-foreground" spellCheck={false} placeholder="Key" />
                    <input value={h.value} onChange={e => updateHeader(h.id, { value: e.target.value })} className="bg-transparent border-b border-border px-1 py-0.5 text-[10px] font-mono flex-1 focus:outline-none focus:border-accent text-foreground" spellCheck={false} placeholder="Value" />
                    <button onClick={() => removeHeader(h.id)} aria-label={`Remove ${h.key} header`} className="text-muted-foreground hover:text-red-400 shrink-0"><Trash2 className="w-3 h-3" /></button>
                  </div>
                ))}
              </div>
            </div>

            {method !== "GET" && method !== "DELETE" && (
              <>
                <div>
                  <Label>BODY FORMAT</Label>
                  <div className="flex gap-1 mt-1">
                    {(["json", "form", "raw", "none"] as BodyFormat[]).map(f => (
                      <button key={f} onClick={() => setBodyFormat(f)} className={`flex-1 border-2 py-1 text-[8px] font-bold uppercase tracking-widest transition-colors ${bodyFormat === f ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{f}</button>
                    ))}
                  </div>
                </div>
                {bodyFormat !== "none" && (
                  <div>
                    <Label>BODY</Label>
                    <textarea value={body} onChange={e => setBody(e.target.value)} className="w-full bg-muted border-2 border-border p-3 text-xs font-mono resize-none min-h-[100px] mt-1 focus:outline-none focus:border-accent text-foreground" spellCheck={false} />
                  </div>
                )}
              </>
            )}

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => applyPreset(p)} className="border-2 border-border px-2 py-1.5 text-[8px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{p.name}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`text-sm font-bold font-mono ${METHOD_COLORS[method]}`}>{method}</span>
                <span className="text-xs font-mono text-muted-foreground truncate max-w-md">{url}</span>
              </div>
            </div>

            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <div className="flex gap-1">
                {(["curl", "fetch", "axios", "python", "go"] as OutputFormat[]).map(f => (
                  <button key={f} onClick={() => setOutputFormat(f)} className={`border-2 px-2 py-1 text-[9px] font-bold uppercase tracking-widest transition-colors ${outputFormat === f ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{f}</button>
                ))}
              </div>
              <Button variant="ghost" size="sm" onClick={() => { copyToClipboard(output); toast.success(`${outputFormat} code copied`); }}><Copy className="w-3 h-3 mr-1" /> COPY</Button>
            </div>

            <pre className="flex-1 p-4 font-mono text-sm overflow-auto whitespace-pre-wrap text-foreground/90">{output}</pre>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
