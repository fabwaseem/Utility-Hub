import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, Search } from "lucide-react";

interface StatusCode {
  code: number;
  name: string;
  description: string;
  category: string;
}

const STATUS_CODES: StatusCode[] = [
  { code: 100, name: "Continue", description: "The server has received the request headers, and the client should proceed to send the request body.", category: "1xx" },
  { code: 101, name: "Switching Protocols", description: "The server is switching protocols as requested by the client (e.g., upgrading to WebSocket).", category: "1xx" },
  { code: 200, name: "OK", description: "The request has succeeded. The response body contains the requested resource.", category: "2xx" },
  { code: 201, name: "Created", description: "The request has been fulfilled and has resulted in one or more new resources being created.", category: "2xx" },
  { code: 202, name: "Accepted", description: "The request has been accepted for processing, but the processing has not been completed.", category: "2xx" },
  { code: 204, name: "No Content", description: "The server successfully processed the request but is not returning any content.", category: "2xx" },
  { code: 206, name: "Partial Content", description: "The server is delivering only part of the resource due to a range header sent by the client.", category: "2xx" },
  { code: 301, name: "Moved Permanently", description: "The URL of the requested resource has been changed permanently. The new URL is given in the response.", category: "3xx" },
  { code: 302, name: "Found", description: "The URI of requested resource has been changed temporarily. Further changes might be made in the future.", category: "3xx" },
  { code: 304, name: "Not Modified", description: "The resource has not been modified since the version specified by the request headers.", category: "3xx" },
  { code: 307, name: "Temporary Redirect", description: "The request should be repeated with another URI but future requests should still use the original URI.", category: "3xx" },
  { code: 308, name: "Permanent Redirect", description: "The request and all future requests should be repeated using another URI.", category: "3xx" },
  { code: 400, name: "Bad Request", description: "The server cannot process the request due to malformed syntax, invalid request message framing, or deceptive request routing.", category: "4xx" },
  { code: 401, name: "Unauthorized", description: "Authentication is required. The client must authenticate itself to get the requested response.", category: "4xx" },
  { code: 403, name: "Forbidden", description: "The client does not have access rights to the content. Unlike 401, the client's identity is known.", category: "4xx" },
  { code: 404, name: "Not Found", description: "The server cannot find the requested resource. The URL is not recognized or the endpoint is valid but the resource does not exist.", category: "4xx" },
  { code: 405, name: "Method Not Allowed", description: "The request method is known by the server but is not supported by the target resource.", category: "4xx" },
  { code: 408, name: "Request Timeout", description: "The server would like to shut down this unused connection. Some servers send this even without prior request.", category: "4xx" },
  { code: 409, name: "Conflict", description: "The request conflicts with the current state of the server (e.g., edit conflicts, duplicate entries).", category: "4xx" },
  { code: 410, name: "Gone", description: "The content has been permanently deleted from server, with no forwarding address.", category: "4xx" },
  { code: 413, name: "Payload Too Large", description: "Request entity is larger than limits defined by server.", category: "4xx" },
  { code: 415, name: "Unsupported Media Type", description: "The media format of the requested data is not supported by the server.", category: "4xx" },
  { code: 418, name: "I'm a Teapot", description: "The server refuses the attempt to brew coffee with a teapot (RFC 2324).", category: "4xx" },
  { code: 422, name: "Unprocessable Entity", description: "The request was well-formed but was unable to be followed due to semantic errors.", category: "4xx" },
  { code: 429, name: "Too Many Requests", description: "The user has sent too many requests in a given amount of time (rate limiting).", category: "4xx" },
  { code: 500, name: "Internal Server Error", description: "The server has encountered a situation it does not know how to handle.", category: "5xx" },
  { code: 501, name: "Not Implemented", description: "The request method is not supported by the server and cannot be handled.", category: "5xx" },
  { code: 502, name: "Bad Gateway", description: "The server, acting as a gateway, received an invalid response from the upstream server.", category: "5xx" },
  { code: 503, name: "Service Unavailable", description: "The server is not ready to handle the request. Common causes include maintenance or overloading.", category: "5xx" },
  { code: 504, name: "Gateway Timeout", description: "The server is acting as a gateway and did not receive a timely response from the upstream server.", category: "5xx" },
];

const CATEGORIES = ["all", "1xx", "2xx", "3xx", "4xx", "5xx"];
const CAT_NAMES: Record<string, string> = { "1xx": "INFORMATIONAL", "2xx": "SUCCESS", "3xx": "REDIRECTION", "4xx": "CLIENT ERROR", "5xx": "SERVER ERROR" };
const CAT_COLORS: Record<string, string> = { "1xx": "text-blue-400", "2xx": "text-green-400", "3xx": "text-yellow-400", "4xx": "text-orange-400", "5xx": "text-red-400" };

