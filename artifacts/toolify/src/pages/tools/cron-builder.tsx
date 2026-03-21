import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

const MINUTE_OPTS = ["*", "0", "5", "10", "15", "20", "30", "45", "*/5", "*/10", "*/15", "*/30"];
const HOUR_OPTS = ["*", "0", "1", "2", "3", "6", "8", "9", "12", "15", "18", "21", "*/2", "*/3", "*/6", "*/12"];
const DOM_OPTS = ["*", "1", "5", "10", "15", "20", "25", "1,15", "*/5"];
const MONTH_OPTS = ["*", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "1,4,7,10", "*/3"];
const DOW_OPTS = ["*", "0", "1", "2", "3", "4", "5", "6", "1-5", "0,6"];
const DOW_NAMES: Record<string, string> = { "0": "SUN", "1": "MON", "2": "TUE", "3": "WED", "4": "THU", "5": "FRI", "6": "SAT", "1-5": "MON-FRI", "0,6": "SAT-SUN", "*": "EVERY" };
const MONTH_NAMES: Record<string, string> = { "1": "JAN", "2": "FEB", "3": "MAR", "4": "APR", "5": "MAY", "6": "JUN", "7": "JUL", "8": "AUG", "9": "SEP", "10": "OCT", "11": "NOV", "12": "DEC", "*": "EVERY", "1,4,7,10": "QUARTERLY", "*/3": "EVERY 3RD" };

const PRESETS = [
  { name: "EVERY MINUTE", min: "*", hour: "*", dom: "*", month: "*", dow: "*" },
  { name: "EVERY 5 MIN", min: "*/5", hour: "*", dom: "*", month: "*", dow: "*" },
  { name: "EVERY HOUR", min: "0", hour: "*", dom: "*", month: "*", dow: "*" },
  { name: "DAILY MIDNIGHT", min: "0", hour: "0", dom: "*", month: "*", dow: "*" },
  { name: "DAILY 9AM", min: "0", hour: "9", dom: "*", month: "*", dow: "*" },
  { name: "WEEKDAYS 9AM", min: "0", hour: "9", dom: "*", month: "*", dow: "1-5" },
  { name: "WEEKLY SUN", min: "0", hour: "0", dom: "*", month: "*", dow: "0" },
  { name: "1ST OF MONTH", min: "0", hour: "0", dom: "1", month: "*", dow: "*" },
  { name: "QUARTERLY", min: "0", hour: "0", dom: "1", month: "1,4,7,10", dow: "*" },
  { name: "YEARLY JAN 1", min: "0", hour: "0", dom: "1", month: "1", dow: "*" },
  { name: "EVERY 30 MIN", min: "*/30", hour: "*", dom: "*", month: "*", dow: "*" },
  { name: "TWICE DAILY", min: "0", hour: "9,18", dom: "*", month: "*", dow: "*" },
];

function describeCron(min: string, hour: string, dom: string, month: string, dow: string): string {
  const parts: string[] = [];
  if (min === "*" && hour === "*") parts.push("Every minute");
  else if (min.startsWith("*/")) parts.push(`Every ${min.slice(2)} minutes`);
  else if (hour === "*") parts.push(`At minute ${min} of every hour`);
  else if (hour.includes(",")) parts.push(`At minute ${min}, at hours ${hour.split(",").join(" and ")}`);
  else parts.push(`At ${hour.padStart(2, "0")}:${min.padStart(2, "0")}`);

  if (dom !== "*") {
    if (dom.startsWith("*/")) parts.push(`every ${dom.slice(2)} days`);
    else parts.push(`on day ${dom} of month`);
  }
  if (month !== "*") {
    if (month.startsWith("*/")) parts.push(`every ${month.slice(2)} months`);
    else parts.push(`in month ${month}`);
  }
  if (dow !== "*") {
    const names = dow.split(",").map(d => DOW_NAMES[d] || d).join(", ");
    if (dow === "1-5") parts.push("on weekdays");
    else if (dow === "0,6") parts.push("on weekends");
    else parts.push(`on ${names}`);
  }
  return parts.join(", ");
}

function getNextRuns(min: string, hour: string, dom: string, month: string, dow: string, count: number = 5): string[] {
  const runs: string[] = [];
  const now = new Date();
  const d = new Date(now);

  for (let i = 0; i < 1440 * 365 && runs.length < count; i++) {
    d.setMinutes(d.getMinutes() + 1);
    const m = d.getMinutes();
    const h = d.getHours();
    const dm = d.getDate();
    const mo = d.getMonth() + 1;
    const dw = d.getDay();

    const matchField = (field: string, val: number): boolean => {
      if (field === "*") return true;
      if (field.startsWith("*/")) return val % parseInt(field.slice(2)) === 0;
      if (field.includes(",")) return field.split(",").map(Number).includes(val);
      if (field.includes("-")) {
        const [a, b] = field.split("-").map(Number);
        return val >= a && val <= b;
      }
      return parseInt(field) === val;
    };

    if (matchField(min, m) && matchField(hour, h) && matchField(dom, dm) && matchField(month, mo) && matchField(dow, dw)) {
      runs.push(d.toISOString().replace("T", " ").slice(0, 16));
    }
  }
  return runs;
}

