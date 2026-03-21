import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const DAYS_OF_WEEK = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

interface CronState {
  minute: string;
  hour: string;
  dayOfMonth: string;
  month: string;
  dayOfWeek: string;
}

const DEFAULT: CronState = { minute: "0", hour: "*", dayOfMonth: "*", month: "*", dayOfWeek: "*" };

const PRESETS: { name: string; state: CronState; desc: string }[] = [
  { name: "EVERY MINUTE", state: { minute: "*", hour: "*", dayOfMonth: "*", month: "*", dayOfWeek: "*" }, desc: "Runs every minute" },
  { name: "EVERY HOUR", state: { minute: "0", hour: "*", dayOfMonth: "*", month: "*", dayOfWeek: "*" }, desc: "Runs at the start of every hour" },
  { name: "DAILY MIDNIGHT", state: { minute: "0", hour: "0", dayOfMonth: "*", month: "*", dayOfWeek: "*" }, desc: "Runs at midnight every day" },
  { name: "DAILY 9AM", state: { minute: "0", hour: "9", dayOfMonth: "*", month: "*", dayOfWeek: "*" }, desc: "Runs at 9:00 AM every day" },
  { name: "WEEKDAYS 9AM", state: { minute: "0", hour: "9", dayOfMonth: "*", month: "*", dayOfWeek: "1-5" }, desc: "Runs at 9:00 AM Monday through Friday" },
  { name: "EVERY 5 MIN", state: { minute: "*/5", hour: "*", dayOfMonth: "*", month: "*", dayOfWeek: "*" }, desc: "Runs every 5 minutes" },
  { name: "EVERY 30 MIN", state: { minute: "*/30", hour: "*", dayOfMonth: "*", month: "*", dayOfWeek: "*" }, desc: "Runs every 30 minutes" },
  { name: "WEEKLY MON", state: { minute: "0", hour: "0", dayOfMonth: "*", month: "*", dayOfWeek: "1" }, desc: "Runs at midnight every Monday" },
  { name: "MONTHLY 1ST", state: { minute: "0", hour: "0", dayOfMonth: "1", month: "*", dayOfWeek: "*" }, desc: "Runs at midnight on the 1st of every month" },
  { name: "YEARLY JAN 1", state: { minute: "0", hour: "0", dayOfMonth: "1", month: "1", dayOfWeek: "*" }, desc: "Runs at midnight on January 1st" },
];

function describeCron(c: CronState): string {
  const parts: string[] = [];

  if (c.minute === "*") parts.push("Every minute");
  else if (c.minute.startsWith("*/")) parts.push(`Every ${c.minute.slice(2)} minutes`);
  else parts.push(`At minute ${c.minute}`);

  if (c.hour === "*") {}
  else if (c.hour.startsWith("*/")) parts.push(`every ${c.hour.slice(2)} hours`);
  else {
    const h = parseInt(c.hour);
    const ampm = h >= 12 ? "PM" : "AM";
    const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
    parts.push(`at ${h12}:${c.minute.padStart(2, "0")} ${ampm}`);
  }

  if (c.dayOfMonth !== "*") {
    parts.push(`on day ${c.dayOfMonth} of the month`);
  }

  if (c.month !== "*") {
    const mIdx = parseInt(c.month) - 1;
    if (mIdx >= 0 && mIdx < 12) parts.push(`in ${MONTHS[mIdx]}`);
    else parts.push(`in month ${c.month}`);
  }

  if (c.dayOfWeek !== "*") {
    if (c.dayOfWeek === "1-5") parts.push("on weekdays");
    else if (c.dayOfWeek === "0,6") parts.push("on weekends");
    else {
      const days = c.dayOfWeek.split(",").map(d => {
        const idx = parseInt(d);
        return idx >= 0 && idx < 7 ? DAYS_OF_WEEK[idx] : d;
      });
      parts.push(`on ${days.join(", ")}`);
    }
  }

  return parts.join(" ").replace(/\s+/g, " ").trim();
}

function getNextRuns(c: CronState, count: number = 5): Date[] {
  const runs: Date[] = [];
  const now = new Date();
  const check = new Date(now);
  check.setSeconds(0);
  check.setMilliseconds(0);

  for (let i = 0; i < 525960 && runs.length < count; i++) {
    check.setMinutes(check.getMinutes() + 1);

    const minute = check.getMinutes();
    const hour = check.getHours();
    const dom = check.getDate();
    const month = check.getMonth() + 1;
    const dow = check.getDay();

    if (!matchField(c.minute, minute)) continue;
    if (!matchField(c.hour, hour)) continue;
    if (!matchField(c.dayOfMonth, dom)) continue;
    if (!matchField(c.month, month)) continue;
    if (!matchField(c.dayOfWeek, dow)) continue;

    runs.push(new Date(check));
  }
  return runs;
}

