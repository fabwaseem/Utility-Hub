import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, Trash2 } from "lucide-react";

let _qid = 0;
function nextId(): string { return `q-${++_qid}`; }

interface QueryParam { id: string; key: string; value: string; }

const SAMPLE_URLS = [
  { name: "FULL URL", url: "https://user:pass@api.example.com:8080/v1/users?page=1&limit=20&sort=name&order=asc#section-2" },
  { name: "API", url: "https://api.github.com/repos/facebook/react/issues?state=open&labels=bug" },
  { name: "SEARCH", url: "https://www.google.com/search?q=css+clip-path&tbm=isch&safe=active" },
  { name: "OAUTH", url: "https://accounts.google.com/o/oauth2/auth?client_id=abc123&redirect_uri=https%3A%2F%2Fexample.com%2Fcallback&scope=email+profile&response_type=code" },
  { name: "LOCALHOST", url: "http://localhost:3000/api/users?debug=true&verbose=1" },
  { name: "SIMPLE", url: "https://example.com/blog/my-first-post" },
];

function parseQueryString(search: string): QueryParam[] {
  if (!search || search === "?") return [];
  const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const result: QueryParam[] = [];
  params.forEach((value, key) => {
    result.push({ id: nextId(), key, value });
  });
  return result;
}

export default function URLParserTool() {
  const [rawUrl, setRawUrl] = useState("https://user:pass@api.example.com:8080/v1/users?page=1&limit=20&sort=name&order=asc#section-2");
  const [buildMode, setBuildMode] = useState(false);
  const [scheme, setScheme] = useState("https");
  const [host, setHost] = useState("api.example.com");
  const [port, setPort] = useState("8080");
  const [path, setPath] = useState("/v1/users");
  const [queryParams, setQueryParams] = useState<QueryParam[]>([
    { id: nextId(), key: "page", value: "1" },
    { id: nextId(), key: "limit", value: "20" },
  ]);
  const [fragment, setFragment] = useState("section-2");
  const [username, setUsername] = useState("user");
  const [password, setPassword] = useState("pass");

  const parsed = useMemo(() => {
    try {
      const u = new URL(rawUrl);
      return {
        ok: true as const,
        protocol: u.protocol.replace(":", ""),
        username: u.username,
        password: u.password,
        hostname: u.hostname,
        port: u.port,
        pathname: u.pathname,
        search: u.search,
        hash: u.hash.replace("#", ""),
        origin: u.origin,
        params: parseQueryString(u.search),
      };
    } catch {
      return { ok: false as const };
    }
  }, [rawUrl]);

  const builtUrl = useMemo(() => {
    let url = `${scheme}://`;
    if (username) {
      url += username;
      if (password) url += `:${password}`;
      url += "@";
    }
    url += host;
    if (port) url += `:${port}`;
    url += path || "/";
    if (queryParams.length > 0) {
      const qs = queryParams.filter(p => p.key).map(p => `${encodeURIComponent(p.key)}=${encodeURIComponent(p.value)}`).join("&");
      if (qs) url += `?${qs}`;
    }
    if (fragment) url += `#${fragment}`;
    return url;
  }, [scheme, host, port, path, queryParams, fragment, username, password]);

  const addParam = () => setQueryParams(ps => [...ps, { id: nextId(), key: "", value: "" }]);
  const updateParam = (id: string, patch: Partial<QueryParam>) => setQueryParams(ps => ps.map(p => p.id === id ? { ...p, ...patch } : p));
  const removeParam = (id: string) => setQueryParams(ps => ps.filter(p => p.id !== id));

  const componentRows = parsed.ok ? [
    { label: "PROTOCOL", value: parsed.protocol, color: "text-blue-400" },
    { label: "USERNAME", value: parsed.username, color: "text-orange-400" },
    { label: "PASSWORD", value: parsed.password, color: "text-red-400" },
    { label: "HOSTNAME", value: parsed.hostname, color: "text-green-400" },
    { label: "PORT", value: parsed.port, color: "text-yellow-400" },
    { label: "PATHNAME", value: parsed.pathname, color: "text-purple-400" },
    { label: "SEARCH", value: parsed.search, color: "text-cyan-400" },
    { label: "HASH", value: parsed.hash, color: "text-pink-400" },
    { label: "ORIGIN", value: parsed.origin, color: "text-accent" },
  ] : [];

  return (
    <>
      <Navbar />
      <ToolLayout id="url-parser">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">{buildMode ? "URL Builder" : "URL Parser"}</span>
              <button onClick={() => setBuildMode(!buildMode)} className={`border-2 px-2 py-1 text-[8px] font-bold uppercase tracking-widest transition-colors ${buildMode ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{buildMode ? "BUILDER" : "PARSER"}</button>
            </div>

            {!buildMode ? (
              <>
                <div>
                  <Label>URL</Label>
                  <textarea value={rawUrl} onChange={e => setRawUrl(e.target.value)} className="w-full bg-muted border-2 border-border px-3 py-2 text-sm font-mono mt-1 focus:outline-none focus:border-accent text-foreground resize-none min-h-[80px]" spellCheck={false} />
                </div>
                <div>
                  <Label>SAMPLES</Label>
                  <div className="grid grid-cols-3 gap-1 mt-1">
                    {SAMPLE_URLS.map(s => (
                      <button key={s.name} onClick={() => setRawUrl(s.url)} className="border-2 border-border px-2 py-1.5 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{s.name}</button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label>SCHEME</Label>
                    <div className="flex gap-1 mt-1">
                      {["https", "http"].map(s => (
                        <button key={s} onClick={() => setScheme(s)} aria-pressed={scheme === s} className={`flex-1 border-2 py-1 text-[9px] font-bold uppercase tracking-widest transition-colors ${scheme === s ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{s}</button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label>PORT</Label>
                    <Input value={port} onChange={e => setPort(e.target.value)} className="mt-1 font-mono text-xs" placeholder="8080" />
                  </div>
                </div>
                <div>
                  <Label>HOST</Label>
                  <Input value={host} onChange={e => setHost(e.target.value)} className="mt-1 font-mono text-xs" spellCheck={false} />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label>USERNAME</Label>
                    <Input value={username} onChange={e => setUsername(e.target.value)} className="mt-1 font-mono text-xs" spellCheck={false} />
                  </div>
                  <div>
                    <Label>PASSWORD</Label>
                    <Input value={password} onChange={e => setPassword(e.target.value)} className="mt-1 font-mono text-xs" spellCheck={false} />
                  </div>
                </div>
                <div>
                  <Label>PATH</Label>
                  <Input value={path} onChange={e => setPath(e.target.value)} className="mt-1 font-mono text-xs" spellCheck={false} />
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <Label>QUERY PARAMS — {queryParams.length}</Label>
                    <button onClick={addParam} className="text-[9px] font-bold text-accent hover:underline">+ ADD</button>
                  </div>
                  <div className="space-y-1 mt-1">
                    {queryParams.map(p => (
                      <div key={p.id} className="flex gap-1 items-center">
                        <input value={p.key} onChange={e => updateParam(p.id, { key: e.target.value })} className="bg-muted border border-border px-2 py-1 text-xs font-mono flex-1 focus:outline-none focus:border-accent text-foreground" placeholder="key" spellCheck={false} />
                        <span className="text-muted-foreground text-xs">=</span>
                        <input value={p.value} onChange={e => updateParam(p.id, { value: e.target.value })} className="bg-muted border border-border px-2 py-1 text-xs font-mono flex-1 focus:outline-none focus:border-accent text-foreground" placeholder="value" spellCheck={false} />
                        <button onClick={() => removeParam(p.id)} aria-label={`Remove param ${p.key}`} className="text-muted-foreground hover:text-red-400"><Trash2 className="w-3 h-3" /></button>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <Label>FRAGMENT</Label>
                  <Input value={fragment} onChange={e => setFragment(e.target.value)} className="mt-1 font-mono text-xs" spellCheck={false} />
                </div>
              </>
            )}

            <Button variant="outline" className="w-full" onClick={() => { copyToClipboard(buildMode ? builtUrl : rawUrl); toast.success("URL copied"); }}><Copy className="w-3 h-3 mr-2" /> COPY URL</Button>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">{buildMode ? "BUILT URL" : "PARSED COMPONENTS"}</span>
            </div>

            {buildMode ? (
              <div className="p-4">
                <pre className="bg-accent/10 border-2 border-accent/30 p-4 text-sm font-mono break-all text-accent">{builtUrl}</pre>
              </div>
            ) : parsed.ok ? (
              <>
                <div className="border-b-2 border-border p-4">
                  <pre className="bg-muted border-2 border-border p-3 text-xs font-mono break-all">{rawUrl}</pre>
                </div>
                <div className="border-b-2 border-border">
                  {componentRows.filter(r => r.value).map(r => (
                    <div key={r.label} className="flex items-center border-b border-border/50 last:border-0">
                      <span className="w-28 shrink-0 px-4 py-2 text-[9px] font-bold uppercase tracking-widest text-muted-foreground">{r.label}</span>
                      <span className={`flex-1 px-4 py-2 text-sm font-mono break-all ${r.color}`}>{r.value}</span>
                      <button onClick={() => { copyToClipboard(r.value); toast.success(`${r.label} copied`); }} aria-label={`Copy ${r.label}`} className="px-3 text-muted-foreground hover:text-accent"><Copy className="w-3 h-3" /></button>
                    </div>
                  ))}
                </div>
                {parsed.params.length > 0 && (
                  <div className="p-4 flex-1">
                    <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">QUERY PARAMETERS — {parsed.params.length}</span>
                    <div className="space-y-1">
                      {parsed.params.map(p => (
                        <div key={p.id} className="flex items-center gap-2 border-2 border-border p-2">
                          <span className="text-xs font-mono font-bold text-cyan-400">{p.key}</span>
                          <span className="text-muted-foreground">=</span>
                          <span className="text-xs font-mono text-foreground/80 flex-1 break-all">{p.value}</span>
                          <span className="text-[8px] font-mono text-muted-foreground">{decodeURIComponent(p.value) !== p.value ? `→ ${decodeURIComponent(p.value)}` : ""}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <span className="text-sm text-red-400 font-bold uppercase">INVALID URL</span>
              </div>
            )}
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
