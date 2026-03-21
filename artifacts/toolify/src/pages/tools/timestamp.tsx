import { useState, useMemo, useEffect } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Clock, RefreshCw } from "lucide-react";

type Mode = "ts-to-date" | "date-to-ts";

const COMMON_EPOCHS: { name: string; ts: number }[] = [
  { name: "UNIX EPOCH", ts: 0 },
  { name: "Y2K", ts: 946684800 },
  { name: "Y2K38 BUG", ts: 2147483647 },
  { name: "JAN 1 2020", ts: 1577836800 },
  { name: "JAN 1 2025", ts: 1735689600 },
  { name: "JAN 1 2030", ts: 1893456000 },
];

const DATE_FORMATS: { name: string; fn: (d: Date) => string }[] = [
  { name: "ISO 8601", fn: d => d.toISOString() },
  { name: "UTC STRING", fn: d => d.toUTCString() },
  { name: "LOCAL", fn: d => d.toLocaleString() },
  { name: "DATE ONLY", fn: d => d.toISOString().split("T")[0] },
  { name: "TIME ONLY", fn: d => d.toISOString().split("T")[1].replace("Z", "") },
  { name: "UNIX (S)", fn: d => Math.floor(d.getTime() / 1000).toString() },
  { name: "UNIX (MS)", fn: d => d.getTime().toString() },
  { name: "RFC 2822", fn: d => d.toUTCString().replace("GMT", "+0000") },
  { name: "RELATIVE", fn: d => getRelativeTime(d) },
];

function getRelativeTime(d: Date): string {
  const diff = Date.now() - d.getTime();
  const abs = Math.abs(diff);
  const future = diff < 0;
  const prefix = future ? "in " : "";
  const suffix = future ? "" : " ago";

  if (abs < 60000) return `${prefix}${Math.floor(abs / 1000)} seconds${suffix}`;
  if (abs < 3600000) return `${prefix}${Math.floor(abs / 60000)} minutes${suffix}`;
  if (abs < 86400000) return `${prefix}${Math.floor(abs / 3600000)} hours${suffix}`;
  if (abs < 2592000000) return `${prefix}${Math.floor(abs / 86400000)} days${suffix}`;
  if (abs < 31536000000) return `${prefix}${Math.floor(abs / 2592000000)} months${suffix}`;
  return `${prefix}${Math.floor(abs / 31536000000)} years${suffix}`;
}