function matchField(field: string, value: number): boolean {
  if (field === "*") return true;
  if (field.startsWith("*/")) return value % parseInt(field.slice(2)) === 0;
  if (field.includes(",")) return field.split(",").some(v => parseInt(v) === value);
  if (field.includes("-")) {
    const [min, max] = field.split("-").map(Number);
    return value >= min && value <= max;
  }
  return parseInt(field) === value;
}

export default function Cron() {
  const [state, setState] = useState<CronState>(DEFAULT);

  const cronExpr = `${state.minute} ${state.hour} ${state.dayOfMonth} ${state.month} ${state.dayOfWeek}`;
  const description = useMemo(() => describeCron(state), [state]);
  const nextRuns = useMemo(() => getNextRuns(state), [state]);

  const update = (patch: Partial<CronState>) => setState(s => ({ ...s, ...patch }));
  const reset = () => setState(DEFAULT);

  const Field = ({ label, value, field, options }: { label: string; value: string; field: keyof CronState; options?: { label: string; value: string }[] }) => (
    <div>
      <Label>{label} — {value}</Label>
      <Input value={value} onChange={e => update({ [field]: e.target.value })} className="mt-1 font-mono" spellCheck={false} />
      {options && (
        <div className="flex flex-wrap gap-1 mt-1">
          {options.map(o => (
            <button key={o.value} onClick={() => update({ [field]: o.value })} className={`border px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${value === o.value ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{o.label}</button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <>
      <Navbar />
      <ToolLayout id="cron">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-5 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Controls</span>
              <Button variant="outline" size="sm" onClick={reset}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <div className="border-2 border-accent p-4 text-center">
              <div className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1">EXPRESSION</div>
              <div className="text-2xl font-bold font-mono text-accent tracking-wider">{cronExpr}</div>
            </div>

            <Field label="MINUTE (0-59)" value={state.minute} field="minute" options={[{ label: "*", value: "*" }, { label: "*/5", value: "*/5" }, { label: "*/15", value: "*/15" }, { label: "*/30", value: "*/30" }, { label: "0", value: "0" }]} />
            <Field label="HOUR (0-23)" value={state.hour} field="hour" options={[{ label: "*", value: "*" }, { label: "*/2", value: "*/2" }, { label: "0", value: "0" }, { label: "9", value: "9" }, { label: "12", value: "12" }]} />
            <Field label="DAY OF MONTH (1-31)" value={state.dayOfMonth} field="dayOfMonth" options={[{ label: "*", value: "*" }, { label: "1", value: "1" }, { label: "15", value: "15" }, { label: "1,15", value: "1,15" }]} />
            <Field label="MONTH (1-12)" value={state.month} field="month" options={[{ label: "*", value: "*" }, { label: "1", value: "1" }, { label: "1,7", value: "1,7" }]} />
            <Field label="DAY OF WEEK (0-6)" value={state.dayOfWeek} field="dayOfWeek" options={[{ label: "*", value: "*" }, { label: "MON-FRI", value: "1-5" }, { label: "SAT-SUN", value: "0,6" }, { label: "MON", value: "1" }]} />

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-2 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => setState(p.state)} className="border-2 border-border px-3 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors text-left">{p.name}</button>
                ))}
              </div>
            </div>

            <Button variant="outline" className="w-full" onClick={() => { copyToClipboard(cronExpr); toast.success("Cron expression copied"); }}>
              <Copy className="w-3 h-3 mr-2" /> COPY EXPRESSION
            </Button>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-6">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-3">HUMAN READABLE</span>
              <p className="text-2xl md:text-3xl font-bold uppercase tracking-tighter text-foreground">{description}</p>
            </div>

            <div className="border-b-2 border-border p-6">
              <span className="text-xs font-bold uppercase tracking-widest text-accent block mb-3">EXPRESSION BREAKDOWN</span>
              <div className="grid grid-cols-5 gap-px bg-border">
                {[
                  { label: "MIN", value: state.minute },
                  { label: "HOUR", value: state.hour },
                  { label: "DOM", value: state.dayOfMonth },
                  { label: "MON", value: state.month },
                  { label: "DOW", value: state.dayOfWeek },
                ].map(f => (
                  <div key={f.label} className="bg-background p-4 text-center">
                    <div className="text-2xl font-bold font-mono text-accent">{f.value}</div>
                    <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mt-1">{f.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex-1 p-6">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-3">NEXT 5 RUNS</span>
              <div className="space-y-0 divide-y divide-border">
                {nextRuns.map((run, i) => (
                  <div key={i} className="flex items-center gap-4 py-3">
                    <span className="text-accent font-bold text-sm w-6">{i + 1}</span>
                    <span className="font-mono text-sm text-foreground">
                      {run.toLocaleString("en-US", { weekday: "short", year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false })}
                    </span>
                  </div>
                ))}
                {nextRuns.length === 0 && (
                  <p className="text-muted-foreground text-sm py-3">No upcoming runs found within the next year.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
