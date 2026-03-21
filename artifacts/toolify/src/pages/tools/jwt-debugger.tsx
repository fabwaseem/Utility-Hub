import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

function base64UrlDecode(str: string): string {
  try {
    const padded = str.replace(/-/g, "+").replace(/_/g, "/");
    const pad = padded.length % 4;
    const full = pad ? padded + "=".repeat(4 - pad) : padded;
    return new TextDecoder().decode(Uint8Array.from(atob(full), c => c.charCodeAt(0)));
  } catch {
    return "";
  }
}

const SAMPLE_JWTS = [
  { name: "STANDARD", token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE5MTYyMzkwMjIsInJvbGUiOiJhZG1pbiJ9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c" },
  { name: "RS256", token: "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6ImtleS0xIn0.eyJpc3MiOiJodHRwczovL2F1dGguZXhhbXBsZS5jb20iLCJzdWIiOiJ1c2VyXzEyMyIsImF1ZCI6ImFwaS5leGFtcGxlLmNvbSIsImV4cCI6MTkyMDAwMDAwMCwiaWF0IjoxNjAwMDAwMDAwLCJzY29wZSI6InJlYWQgd3JpdGUifQ.placeholder-signature" },
  { name: "MINIMAL", token: "eyJhbGciOiJIUzI1NiJ9.eyJ1c2VyIjoiYWxpY2UifQ.placeholder" },
  { name: "WITH CLAIMS", token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzQ1NiIsIm5hbWUiOiJKYW5lIFNtaXRoIiwiZW1haWwiOiJqYW5lQGV4YW1wbGUuY29tIiwicm9sZXMiOlsiYWRtaW4iLCJlZGl0b3IiXSwiaWF0IjoxNjAwMDAwMDAwLCJleHAiOjE5MDAwMDAwMDAsImlzcyI6Imh0dHBzOi8vYXV0aC5leGFtcGxlLmNvbSIsImF1ZCI6Imh0dHBzOi8vYXBpLmV4YW1wbGUuY29tIn0.fake-signature" },
];

const CLAIM_DESCRIPTIONS: Record<string, string> = {
  sub: "Subject — unique user identifier",
  iss: "Issuer — who created this token",
  aud: "Audience — intended recipient",
  exp: "Expiration — token expires after",
  iat: "Issued At — token creation time",
  nbf: "Not Before — valid after this time",
  jti: "JWT ID — unique token identifier",
  name: "Full name of the user",
  email: "Email address",
  role: "User role",
  roles: "User roles",
  scope: "Access scopes",
  kid: "Key ID — signing key identifier",
  alg: "Algorithm — signing algorithm",
  typ: "Type — token type",
};

export default function JWTDebuggerTool() {
  const [token, setToken] = useState(SAMPLE_JWTS[0].token);

  const decoded = useMemo(() => {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    try {
      const headerStr = base64UrlDecode(parts[0]);
      const payloadStr = base64UrlDecode(parts[1]);
      const header = JSON.parse(headerStr);
      const payload = JSON.parse(payloadStr);
      return { header, payload, signature: parts[2], headerRaw: headerStr, payloadRaw: payloadStr };
    } catch {
      return null;
    }
  }, [token]);

  const expStatus = useMemo(() => {
    if (!decoded?.payload?.exp) return null;
    const exp = decoded.payload.exp * 1000;
    const now = Date.now();
    if (exp < now) return { status: "EXPIRED", color: "text-red-400", time: new Date(exp).toISOString() };
    return { status: "VALID", color: "text-green-400", time: new Date(exp).toISOString() };
  }, [decoded]);

  const formatTimestamp = (ts: number) => {
    try { return new Date(ts * 1000).toISOString().replace("T", " ").slice(0, 19); } catch { return String(ts); }
  };

  return (
    <>
      <Navbar />
      <ToolLayout id="jwt-debugger">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Token</span>
              <Button variant="outline" size="sm" onClick={() => setToken("")}><RotateCcw className="w-3 h-3 mr-1" /> CLEAR</Button>
            </div>

            <div>
              <Label>JWT TOKEN</Label>
              <textarea value={token} onChange={e => setToken(e.target.value.trim())} className="w-full bg-muted border-2 border-border px-3 py-2 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground resize-none min-h-[120px] break-all" spellCheck={false} placeholder="Paste JWT token here..." />
              <div className="flex items-center gap-2 mt-1">
                <span className={`w-2 h-2 ${decoded ? "bg-green-400" : token ? "bg-red-400" : "bg-muted-foreground"}`} />
                <span className="text-[9px] text-muted-foreground">{decoded ? "Valid JWT structure" : token ? "Invalid JWT" : "Paste a token"}</span>
              </div>
            </div>

            <div>
              <Label>SAMPLES</Label>
              <div className="grid grid-cols-2 gap-1 mt-1">
                {SAMPLE_JWTS.map(s => (
                  <button key={s.name} onClick={() => setToken(s.token)} className="border-2 border-border px-2 py-1.5 text-[8px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{s.name}</button>
                ))}
              </div>
            </div>

            {decoded && (
              <Button variant="outline" className="w-full" onClick={() => { copyToClipboard(JSON.stringify(decoded.payload, null, 2)); toast.success("Payload copied"); }}><Copy className="w-3 h-3 mr-2" /> COPY PAYLOAD</Button>
            )}
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            {decoded ? (
              <>
                <div className="border-b-2 border-border p-4 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-accent">DECODED</span>
                  {expStatus && (
                    <span className={`text-[9px] font-bold uppercase tracking-widest ${expStatus.color}`}>{expStatus.status}</span>
                  )}
                </div>

                <div className="border-b-2 border-border p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-widest text-blue-400">HEADER</span>
                    <button onClick={() => { copyToClipboard(JSON.stringify(decoded.header, null, 2)); toast.success("Header copied"); }} aria-label="Copy header" className="text-muted-foreground hover:text-accent"><Copy className="w-3 h-3" /></button>
                  </div>
                  <pre className="bg-blue-400/10 border-2 border-blue-400/30 p-3 text-xs font-mono whitespace-pre-wrap">{JSON.stringify(decoded.header, null, 2)}</pre>
                  <div className="mt-2 space-y-1">
                    {Object.entries(decoded.header).map(([k, v]) => (
                      <div key={k} className="flex items-center gap-2">
                        <span className="text-[9px] font-mono font-bold text-blue-400 w-10">{k}</span>
                        <span className="text-[9px] text-muted-foreground">{CLAIM_DESCRIPTIONS[k] || ""}</span>
                        <span className="text-xs font-mono text-foreground/70 ml-auto">{String(v)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-b-2 border-border p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-widest text-purple-400">PAYLOAD</span>
                    <button onClick={() => { copyToClipboard(JSON.stringify(decoded.payload, null, 2)); toast.success("Payload copied"); }} aria-label="Copy payload" className="text-muted-foreground hover:text-accent"><Copy className="w-3 h-3" /></button>
                  </div>
                  <pre className="bg-purple-400/10 border-2 border-purple-400/30 p-3 text-xs font-mono whitespace-pre-wrap max-h-[150px] overflow-auto">{JSON.stringify(decoded.payload, null, 2)}</pre>
                  <div className="mt-2 space-y-1">
                    {Object.entries(decoded.payload).map(([k, v]) => (
                      <div key={k} className="flex items-center gap-2">
                        <span className="text-[9px] font-mono font-bold text-purple-400 w-12 shrink-0">{k}</span>
                        <span className="text-[9px] text-muted-foreground shrink-0">{CLAIM_DESCRIPTIONS[k] || ""}</span>
                        <span className="text-xs font-mono text-foreground/70 ml-auto break-all text-right max-w-[200px]">
                          {(k === "exp" || k === "iat" || k === "nbf") && typeof v === "number" ? formatTimestamp(v) : typeof v === "object" ? JSON.stringify(v) : String(v)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 flex-1">
                  <span className="text-xs font-bold uppercase tracking-widest text-orange-400 block mb-2">SIGNATURE</span>
                  <pre className="bg-orange-400/10 border-2 border-orange-400/30 p-3 text-xs font-mono break-all">{decoded.signature}</pre>
                  <p className="text-[9px] text-muted-foreground mt-2">Signature verification requires the secret key and is not performed client-side.</p>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <span className="text-sm text-muted-foreground font-bold uppercase">{token ? "INVALID JWT FORMAT" : "PASTE A JWT TOKEN"}</span>
              </div>
            )}
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
