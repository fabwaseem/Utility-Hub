import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard, downloadFile } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Download, ArrowLeftRight } from "lucide-react";

type Mode = "json-to-csv" | "csv-to-json";
type Delimiter = "," | ";" | "\t" | "|";

function jsonToCsv(jsonStr: string, delimiter: Delimiter, includeHeaders: boolean, quoteAll: boolean): string {
  const parsed = JSON.parse(jsonStr);
  const arr = Array.isArray(parsed) ? parsed : [parsed];
  if (arr.length === 0) return "";

  const allKeys = Array.from(new Set(arr.flatMap((item) => Object.keys(item))));

  const escapeField = (val: unknown): string => {
    const str = val === null || val === undefined ? "" : typeof val === "object" ? JSON.stringify(val) : String(val);
    if (quoteAll || str.includes(delimiter) || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines: string[] = [];
  if (includeHeaders) {
    lines.push(allKeys.map((k) => escapeField(k)).join(delimiter));
  }
  for (const item of arr) {
    lines.push(allKeys.map((k) => escapeField(item[k])).join(delimiter));
  }
  return lines.join("\n");
}

function csvToJson(csvStr: string, delimiter: Delimiter, hasHeaders: boolean): unknown[] {
  const lines = csvStr.split("\n").filter((l) => l.trim());
  if (lines.length === 0) return [];

  const parseLine = (line: string): string[] => {
    const fields: string[] = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') {
          current += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          current += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === delimiter) {
          fields.push(current);
          current = "";
        } else {
          current += ch;
        }
      }
    }
    fields.push(current);
    return fields;
  };

  if (hasHeaders) {
    const headers = parseLine(lines[0]);
    return lines.slice(1).map((line) => {
      const values = parseLine(line);
      const obj: Record<string, string> = {};
      headers.forEach((h, i) => { obj[h] = values[i] || ""; });
      return obj;
    });
  }

  return lines.map((line) => parseLine(line));
}

const PRESETS = [
  { name: "USERS", mode: "json-to-csv" as Mode, input: `[{"name":"Alice","email":"alice@example.com","age":28,"role":"admin"},{"name":"Bob","email":"bob@example.com","age":34,"role":"user"},{"name":"Charlie","email":"charlie@test.com","age":22,"role":"user"},{"name":"Diana","email":"diana@corp.com","age":31,"role":"editor"}]` },
  { name: "PRODUCTS", mode: "json-to-csv" as Mode, input: `[{"id":1,"name":"Widget A","price":9.99,"stock":150,"category":"electronics"},{"id":2,"name":"Gadget B","price":24.99,"stock":42,"category":"gadgets"},{"id":3,"name":"Tool C","price":14.50,"stock":89,"category":"tools"}]` },
  { name: "ORDERS", mode: "json-to-csv" as Mode, input: `[{"orderId":"ORD-001","customer":"John","total":149.99,"status":"shipped","date":"2024-01-15"},{"orderId":"ORD-002","customer":"Jane","total":89.50,"status":"pending","date":"2024-01-16"},{"orderId":"ORD-003","customer":"Bob","total":299.00,"status":"delivered","date":"2024-01-14"}]` },
  { name: "CSV TABLE", mode: "csv-to-json" as Mode, input: `name,email,department,salary\nAlice,alice@co.com,Engineering,95000\nBob,bob@co.com,Marketing,72000\nCharlie,charlie@co.com,Engineering,88000\nDiana,diana@co.com,Sales,68000` },
  { name: "TSV DATA", mode: "csv-to-json" as Mode, input: `id\tname\tvalue\tactive\n1\tAlpha\t100\ttrue\n2\tBeta\t200\tfalse\n3\tGamma\t300\ttrue` },
  { name: "NESTED", mode: "json-to-csv" as Mode, input: `[{"user":"alice","settings":{"theme":"dark","lang":"en"},"scores":[98,87,92]},{"user":"bob","settings":{"theme":"light","lang":"fr"},"scores":[76,84,91]}]` },
];

