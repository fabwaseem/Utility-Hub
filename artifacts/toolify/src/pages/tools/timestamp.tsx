import { useState, useMemo, useEffect } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Clock } from "lucide-react";

const COMMON_TIMESTAMPS = [
  { name: "UNIX EPOCH", ts: 0 },
  { name: "Y2K", ts: 946684800 },
  { name: "Y2K38 BUG", ts: 2147483647 },
  { name: "2020-01-01", ts: 1577836800 },
  { name: "2025-01-01", ts: 1735689600 },
  { name: "2030-01-01", ts: 1893456000 },
];

const FORMATS = [
  { name: "ISO 8601", fmt: (d: Date) => d.toISOString() },
  { name: "UTC", fmt: (d: Date) => d.toUTCString() },
  { name: "LOCAL", fmt: (d: Date) => d.toString() },
  { name: "DATE ONLY", fmt: (d: Date) => d.toISOString().slice(0, 10) },
  { name: "TIME ONLY", fmt: (d: Date) => d.toTimeString().slice(0, 8) },
  { name: "RELATIVE", fmt: (d: Date) => {
    const diff = Math.floor((Date.now() - d.getTime()) / 1000);
    if (diff < 0) {
      const abs = Math.abs(diff);
      if (abs < 60) return `in ${abs} seconds`;
      if (abs < 3600) return `in ${Math.floor(abs / 60)} minutes`;
      if (abs < 86400) return `in ${Math.floor(abs / 3600)} hours`;
      return `in ${Math.floor(abs / 86400)} days`;
    }
    if (diff < 60) return `${diff} seconds ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)} minutes ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
    if (diff < 2592000) return `${Math.floor(diff / 86400)} days ago`;
    return `${Math.floor(diff / 2592000)} months ago`;
  }},
  { name: "UNIX (ms)", fmt: (d: Date) => String(d.getTime()) },
  { name: "UNIX (s)", fmt: (d: Date) => String(Math.floor(d.getTime() / 1000)) },
];

export default function TimestampTool() {
  const [timestamp, setTimestamp] = useState(Math.floor(Date.now() / 1000));
  const [inputMode, setInputMode] = useState<"unix" | "date">("unix");
  const [dateStr, setDateStr] = useState("");
  const [isMs, setIsMs] = useState(false);
  const [liveNow, setLiveNow] = useState(Math.floor(Date.now() / 1000));

  useEffect(() => {
    const iv = setInterval(() => setLiveNow(Math.floor(Date.now() / 1000)), 1000);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    const d = new Date(isMs ? timestamp : timestamp * 1000);
    if (!isNaN(d.getTime())) {
      setDateStr(d.toISOString().slice(0, 19));
    }
  }, [timestamp, isMs]);

  const date = useMemo(() => {
    const d = new Date(isMs ? timestamp : timestamp * 1000);
    return isNaN(d.getTime()) ? null : d;
  }, [timestamp, isMs]);

  const handleDateChange = (val: string) => {
    setDateStr(val);
    const d = new Date(val);
    if (!isNaN(d.getTime())) {
      setTimestamp(isMs ? d.getTime() : Math.floor(d.getTime() / 1000));
    }
  };

  const useNow = () => {
    const now = Date.now();
    setTimestamp(isMs ? now : Math.floor(now / 1000));
  };

  const breakdown = date ? {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
    hour: date.getHours(),
    minute: date.getMinutes(),
    second: date.getSeconds(),
    dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][date.getDay()],
    dayOfYear: Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000),
    week: Math.ceil(((date.getTime() - new Date(date.getFullYear(), 0, 1).getTime()) / 86400000 + new Date(date.getFullYear(), 0, 1).getDay() + 1) / 7),
  } : null;

  return (
    <>
      <Navbar />
      <ToolLayout id="timestamp">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Input</span>
              <Button variant="outline" size="sm" onClick={useNow}><Clock className="w-3 h-3 mr-1" /> NOW</Button>
            </div>

            <div className="border-2 border-accent/30 bg-accent/5 p-3 text-center">
              <span className="text-[8px] text-muted-foreground block mb-1">CURRENT UNIX</span>
              <span className="text-xl font-mono font-bold text-accent">{liveNow}</span>
            </div>

            <div>
              <Label>MODE</Label>
              <div className="flex gap-1 mt-1">
                <button onClick={() => setInputMode("unix")} aria-pressed={inputMode === "unix"} className={`flex-1 border-2 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${inputMode === "unix" ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>TIMESTAMP → DATE</button>
                <button onClick={() => setInputMode("date")} aria-pressed={inputMode === "date"} className={`flex-1 border-2 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${inputMode === "date" ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>DATE → TIMESTAMP</button>
              </div>
            </div>

            {inputMode === "unix" ? (
              <div>
                <Label>UNIX TIMESTAMP</Label>
                <Input type="number" value={timestamp} onChange={e => setTimestamp(Number(e.target.value))} className="mt-1 font-mono" />
              </div>
            ) : (
              <div>
                <Label>DATE & TIME</Label>
                <Input type="datetime-local" value={dateStr} onChange={e => handleDateChange(e.target.value)} className="mt-1 font-mono text-xs" />
              </div>
            )}

            <button onClick={() => setIsMs(!isMs)} className={`w-full border-2 px-3 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${isMs ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`} aria-pressed={isMs}>MILLISECONDS MODE: {isMs ? "ON" : "OFF"}</button>

            <div>
              <Label>COMMON TIMESTAMPS</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {COMMON_TIMESTAMPS.map(t => (
                  <button key={t.name} onClick={() => setTimestamp(t.ts)} className="border-2 border-border px-2 py-1.5 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{t.name}</button>
                ))}
              </div>
            </div>

            <Button variant="outline" className="w-full" onClick={() => { copyToClipboard(String(timestamp)); toast.success("Timestamp copied"); }}><Copy className="w-3 h-3 mr-2" /> COPY TIMESTAMP</Button>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">CONVERSION</span>
            </div>

            {date ? (
              <>
                <div className="border-b-2 border-border p-4">
                  <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">FORMATS</span>
                  {FORMATS.map(f => (
                    <div key={f.name} className="flex items-center border-b border-border/50 last:border-0">
                      <span className="w-28 shrink-0 py-2 text-[9px] font-bold uppercase tracking-widest text-muted-foreground">{f.name}</span>
                      <span className="flex-1 py-2 text-sm font-mono text-foreground/80 break-all">{f.fmt(date)}</span>
                      <button onClick={() => { copyToClipboard(f.fmt(date)); toast.success(`${f.name} copied`); }} aria-label={`Copy ${f.name}`} className="px-2 text-muted-foreground hover:text-accent"><Copy className="w-3 h-3" /></button>
                    </div>
                  ))}
                </div>

                {breakdown && (
                  <div className="p-4 flex-1">
                    <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-3">BREAKDOWN</span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { label: "YEAR", val: breakdown.year },
                        { label: "MONTH", val: breakdown.month },
                        { label: "DAY", val: breakdown.day },
                        { label: "HOUR", val: breakdown.hour },
                        { label: "MINUTE", val: breakdown.minute },
                        { label: "SECOND", val: breakdown.second },
                        { label: "DAY OF WEEK", val: breakdown.dayOfWeek },
                        { label: "DAY OF YEAR", val: breakdown.dayOfYear },
                        { label: "WEEK", val: breakdown.week },
                      ].map(b => (
                        <div key={b.label} className="border-2 border-border p-2 text-center">
                          <span className="text-lg font-mono font-bold text-accent block">{b.val}</span>
                          <span className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground">{b.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <span className="text-sm text-red-400 font-bold uppercase">INVALID TIMESTAMP</span>
              </div>
            )}
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
