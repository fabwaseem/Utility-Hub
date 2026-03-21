import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Plus, Minus, Trash2 } from "lucide-react";

type OutputFormat = "html" | "markdown" | "csv" | "json" | "jsx";

function escapeHtmlCell(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export default function TableGen() {
  const [cols, setCols] = useState(4);
  const [rows, setRows] = useState(4);
  const [headers, setHeaders] = useState(["Name", "Email", "Role", "Status"]);
  const [cells, setCells] = useState<string[][]>([
    ["John Doe", "john@example.com", "Admin", "Active"],
    ["Jane Smith", "jane@example.com", "Editor", "Active"],
    ["Bob Wilson", "bob@example.com", "Viewer", "Inactive"],
    ["Alice Brown", "alice@example.com", "Editor", "Active"],
  ]);
  const [format, setFormat] = useState<OutputFormat>("html");
  const [hasHeader, setHasHeader] = useState(true);
  const [striped, setStriped] = useState(false);
  const [bordered, setBordered] = useState(true);

  const updateHeader = (i: number, v: string) => {
    const h = [...headers];
    h[i] = v;
    setHeaders(h);
  };

  const updateCell = (r: number, c: number, v: string) => {
    const newCells = cells.map(row => [...row]);
    newCells[r][c] = v;
    setCells(newCells);
  };

  const addCol = () => {
    if (cols >= 10) return;
    setCols(cols + 1);
    setHeaders([...headers, `Col ${cols + 1}`]);
    setCells(cells.map(row => [...row, ""]));
  };

  const removeCol = () => {
    if (cols <= 1) return;
    setCols(cols - 1);
    setHeaders(headers.slice(0, -1));
    setCells(cells.map(row => row.slice(0, -1)));
  };

  const addRow = () => {
    if (rows >= 20) return;
    setRows(rows + 1);
    setCells([...cells, Array(cols).fill("")]);
  };

  const removeRow = () => {
    if (rows <= 1) return;
    setRows(rows - 1);
    setCells(cells.slice(0, -1));
  };

  const output = useMemo(() => {
    switch (format) {
      case "html": {
        let html = "<table>\n";
        if (hasHeader) {
          html += "  <thead>\n    <tr>\n";
          headers.forEach(h => { html += `      <th>${escapeHtmlCell(h)}</th>\n`; });
          html += "    </tr>\n  </thead>\n";
        }
        html += "  <tbody>\n";
        cells.forEach(row => {
          html += "    <tr>\n";
          row.forEach(c => { html += `      <td>${escapeHtmlCell(c)}</td>\n`; });
          html += "    </tr>\n";
        });
        html += "  </tbody>\n</table>";
        return html;
      }
      case "markdown": {
        let md = "";
        if (hasHeader) {
          md += "| " + headers.map(h => h.replace(/\|/g, "\\|")).join(" | ") + " |\n";
          md += "| " + headers.map(() => "---").join(" | ") + " |\n";
        }
        cells.forEach(row => {
          md += "| " + row.map(c => c.replace(/\|/g, "\\|")).join(" | ") + " |\n";
        });
        return md;
      }
      case "csv": {
        let csv = "";
        if (hasHeader) {
          csv += headers.map(h => h.includes(",") || h.includes('"') ? `"${h.replace(/"/g, '""')}"` : h).join(",") + "\n";
        }
        cells.forEach(row => {
          csv += row.map(c => c.includes(",") || c.includes('"') ? `"${c.replace(/"/g, '""')}"` : c).join(",") + "\n";
        });
        return csv;
      }
      case "json": {
        if (!hasHeader) return JSON.stringify(cells, null, 2);
        const arr = cells.map(row => {
          const obj: Record<string, string> = {};
          headers.forEach((h, i) => { obj[h] = row[i] || ""; });
          return obj;
        });
        return JSON.stringify(arr, null, 2);
      }
      case "jsx": {
        let jsx = "<table>\n";
        if (hasHeader) {
          jsx += "  <thead>\n    <tr>\n";
          headers.forEach(h => { jsx += `      <th>${escapeHtmlCell(h)}</th>\n`; });
          jsx += "    </tr>\n  </thead>\n";
        }
        jsx += "  <tbody>\n    {data.map((row, i) => (\n      <tr key={i}>\n";
        headers.forEach((_, ci) => { jsx += `        <td>{row.${headers[ci]?.replace(/\s+/g, "") || `col${ci}`}}</td>\n`; });
        jsx += "      </tr>\n    ))}\n  </tbody>\n</table>";
        return jsx;
      }
    }
  }, [format, headers, cells, hasHeader]);

  const reset = () => {
    setCols(4); setRows(4);
    setHeaders(["Name", "Email", "Role", "Status"]);
    setCells([["John Doe", "john@example.com", "Admin", "Active"], ["Jane Smith", "jane@example.com", "Editor", "Active"], ["Bob Wilson", "bob@example.com", "Viewer", "Inactive"], ["Alice Brown", "alice@example.com", "Editor", "Active"]]);
  };

  return (
    <>
      <Navbar />
      <ToolLayout id="table-gen">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border flex flex-col min-h-[500px]">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">TABLE EDITOR — {cols}×{rows}</span>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" onClick={reset}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
              </div>
            </div>

            <div className="border-b-2 border-border p-3 flex gap-2 flex-wrap">
              <div className="flex items-center gap-1">
                <span className="text-[9px] font-bold text-muted-foreground">COLS</span>
                <Button variant="outline" size="icon" className="w-6 h-6" aria-label="Remove column" onClick={removeCol}><Minus className="w-3 h-3" /></Button>
                <span className="text-sm font-bold font-mono text-accent w-5 text-center">{cols}</span>
                <Button variant="outline" size="icon" className="w-6 h-6" aria-label="Add column" onClick={addCol}><Plus className="w-3 h-3" /></Button>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-[9px] font-bold text-muted-foreground">ROWS</span>
                <Button variant="outline" size="icon" className="w-6 h-6" aria-label="Remove row" onClick={removeRow}><Minus className="w-3 h-3" /></Button>
                <span className="text-sm font-bold font-mono text-accent w-5 text-center">{rows}</span>
                <Button variant="outline" size="icon" className="w-6 h-6" aria-label="Add row" onClick={addRow}><Plus className="w-3 h-3" /></Button>
              </div>
              <button onClick={() => setHasHeader(!hasHeader)} className={`border-2 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${hasHeader ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground"}`}>HEADER</button>
              <button onClick={() => setStriped(!striped)} className={`border-2 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${striped ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground"}`}>STRIPED</button>
              <button onClick={() => setBordered(!bordered)} className={`border-2 px-2 py-0.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${bordered ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground"}`}>BORDERED</button>
            </div>

            <div className="flex-1 p-4 overflow-auto">
              <table className="w-full text-sm">
                {hasHeader && (
                  <thead>
                    <tr>
                      {headers.map((h, i) => (
                        <th key={i} className="p-0">
                          <input value={h} onChange={e => updateHeader(i, e.target.value)} className={`w-full bg-accent/20 px-2 py-1.5 text-xs font-bold uppercase text-accent focus:outline-none focus:border-accent ${bordered ? "border-2 border-border" : "border-0"}`} spellCheck={false} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                )}
                <tbody>
                  {cells.map((row, ri) => (
                    <tr key={ri}>
                      {row.map((cell, ci) => (
                        <td key={ci} className="p-0">
                          <input value={cell} onChange={e => updateCell(ri, ci, e.target.value)} className={`w-full px-2 py-1.5 text-xs font-mono focus:outline-none focus:border-accent text-foreground ${bordered ? "border-2 border-border" : "border-0"} ${striped && ri % 2 === 1 ? "bg-muted" : "bg-transparent"}`} spellCheck={false} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <div className="flex gap-1">
                {(["html", "markdown", "csv", "json", "jsx"] as OutputFormat[]).map(f => (
                  <button key={f} onClick={() => setFormat(f)} className={`border-2 px-2 py-1 text-[9px] font-bold uppercase tracking-widest transition-colors ${format === f ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{f}</button>
                ))}
              </div>
              <Button variant="ghost" size="sm" onClick={() => { copyToClipboard(output); toast.success(`${format.toUpperCase()} copied`); }}><Copy className="w-3 h-3 mr-1" /> COPY</Button>
            </div>
            <pre className="flex-1 p-4 font-mono text-sm overflow-auto whitespace-pre-wrap text-foreground/90">{output}</pre>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