export default function Timestamp() {
  const [mode, setMode] = useState<Mode>("ts-to-date");
  const [tsInput, setTsInput] = useState(Math.floor(Date.now() / 1000).toString());
  const [dateInput, setDateInput] = useState("");
  const [liveNow, setLiveNow] = useState(Math.floor(Date.now() / 1000));
  const [unit, setUnit] = useState<"s" | "ms">("s");

  useEffect(() => {
    const iv = setInterval(() => setLiveNow(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    const now = new Date();
    const local = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}T${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
    setDateInput(local);
  }, []);

  const parsedDate = useMemo(() => {
    if (mode === "ts-to-date") {
      const num = parseInt(tsInput);
      if (isNaN(num)) return null;
      return new Date(unit === "ms" ? num : num * 1000);
    } else {
      const d = new Date(dateInput);
      return isNaN(d.getTime()) ? null : d;
    }
  }, [mode, tsInput, dateInput, unit]);

  const isValid = parsedDate !== null && !isNaN(parsedDate.getTime());

  const toLocalDatetime = (d: Date): string => {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}:${String(d.getSeconds()).padStart(2, "0")}`;
  };

  const setNow = () => {
    const now = new Date();
    setTsInput(unit === "ms" ? now.getTime().toString() : Math.floor(now.getTime() / 1000).toString());
    setDateInput(toLocalDatetime(now));
  };

  const dayOfYear = isValid ? Math.floor((parsedDate.getTime() - new Date(parsedDate.getFullYear(), 0, 0).getTime()) / 86400000) : 0;
  const weekOfYear = isValid ? Math.ceil(dayOfYear / 7) : 0;
  const isLeap = isValid ? (parsedDate.getFullYear() % 4 === 0 && (parsedDate.getFullYear() % 100 !== 0 || parsedDate.getFullYear() % 400 === 0)) : false;

  return (
    <>
      <Navbar />
      <ToolLayout id="timestamp">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-5 max-h-[85vh] overflow-y-auto">
            <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground block">Controls</span>

            <div className="border-2 border-accent p-4 text-center">
              <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">CURRENT UNIX TIME</div>
              <div className="text-2xl font-bold font-mono text-accent tracking-wider">{liveNow}</div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={setNow}><Clock className="w-3 h-3 mr-1" /> NOW</Button>
              <Button variant="outline" size="sm" onClick={() => { setTsInput(Math.floor(Date.now() / 1000).toString()); setDateInput(new Date().toISOString().slice(0, 19)); }}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <div className="grid grid-cols-2 gap-1">
              <button onClick={() => setMode("ts-to-date")} className={`border-2 px-3 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${mode === "ts-to-date" ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>TIMESTAMP → DATE</button>
              <button onClick={() => setMode("date-to-ts")} className={`border-2 px-3 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${mode === "date-to-ts" ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>DATE → TIMESTAMP</button>
            </div>

            {mode === "ts-to-date" ? (
              <>
                <div>
                  <Label>UNIX TIMESTAMP</Label>
                  <Input value={tsInput} onChange={e => setTsInput(e.target.value)} className="mt-1 font-mono" spellCheck={false} placeholder="1700000000" />
                </div>
                <div className="flex gap-1">
                  <button onClick={() => setUnit("s")} className={`border-2 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest transition-colors flex-1 ${unit === "s" ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>SECONDS</button>
                  <button onClick={() => setUnit("ms")} className={`border-2 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest transition-colors flex-1 ${unit === "ms" ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>MILLISECONDS</button>
                </div>
              </>
            ) : (
              <div>
                <Label>DATE & TIME</Label>
                <Input type="datetime-local" value={dateInput} onChange={e => setDateInput(e.target.value)} className="mt-1 font-mono" />
              </div>
            )}

            {!isValid && <p className="text-sm text-red-400 font-mono">Invalid input</p>}

            <div>
              <Label>COMMON TIMESTAMPS</Label>
              <div className="grid grid-cols-3 gap-1 mt-2">
                {COMMON_EPOCHS.map(e => (
                  <button key={e.name} onClick={() => { setTsInput(e.ts.toString()); setMode("ts-to-date"); setUnit("s"); }} className="border-2 border-border px-2 py-2 text-[9px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors text-left">{e.name}</button>
                ))}
              </div>
            </div>

            {isValid && mode === "date-to-ts" && (
              <div className="space-y-2">
                <div className="relative">
                  <pre className="bg-muted border-2 border-border p-3 text-sm font-mono text-accent">{Math.floor(parsedDate.getTime() / 1000)}</pre>
                  <Button variant="ghost" size="icon" aria-label="Copy seconds" className="absolute top-1 right-1" onClick={() => { copyToClipboard(Math.floor(parsedDate.getTime() / 1000).toString()); toast.success("Timestamp (s) copied"); }}><Copy className="w-3 h-3" /></Button>
                </div>
                <div className="relative">
                  <pre className="bg-muted border-2 border-border p-3 text-sm font-mono text-foreground/70">{parsedDate.getTime()}</pre>
                  <Button variant="ghost" size="icon" aria-label="Copy milliseconds" className="absolute top-1 right-1" onClick={() => { copyToClipboard(parsedDate.getTime().toString()); toast.success("Timestamp (ms) copied"); }}><Copy className="w-3 h-3" /></Button>
                </div>
              </div>
            )}
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            {isValid && (
              <>
                <div className="border-b-2 border-border p-6">
                  <span className="text-xs font-bold uppercase tracking-widest text-accent block mb-3">DATE FORMATS</span>
                  <div className="space-y-0 divide-y divide-border">
                    {DATE_FORMATS.map(f => (
                      <button key={f.name} onClick={() => { copyToClipboard(f.fn(parsedDate)); toast.success(`${f.name} copied`); }} className="w-full flex items-center justify-between py-2.5 group hover:bg-accent/10 transition-colors">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground w-28 text-left">{f.name}</span>
                        <span className="font-mono text-sm text-foreground group-hover:text-accent transition-colors text-right">{f.fn(parsedDate)}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-6">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-3">DATE DETAILS</span>
                  <div className="grid grid-cols-3 gap-px bg-border">
                    {[
                      { label: "YEAR", value: parsedDate.getFullYear() },
                      { label: "MONTH", value: parsedDate.getMonth() + 1 },
                      { label: "DAY", value: parsedDate.getDate() },
                      { label: "HOUR", value: parsedDate.getHours() },
                      { label: "MINUTE", value: parsedDate.getMinutes() },
                      { label: "SECOND", value: parsedDate.getSeconds() },
                      { label: "DAY OF YEAR", value: dayOfYear },
                      { label: "WEEK", value: weekOfYear },
                      { label: "LEAP YEAR", value: isLeap ? "YES" : "NO" },
                    ].map(item => (
                      <div key={item.label} className="bg-background p-3 text-center">
                        <div className="text-lg font-bold font-mono text-accent">{item.value}</div>
                        <div className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">{item.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
