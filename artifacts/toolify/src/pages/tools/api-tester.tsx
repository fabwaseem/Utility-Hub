import { useState, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, Send, RotateCcw, Plus, X, Loader2, Save } from "lucide-react";

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

interface Header { key: string; value: string; }
interface SavedRequest { name: string; method: Method; url: string; headers: Header[]; body: string; }

interface ResponseData {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body: string;
  time: number;
  size: number;
}

const METHOD_COLORS: Record<Method, string> = {
  GET: "text-green-400", POST: "text-blue-400", PUT: "text-yellow-400",
  PATCH: "text-orange-400", DELETE: "text-red-400",
};

const PRESETS: SavedRequest[] = [
  { name: "JSONPLACEHOLDER", method: "GET", url: "https://jsonplaceholder.typicode.com/posts/1", headers: [], body: "" },
  { name: "USERS LIST", method: "GET", url: "https://jsonplaceholder.typicode.com/users", headers: [], body: "" },
  { name: "CREATE POST", method: "POST", url: "https://jsonplaceholder.typicode.com/posts", headers: [{ key: "Content-Type", value: "application/json" }], body: '{\n  "title": "Hello",\n  "body": "World",\n  "userId": 1\n}' },
  { name: "HTTPBIN", method: "GET", url: "https://httpbin.org/get", headers: [], body: "" },
];

