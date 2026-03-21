import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, AlertTriangle, CheckCircle, Clock } from "lucide-react";

const SAMPLE_JWT = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE5MTYyMzkwMjJ9.4S5J8V4wq6k8d1Vv9CrPJt2P_1Y4eC1d-mFz4cB8Dhs";

function base64UrlDecode(str: string): string {
  let base64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const pad = base64.length % 4;
  if (pad) base64 += "=".repeat(4 - pad);
  try {
    return decodeURIComponent(
      atob(base64).split("").map(c => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)).join("")
    );
  } catch {
    return atob(base64);
  }
}

function decodeJWT(token: string) {
  const parts = token.trim().split(".");
  if (parts.length !== 3) return { error: "Invalid JWT: expected 3 parts separated by dots", header: null, payload: null, signature: null };

  try {
    const header = JSON.parse(base64UrlDecode(parts[0]));
    const payload = JSON.parse(base64UrlDecode(parts[1]));
    return { error: null, header, payload, signature: parts[2] };
  } catch (e: any) {
    return { error: `Failed to decode: ${e.message}`, header: null, payload: null, signature: null };
  }
}

function formatTimestamp(ts: number): string {
  try {
    return new Date(ts * 1000).toLocaleString("en-US", {
      year: "numeric", month: "short", day: "numeric",
      hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false,
    });
  } catch {
    return "Invalid date";
  }
}

export default function JWT() {
  const [token, setToken] = useState(SAMPLE_JWT);

  const decoded = useMemo(() => decodeJWT(token), [token]);

  const now = Math.floor(Date.now() / 1000);
  const isExpired = decoded.payload?.exp ? decoded.payload.exp < now : false;
  const expiresIn = decoded.payload?.exp ? decoded.payload.exp - now : null;

  const timelineWidth = useMemo(() => {
    if (!decoded.payload?.iat || !decoded.payload?.exp) return null;
    const iat = decoded.payload.iat;
    const exp = decoded.payload.exp;
    const total = exp - iat;
    if (total <= 0) return null;
    const elapsed = Math.min(now - iat, total);
    return Math.max(0, Math.min(100, (elapsed / total) * 100));
  }, [decoded.payload, now]);

  return (
    <>
      <Navbar />
      <ToolLayout id="jwt">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border flex flex-col min-h-[500px]">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">JWT TOKEN</span>
              <Button variant="ghost" size="sm" onClick={() => setToken(SAMPLE_JWT)}>SAMPLE</Button>
            </div>
            <textarea
              value={token}
              onChange={e => setToken(e.target.value)}
              className="flex-1 bg-transparent p-4 font-mono text-sm resize-none focus:outline-none min-h-[200px] text-foreground break-all"
              placeholder="Paste your JWT token here..."
              spellCheck={false}
            />

            {decoded.error && (
              <div className="border-t-2 border-red-500/30 p-4 flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
                <span className="text-sm text-red-400 font-mono">{decoded.error}</span>
              </div>
            )}

            {decoded.payload && (
              <div className="border-t-2 border-border p-4 space-y-4">
                <div className="flex items-center gap-3">
                  {isExpired ? (
                    <div className="flex items-center gap-2 text-red-400">
                      <AlertTriangle className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase tracking-widest">EXPIRED</span>
                    </div>
                  ) : decoded.payload.exp ? (
                    <div className="flex items-center gap-2 text-blue-400">
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase tracking-widest">DECODED (NOT EXPIRED)</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="w-4 h-4" />
                      <span className="text-xs font-bold uppercase tracking-widest">DECODED (NO EXPIRY SET)</span>
                    </div>
                  )}
                </div>

                {decoded.payload.iat && (
                  <div className="text-xs font-mono">
                    <span className="text-muted-foreground">ISSUED: </span>
                    <span className="text-foreground">{formatTimestamp(decoded.payload.iat)}</span>
                  </div>
                )}
                {decoded.payload.exp && (
                  <div className="text-xs font-mono">
                    <span className="text-muted-foreground">EXPIRES: </span>
                    <span className={isExpired ? "text-red-400" : "text-foreground"}>{formatTimestamp(decoded.payload.exp)}</span>
                    {expiresIn !== null && !isExpired && (
                      <span className="text-accent ml-2">({Math.floor(expiresIn / 86400)}d {Math.floor((expiresIn % 86400) / 3600)}h left)</span>
                    )}
                  </div>
                )}

                {timelineWidth !== null && (
                  <div>
                    <Label>TOKEN TIMELINE</Label>
                    <div className="w-full h-3 bg-muted border-2 border-border mt-2 relative">
                      <div className={`h-full transition-all ${isExpired ? "bg-red-500" : "bg-accent"}`} style={{ width: `${timelineWidth}%` }} />
                      <div className="absolute top-4 left-0 text-[9px] font-mono text-muted-foreground">ISSUED</div>
                      <div className="absolute top-4 right-0 text-[9px] font-mono text-muted-foreground">EXPIRY</div>
                    </div>
                  </div>
                )}

                <p className="text-[10px] uppercase tracking-widest text-muted-foreground border-t-2 border-border pt-3">
                  Decoded client-side only. Your token never leaves your browser.
                </p>
              </div>
            )}
          </div>

          <div className="bg-background border-2 border-border flex flex-col min-h-[500px]">
            {decoded.header && (
              <div className="flex flex-col">
                <div className="border-b-2 border-border p-4 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-accent">HEADER</span>
                  <Button variant="ghost" size="sm" onClick={() => { copyToClipboard(JSON.stringify(decoded.header, null, 2)); toast.success("Header copied"); }}><Copy className="w-3 h-3 mr-1" /> COPY</Button>
                </div>
                <pre className="p-4 font-mono text-sm overflow-auto text-foreground/90">{JSON.stringify(decoded.header, null, 2)}</pre>
              </div>
            )}

            {decoded.payload && (
              <div className="flex flex-col border-t-2 border-border">
                <div className="border-b-2 border-border p-4 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-widest text-accent">PAYLOAD</span>
                  <Button variant="ghost" size="sm" onClick={() => { copyToClipboard(JSON.stringify(decoded.payload, null, 2)); toast.success("Payload copied"); }}><Copy className="w-3 h-3 mr-1" /> COPY</Button>
                </div>
                <pre className="p-4 font-mono text-sm overflow-auto text-foreground/90 flex-1">{JSON.stringify(decoded.payload, null, 2)}</pre>
              </div>
            )}

            {decoded.signature && (
              <div className="flex flex-col border-t-2 border-border">
                <div className="border-b-2 border-border p-4">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">SIGNATURE</span>
                </div>
                <div className="p-4 font-mono text-xs text-muted-foreground break-all">{decoded.signature}</div>
              </div>
            )}
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