export default function JsonCsv() {
  const [mode, setMode] = useState<Mode>("json-to-csv");
  const [input, setInput] = useState(PRESETS[0].input);
  const [delimiter, setDelimiter] = useState<Delimiter>(",");
  const [includeHeaders, setIncludeHeaders] = useState(true);
  const [quoteAll, setQuoteAll] = useState(false);

  const { output, error, stats } = useMemo(() => {
    try {
      if (mode === "json-to-csv") {
        const csv = jsonToCsv(input, delimiter, includeHeaders, quoteAll);
        const rows = csv.split("\n").length;
        const cols = csv.split("\n")[0]?.split(delimiter).length || 0;
        return { output: csv, error: null, stats: { rows, cols, bytes: new Blob([csv]).size } };
      } else {
        const json = csvToJson(input, delimiter, includeHeaders);
        const jsonStr = JSON.stringify(json, null, 2);
        return { output: jsonStr, error: null, stats: { rows: json.length, cols: Object.keys(json[0] || {}).length, bytes: new Blob([jsonStr]).size } };
      }
    } catch (e) {
      return { output: "", error: (e as Error).message, stats: { rows: 0, cols: 0, bytes: 0 } };
    }
  }, [input, mode, delimiter, includeHeaders, quoteAll]);

  return (
    <>
      <Navbar />
      <ToolLayout id="json-csv">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-3 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>MODE</Label>
              <div className="flex gap-1 mt-1">
                <button onClick={() => setMode("json-to-csv")} aria-pressed={mode === "json-to-csv"} className={`flex-1 border-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${mode === "json-to-csv" ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>JSON → CSV</button>
                <button onClick={() => setMode("csv-to-json")} aria-pressed={mode === "csv-to-json"} className={`flex-1 border-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${mode === "csv-to-json" ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>CSV → JSON</button>
              </div>
            </div>

            <div>
              <Label>{mode === "json-to-csv" ? "JSON INPUT" : "CSV INPUT"}</Label>
              <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={12} className="w-full bg-muted border-2 border-border px-3 py-2 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground resize-none" spellCheck={false} />
              {error && <p className="text-red-400 text-[9px] font-mono mt-1">{error}</p>}
            </div>

            <div>
              <Label>DELIMITER</Label>
              <div className="flex gap-1 mt-1">
                {([",", ";", "\t", "|"] as Delimiter[]).map((d) => (
                  <button key={d} onClick={() => setDelimiter(d)} aria-pressed={delimiter === d} className={`flex-1 border-2 py-1.5 text-[9px] font-bold font-mono transition-colors ${delimiter === d ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{d === "\t" ? "TAB" : d === "|" ? "PIPE" : d === ";" ? "SEMI" : "COMMA"}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>OPTIONS</Label>
              <div className="flex gap-1 mt-1">
                <button onClick={() => setIncludeHeaders(!includeHeaders)} aria-pressed={includeHeaders} className={`flex-1 border-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${includeHeaders ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>HEADERS</button>
                {mode === "json-to-csv" && (
                  <button onClick={() => setQuoteAll(!quoteAll)} aria-pressed={quoteAll} className={`flex-1 border-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${quoteAll ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>QUOTE ALL</button>
                )}
              </div>
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {PRESETS.map((p) => (
                  <button key={p.name} onClick={() => { setInput(p.input); setMode(p.mode); if (p.name === "TSV DATA") setDelimiter("\t"); else setDelimiter(","); }} className="border-2 border-border px-1 py-1 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-1">
              <Button onClick={() => { if (output) { setInput(output); setMode(mode === "json-to-csv" ? "csv-to-json" : "json-to-csv"); } }} variant="outline" className="flex-1 gap-1"><ArrowLeftRight className="w-3.5 h-3.5" />SWAP</Button>
              <Button onClick={() => { copyToClipboard(output); toast.success("Copied"); }} className="flex-1 gap-1" disabled={!output}><Copy className="w-3.5 h-3.5" />COPY</Button>
              <Button variant="outline" onClick={() => { downloadFile(output, mode === "json-to-csv" ? "data.csv" : "data.json", "text/plain"); toast.success("Downloaded"); }}><Download className="w-3.5 h-3.5" /></Button>
              <Button variant="outline" onClick={() => setInput("")}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>{mode === "json-to-csv" ? "CSV OUTPUT" : "JSON OUTPUT"}</Label>
              <span className="text-[9px] font-mono text-muted-foreground">{stats.rows} ROWS • {stats.cols} COLS • {stats.bytes} B</span>
            </div>
            <div className="grid grid-cols-3 gap-1 mb-3">
              <div className="border-2 border-border p-2 text-center">
                <div className="text-lg font-bold text-accent font-mono">{stats.rows}</div>
                <div className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground">ROWS</div>
              </div>
              <div className="border-2 border-border p-2 text-center">
                <div className="text-lg font-bold text-accent font-mono">{stats.cols}</div>
                <div className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground">COLUMNS</div>
              </div>
              <div className="border-2 border-border p-2 text-center">
                <div className="text-lg font-bold text-accent font-mono">{stats.bytes}</div>
                <div className="text-[7px] font-bold uppercase tracking-widest text-muted-foreground">BYTES</div>
              </div>
            </div>
            <div className="flex-1 border-2 border-border overflow-y-auto">
              <pre className="p-3 text-xs font-mono text-foreground whitespace-pre leading-relaxed">{output || "ENTER VALID INPUT TO CONVERT"}</pre>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