export default function ApiTester() {
  const [method, setMethod] = useState<Method>("GET");
  const [url, setUrl] = useState("https://jsonplaceholder.typicode.com/posts/1");
  const [headers, setHeaders] = useState<Header[]>([]);
  const [body, setBody] = useState("");
  const [response, setResponse] = useState<ResponseData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState<SavedRequest[]>(() => {
    try { return JSON.parse(localStorage.getItem("toolify-api-saved") || "[]"); } catch { return []; }
  });
  const [activeTab, setActiveTab] = useState<"body" | "headers">("body");

  const sendRequest = useCallback(async () => {
    setLoading(true);
    setError("");
    setResponse(null);
    const start = performance.now();

    try {
      const fetchOpts: RequestInit = { method };
      const headerObj: Record<string, string> = {};
      headers.filter(h => h.key.trim()).forEach(h => { headerObj[h.key] = h.value; });
      if (Object.keys(headerObj).length > 0) fetchOpts.headers = headerObj;
      if (body.trim() && method !== "GET") fetchOpts.body = body;

      const res = await fetch(url, fetchOpts);
      const elapsed = Math.round(performance.now() - start);
      const text = await res.text();

      const resHeaders: Record<string, string> = {};
      res.headers.forEach((v, k) => { resHeaders[k] = v; });

      let formatted = text;
      try { formatted = JSON.stringify(JSON.parse(text), null, 2); } catch {}

      setResponse({
        status: res.status,
        statusText: res.statusText,
        headers: resHeaders,
        body: formatted,
        time: elapsed,
        size: new TextEncoder().encode(text).length,
      });
    } catch (e: any) {
      setError(e.message || "Request failed");
    } finally {
      setLoading(false);
    }
  }, [method, url, headers, body]);

  const addHeader = () => setHeaders([...headers, { key: "", value: "" }]);
  const removeHeader = (i: number) => setHeaders(headers.filter((_, idx) => idx !== i));
  const updateHeader = (i: number, field: "key" | "value", val: string) => {
    const h = [...headers];
    h[i] = { ...h[i], [field]: val };
    setHeaders(h);
  };

  const saveRequest = () => {
    const name = `${method} ${new URL(url).pathname}`.slice(0, 30);
    const req: SavedRequest = { name, method, url, headers, body };
    const newSaved = [req, ...saved].slice(0, 10);
    setSaved(newSaved);
    try { localStorage.setItem("toolify-api-saved", JSON.stringify(newSaved)); } catch {}
    toast.success("Request saved");
  };

  const loadRequest = (req: SavedRequest) => {
    setMethod(req.method);
    setUrl(req.url);
    setHeaders(req.headers);
    setBody(req.body);
  };

  const reset = () => {
    setMethod("GET");
    setUrl("https://jsonplaceholder.typicode.com/posts/1");
    setHeaders([]);
    setBody("");
    setResponse(null);
    setError("");
  };

  function formatBytes(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return (
    <>
      <Navbar />
      <ToolLayout id="api-tester">
        <div className="grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-5 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Request</span>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" onClick={saveRequest}><Save className="w-3 h-3 mr-1" /> SAVE</Button>
                <Button variant="ghost" size="sm" onClick={reset}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
              </div>
            </div>

            <div className="flex gap-1">
              {(["GET", "POST", "PUT", "PATCH", "DELETE"] as Method[]).map(m => (
                <button key={m} onClick={() => setMethod(m)} className={`border-2 px-2 py-1.5 text-[10px] font-bold uppercase tracking-widest transition-colors ${method === m ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{m}</button>
              ))}
            </div>

            <div>
              <Label>URL</Label>
              <Input value={url} onChange={e => setUrl(e.target.value)} className="mt-1 font-mono text-sm" spellCheck={false} placeholder="https://api.example.com/endpoint" />
            </div>

            <div className="flex gap-1">
              <button onClick={() => setActiveTab("headers")} className={`border-2 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest transition-colors flex-1 ${activeTab === "headers" ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>HEADERS ({headers.length})</button>
              <button onClick={() => setActiveTab("body")} className={`border-2 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest transition-colors flex-1 ${activeTab === "body" ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>BODY</button>
            </div>

            {activeTab === "headers" && (
              <div className="space-y-2">
                {headers.map((h, i) => (
                  <div key={i} className="flex gap-1">
                    <Input value={h.key} onChange={e => updateHeader(i, "key", e.target.value)} placeholder="Key" className="font-mono text-xs flex-1" />
                    <Input value={h.value} onChange={e => updateHeader(i, "value", e.target.value)} placeholder="Value" className="font-mono text-xs flex-1" />
                    <Button variant="ghost" size="icon" onClick={() => removeHeader(i)}><X className="w-3 h-3" /></Button>
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={addHeader}><Plus className="w-3 h-3 mr-1" /> ADD HEADER</Button>
              </div>
            )}

            {activeTab === "body" && method !== "GET" && (
              <textarea
                value={body}
                onChange={e => setBody(e.target.value)}
                className="w-full bg-muted border-2 border-border p-3 font-mono text-sm resize-none min-h-[120px] focus:outline-none focus:border-accent text-foreground"
                spellCheck={false}
                placeholder='{\n  "key": "value"\n}'
              />
            )}

            <Button className="w-full" onClick={sendRequest} disabled={loading || !url.trim()}>
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
              SEND REQUEST
            </Button>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-2 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => loadRequest(p)} className="border-2 border-border px-3 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors text-left">{p.name}</button>
                ))}
              </div>
            </div>

            {saved.length > 0 && (
              <div>
                <Label>SAVED REQUESTS</Label>
                <div className="space-y-1 mt-2">
                  {saved.map((s, i) => (
                    <button key={i} onClick={() => loadRequest(s)} className="w-full border-2 border-border px-3 py-2 text-xs font-mono text-muted-foreground hover:border-accent transition-colors text-left flex items-center gap-2">
                      <span className={`font-bold ${METHOD_COLORS[s.method]}`}>{s.method}</span>
                      <span className="truncate">{s.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            {error && (
              <div className="border-b-2 border-red-500/30 p-4">
                <span className="text-sm text-red-400 font-mono">{error}</span>
              </div>
            )}

            {response && (
              <>
                <div className="border-b-2 border-border p-4 flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-4">
                    <span className={`text-lg font-bold font-mono ${response.status < 300 ? "text-green-400" : response.status < 400 ? "text-yellow-400" : "text-red-400"}`}>
                      {response.status} {response.statusText}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs font-mono text-muted-foreground">
                    <span>{response.time}ms</span>
                    <span>{formatBytes(response.size)}</span>
                  </div>
                </div>
                <div className="flex-1 overflow-auto">
                  <div className="p-4 flex items-center justify-between border-b-2 border-border">
                    <span className="text-xs font-bold uppercase tracking-widest text-accent">RESPONSE BODY</span>
                    <Button variant="ghost" size="sm" onClick={() => { copyToClipboard(response.body); toast.success("Response copied"); }}><Copy className="w-3 h-3 mr-1" /> COPY</Button>
                  </div>
                  <pre className="p-4 font-mono text-sm overflow-auto text-foreground/90 whitespace-pre-wrap">{response.body}</pre>
                </div>

                <div className="border-t-2 border-border p-4">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">RESPONSE HEADERS</span>
                  <div className="space-y-1 max-h-32 overflow-auto">
                    {Object.entries(response.headers).map(([k, v]) => (
                      <div key={k} className="text-xs font-mono">
                        <span className="text-accent">{k}: </span>
                        <span className="text-foreground/80">{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {!response && !error && !loading && (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <Send className="w-12 h-12 mx-auto mb-4 opacity-20" />
                  <p className="text-sm font-bold uppercase tracking-widest">Send a request to see the response</p>
                </div>
              </div>
            )}

            {loading && (
              <div className="flex-1 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-accent" />
              </div>
            )}
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