export default function CronBuilderTool() {
  const [min, setMin] = useState("0");
  const [hour, setHour] = useState("9");
  const [dom, setDom] = useState("*");
  const [month, setMonth] = useState("*");
  const [dow, setDow] = useState("1-5");
  const [customMin, setCustomMin] = useState("");
  const [customHour, setCustomHour] = useState("");

  const expression = `${customMin || min} ${customHour || hour} ${dom} ${month} ${dow}`;
  const description = useMemo(() => describeCron(customMin || min, customHour || hour, dom, month, dow), [min, hour, dom, month, dow, customMin, customHour]);
  const nextRuns = useMemo(() => getNextRuns(customMin || min, customHour || hour, dom, month, dow), [min, hour, dom, month, dow, customMin, customHour]);

  const applyPreset = (p: typeof PRESETS[0]) => {
    setMin(p.min); setHour(p.hour); setDom(p.dom); setMonth(p.month); setDow(p.dow);
    setCustomMin(""); setCustomHour("");
  };

  const fields = [
    { label: "MINUTE", value: customMin || min, options: MINUTE_OPTS, setter: setMin, custom: customMin, setCustom: setCustomMin, range: "0-59" },
    { label: "HOUR", value: customHour || hour, options: HOUR_OPTS, setter: setHour, custom: customHour, setCustom: setCustomHour, range: "0-23" },
  ];

  return (
    <>
      <Navbar />
      <ToolLayout id="cron-builder">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Cron Builder</span>
              <Button variant="outline" size="sm" onClick={() => applyPreset(PRESETS[0])}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            {fields.map(f => (
              <div key={f.label}>
                <Label>{f.label} ({f.range})</Label>
                <div className="flex flex-wrap gap-1 mt-1">
                  {f.options.map(o => (
                    <button key={o} onClick={() => { f.setter(o); f.setCustom(""); }} aria-pressed={(!f.custom && f.value === o)} className={`border-2 px-2 py-1 text-[8px] font-bold font-mono tracking-widest transition-colors ${!f.custom && f.value === o ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{o}</button>
                  ))}
                </div>
                <input value={f.custom} onChange={e => f.setCustom(e.target.value)} placeholder="Custom..." className="w-full bg-muted border border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" spellCheck={false} />
              </div>
            ))}

            <div>
              <Label>DAY OF MONTH</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {DOM_OPTS.map(o => (
                  <button key={o} onClick={() => setDom(o)} aria-pressed={dom === o} className={`border-2 px-2 py-1 text-[8px] font-bold font-mono tracking-widest transition-colors ${dom === o ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{o}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>MONTH</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {MONTH_OPTS.map(o => (
                  <button key={o} onClick={() => setMonth(o)} aria-pressed={month === o} className={`border-2 px-2 py-1 text-[8px] font-bold font-mono tracking-widest transition-colors ${month === o ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{MONTH_NAMES[o] || o}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>DAY OF WEEK</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                {DOW_OPTS.map(o => (
                  <button key={o} onClick={() => setDow(o)} aria-pressed={dow === o} className={`border-2 px-2 py-1 text-[8px] font-bold font-mono tracking-widest transition-colors ${dow === o ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{DOW_NAMES[o] || o}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => applyPreset(p)} className="border-2 border-border px-1 py-1.5 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <Button variant="outline" className="w-full" onClick={() => { copyToClipboard(expression); toast.success("Expression copied"); }}><Copy className="w-3 h-3 mr-2" /> COPY EXPRESSION</Button>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">EXPRESSION</span>
            </div>
            <div className="border-b-2 border-border p-6">
              <pre className="bg-accent/10 border-2 border-accent/30 p-4 text-2xl font-mono text-center text-accent tracking-wider">{expression}</pre>
            </div>
            <div className="border-b-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">DESCRIPTION</span>
              <p className="text-sm text-foreground/80">{description}</p>
            </div>
            <div className="border-b-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">FIELD BREAKDOWN</span>
              <div className="grid grid-cols-5 gap-2">
                {[
                  { label: "MIN", val: customMin || min },
                  { label: "HOUR", val: customHour || hour },
                  { label: "DOM", val: dom },
                  { label: "MONTH", val: month },
                  { label: "DOW", val: dow },
                ].map(f => (
                  <div key={f.label} className="text-center border-2 border-border p-2">
                    <span className="text-lg font-mono font-bold text-accent block">{f.val}</span>
                    <span className="text-[8px] font-bold uppercase tracking-widest text-muted-foreground">{f.label}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex-1 p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">NEXT 5 RUNS</span>
              <div className="space-y-1">
                {nextRuns.map((r, i) => (
                  <div key={`${r}-${i}`} className="flex items-center gap-2 border-2 border-border p-2">
                    <span className="text-[9px] font-mono text-muted-foreground w-6">#{i + 1}</span>
                    <span className="text-sm font-mono text-foreground/80">{r}</span>
                  </div>
                ))}
                {nextRuns.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No runs found in next year</p>}
              </div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