export default function HTTPStatus() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [selected, setSelected] = useState<StatusCode | null>(null);

  const filtered = useMemo(() => {
    return STATUS_CODES.filter(s => {
      if (category !== "all" && s.category !== category) return false;
      if (search) {
        const q = search.toLowerCase();
        return s.code.toString().includes(q) || s.name.toLowerCase().includes(q) || s.description.toLowerCase().includes(q);
      }
      return true;
    });
  }, [search, category]);

  const catCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    STATUS_CODES.forEach(s => { counts[s.category] = (counts[s.category] || 0) + 1; });
    return counts;
  }, []);

  return (
    <>
      <Navbar />
      <ToolLayout id="http-status">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground block">REFERENCE — {STATUS_CODES.length} CODES</span>

            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
              <Input value={search} onChange={e => setSearch(e.target.value)} className="pl-9 font-mono" placeholder="Search by code or name..." spellCheck={false} />
            </div>

            <div className="flex flex-wrap gap-1">
              {CATEGORIES.map(c => (
                <button key={c} onClick={() => setCategory(c)} className={`border-2 px-2 py-1 text-[9px] font-bold uppercase tracking-widest transition-colors ${category === c ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{c === "all" ? "ALL" : `${c} ${CAT_NAMES[c] || ""}`}</button>
              ))}
            </div>

            <div className="grid grid-cols-5 gap-1">
              {CATEGORIES.filter(c => c !== "all").map(c => (
                <div key={c} className="border-2 border-border p-2 text-center">
                  <div className={`text-lg font-bold font-mono ${CAT_COLORS[c]}`}>{catCounts[c] || 0}</div>
                  <div className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground">{c}</div>
                </div>
              ))}
            </div>

            <div className="space-y-0 divide-y divide-border">
              {filtered.map(s => (
                <button key={s.code} onClick={() => setSelected(s)} className={`w-full flex items-center gap-3 py-2.5 px-1 text-left group hover:bg-accent/10 transition-colors ${selected?.code === s.code ? "bg-accent/10" : ""}`}>
                  <span className={`text-lg font-bold font-mono w-12 ${CAT_COLORS[s.category]}`}>{s.code}</span>
                  <span className="text-sm font-bold text-foreground group-hover:text-accent transition-colors">{s.name}</span>
                </button>
              ))}
              {filtered.length === 0 && <p className="text-sm text-muted-foreground py-4 text-center">No matching status codes</p>}
            </div>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            {selected ? (
              <>
                <div className="border-b-2 border-border p-6 text-center">
                  <div className={`text-7xl font-bold font-mono ${CAT_COLORS[selected.category]}`}>{selected.code}</div>
                  <div className="text-2xl font-bold uppercase tracking-tighter mt-2">{selected.name}</div>
                  <span className={`inline-block mt-2 border-2 px-3 py-1 text-[10px] font-bold uppercase tracking-widest ${CAT_COLORS[selected.category]} border-current`}>{CAT_NAMES[selected.category]}</span>
                </div>
                <div className="border-b-2 border-border p-6">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">DESCRIPTION</span>
                  <p className="text-sm text-foreground/80 leading-relaxed">{selected.description}</p>
                </div>
                <div className="border-b-2 border-border p-6 space-y-2">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">CODE SNIPPETS</span>
                  <div className="relative">
                    <pre className="bg-muted border-2 border-border p-3 text-xs font-mono">HTTP/1.1 {selected.code} {selected.name}</pre>
                    <Button variant="ghost" size="icon" aria-label="Copy HTTP header" className="absolute top-1 right-1" onClick={() => { copyToClipboard(`HTTP/1.1 ${selected.code} ${selected.name}`); toast.success("Copied"); }}><Copy className="w-3 h-3" /></Button>
                  </div>
                  <div className="relative">
                    <pre className="bg-muted border-2 border-border p-3 text-xs font-mono">res.status({selected.code}).json({`{ error: "${selected.name}" }`});</pre>
                    <Button variant="ghost" size="icon" aria-label="Copy Express snippet" className="absolute top-1 right-1" onClick={() => { copyToClipboard(`res.status(${selected.code}).json({ error: "${selected.name}" });`); toast.success("Copied"); }}><Copy className="w-3 h-3" /></Button>
                  </div>
                  <div className="relative">
                    <pre className="bg-muted border-2 border-border p-3 text-xs font-mono">new Response(null, {`{ status: ${selected.code} }`})</pre>
                    <Button variant="ghost" size="icon" aria-label="Copy Response snippet" className="absolute top-1 right-1" onClick={() => { copyToClipboard(`new Response(null, { status: ${selected.code} })`); toast.success("Copied"); }}><Copy className="w-3 h-3" /></Button>
                  </div>
                </div>
                <div className="flex-1 p-6">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">COMMON USE CASES</span>
                  <ul className="space-y-1 text-sm text-foreground/70">
                    {selected.code === 200 && <><li>• Successful GET request returning data</li><li>• Successful PUT/PATCH update</li><li>• Search results (even if empty)</li></>}
                    {selected.code === 201 && <><li>• Successful POST creating a resource</li><li>• User registration</li><li>• File upload completion</li></>}
                    {selected.code === 204 && <><li>• Successful DELETE request</li><li>• Update with no response body needed</li></>}
                    {selected.code === 301 && <><li>• Domain migration</li><li>• URL structure change</li><li>• HTTP to HTTPS redirect</li></>}
                    {selected.code === 400 && <><li>• Invalid JSON body</li><li>• Missing required fields</li><li>• Validation errors</li></>}
                    {selected.code === 401 && <><li>• Missing authentication token</li><li>• Expired session</li><li>• Invalid credentials</li></>}
                    {selected.code === 403 && <><li>• Insufficient permissions</li><li>• IP blocked</li><li>• Rate limit exceeded</li></>}
                    {selected.code === 404 && <><li>• Resource not found</li><li>• Invalid URL</li><li>• Deleted resource</li></>}
                    {selected.code === 429 && <><li>• API rate limiting</li><li>• Too many login attempts</li><li>• Brute force protection</li></>}
                    {selected.code === 500 && <><li>• Unhandled exception</li><li>• Database connection failure</li><li>• Unexpected server crash</li></>}
                    {![200, 201, 204, 301, 400, 401, 403, 404, 429, 500].includes(selected.code) && <li>• Refer to HTTP specification for details</li>}
                  </ul>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground">SELECT A STATUS CODE</p>
              </div>
            )}
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
