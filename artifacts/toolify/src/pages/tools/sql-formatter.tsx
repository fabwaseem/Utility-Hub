import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Minimize2, Maximize2 } from "lucide-react";

const SQL_KEYWORDS = [
  "SELECT", "FROM", "WHERE", "AND", "OR", "NOT", "IN", "BETWEEN", "LIKE",
  "INSERT", "INTO", "VALUES", "UPDATE", "SET", "DELETE", "CREATE", "TABLE",
  "ALTER", "DROP", "INDEX", "VIEW", "JOIN", "INNER", "LEFT", "RIGHT", "OUTER",
  "FULL", "CROSS", "ON", "AS", "ORDER", "BY", "GROUP", "HAVING", "LIMIT",
  "OFFSET", "UNION", "ALL", "DISTINCT", "CASE", "WHEN", "THEN", "ELSE", "END",
  "EXISTS", "NULL", "IS", "ASC", "DESC", "COUNT", "SUM", "AVG", "MIN", "MAX",
  "PRIMARY", "KEY", "FOREIGN", "REFERENCES", "CONSTRAINT", "DEFAULT", "CHECK",
  "UNIQUE", "CASCADE", "TRUNCATE", "BEGIN", "COMMIT", "ROLLBACK", "GRANT",
  "REVOKE", "WITH", "RECURSIVE", "OVER", "PARTITION", "ROW_NUMBER", "RANK",
];

const CLAUSE_KEYWORDS = new Set([
  "SELECT", "FROM", "WHERE", "AND", "OR", "ORDER", "GROUP", "HAVING",
  "LIMIT", "OFFSET", "JOIN", "INNER", "LEFT", "RIGHT", "OUTER", "FULL",
  "CROSS", "ON", "SET", "VALUES", "INTO", "UNION",
]);

const MAJOR_CLAUSES = new Set([
  "SELECT", "FROM", "WHERE", "ORDER", "GROUP", "HAVING", "LIMIT", "UNION",
  "INSERT", "UPDATE", "DELETE", "CREATE", "ALTER", "DROP", "SET", "VALUES",
]);

function formatSQL(sql: string): string {
  const normalized = sql.replace(/\s+/g, " ").trim();
  const tokens = normalized.split(/(\s+|,|\(|\))/g).filter(t => t.trim());
  let result = "";
  let indent = 0;
  let parenDepth = 0;

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const upper = token.toUpperCase();

    if (token === "(") {
      parenDepth++;
      result += " (";
      continue;
    }
    if (token === ")") {
      parenDepth--;
      result += ")";
      continue;
    }
    if (token === ",") {
      result += ",\n" + "  ".repeat(Math.max(1, indent));
      continue;
    }

    if (MAJOR_CLAUSES.has(upper) && parenDepth === 0) {
      if (result.length > 0) result += "\n";
      result += upper;
      indent = 1;
    } else if (upper === "AND" || upper === "OR") {
      result += "\n" + "  ".repeat(indent) + upper;
    } else if (upper === "ON") {
      result += "\n" + "  ".repeat(indent) + upper;
    } else if (upper === "JOIN" || (upper === "JOIN" && i > 0)) {
      const prev = tokens[i - 1]?.toUpperCase();
      if (prev === "INNER" || prev === "LEFT" || prev === "RIGHT" || prev === "FULL" || prev === "CROSS" || prev === "OUTER") {
        result += " " + upper;
      } else {
        result += "\n" + upper;
      }
    } else {
      if (result.length > 0 && !result.endsWith("\n") && !result.endsWith("(")) {
        result += " ";
      }
      result += SQL_KEYWORDS.includes(upper) ? upper : token;
    }
  }

  return result;
}

function minifySQL(sql: string): string {
  return sql.replace(/\s+/g, " ").replace(/\s*,\s*/g, ",").replace(/\s*\(\s*/g, "(").replace(/\s*\)\s*/g, ")").trim();
}

function highlightSQL(sql: string): string {
  const escaped = sql.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  let result = escaped;

  result = result.replace(/'[^']*'/g, match => `<span class="text-green-400">${match}</span>`);
  result = result.replace(/\b\d+\b/g, match => `<span class="text-orange-400">${match}</span>`);

  for (const kw of SQL_KEYWORDS) {
    const regex = new RegExp(`\\b(${kw})\\b`, "gi");
    result = result.replace(regex, (match) => {
      if (match.startsWith('<span')) return match;
      return `<span class="text-accent font-bold">${match.toUpperCase()}</span>`;
    });
  }

  result = result.replace(/--.*$/gm, match => `<span class="text-muted-foreground italic">${match}</span>`);

  return result;
}

const PRESETS = [
  { name: "SELECT", sql: "SELECT u.name, u.email, COUNT(o.id) as order_count FROM users u LEFT JOIN orders o ON u.id = o.user_id WHERE u.active = 1 AND u.created_at > '2024-01-01' GROUP BY u.id ORDER BY order_count DESC LIMIT 10" },
  { name: "INSERT", sql: "INSERT INTO users (name, email, role) VALUES ('John Doe', 'john@example.com', 'admin')" },
  { name: "UPDATE", sql: "UPDATE products SET price = price * 1.1, updated_at = NOW() WHERE category = 'electronics' AND stock > 0" },
  { name: "JOIN", sql: "SELECT p.name, c.name as category, p.price FROM products p INNER JOIN categories c ON p.category_id = c.id LEFT JOIN reviews r ON p.id = r.product_id WHERE p.active = true ORDER BY p.price ASC" },
  { name: "SUBQUERY", sql: "SELECT name, email FROM users WHERE id IN (SELECT user_id FROM orders WHERE total > 100 AND created_at > '2024-01-01') ORDER BY name" },
  { name: "CTE", sql: "WITH active_users AS (SELECT id, name FROM users WHERE active = true) SELECT au.name, COUNT(o.id) FROM active_users au LEFT JOIN orders o ON au.id = o.user_id GROUP BY au.id HAVING COUNT(o.id) > 5" },
];

export default function SQLFormatter() {
  const [sql, setSql] = useState(PRESETS[0].sql);
  const [isMinified, setIsMinified] = useState(false);

  const formatted = useMemo(() => isMinified ? minifySQL(sql) : formatSQL(sql), [sql, isMinified]);
  const highlighted = useMemo(() => highlightSQL(formatted), [formatted]);

  const explanation = useMemo(() => {
    const upper = sql.toUpperCase();
    const parts: string[] = [];
    if (upper.includes("SELECT")) parts.push("Retrieves data from tables");
    if (upper.includes("JOIN")) parts.push("Combines rows from multiple tables");
    if (upper.includes("WHERE")) parts.push("Filters results based on conditions");
    if (upper.includes("GROUP BY")) parts.push("Groups results by specified columns");
    if (upper.includes("HAVING")) parts.push("Filters grouped results");
    if (upper.includes("ORDER BY")) parts.push("Sorts results");
    if (upper.includes("LIMIT")) parts.push("Limits number of rows returned");
    if (upper.includes("INSERT")) parts.push("Adds new rows to a table");
    if (upper.includes("UPDATE")) parts.push("Modifies existing rows");
    if (upper.includes("DELETE")) parts.push("Removes rows from a table");
    if (upper.includes("WITH")) parts.push("Uses Common Table Expression (CTE)");
    return parts;
  }, [sql]);

  return (
    <>
      <Navbar />
      <ToolLayout id="sql-formatter">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-border">
          <div className="bg-background border-2 border-border flex flex-col min-h-[500px]">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">SQL INPUT</span>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => setSql(PRESETS[0].sql)}>SAMPLE</Button>
                <Button variant="ghost" size="sm" onClick={() => setSql("")}><RotateCcw className="w-3 h-3 mr-1" /> CLEAR</Button>
              </div>
            </div>
            <textarea
              value={sql}
              onChange={e => setSql(e.target.value)}
              className="flex-1 bg-transparent p-4 font-mono text-sm resize-none focus:outline-none text-foreground min-h-[250px]"
              spellCheck={false}
              placeholder="Paste your SQL query here..."
            />
            <div className="border-t-2 border-border p-4 space-y-3">
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => setSql(p.sql)} className="border-2 border-border px-3 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors text-left">{p.name}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-background border-2 border-border flex flex-col min-h-[500px]">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">FORMATTED</span>
              <div className="flex gap-2">
                <Button variant={isMinified ? "default" : "outline"} size="sm" onClick={() => setIsMinified(!isMinified)}>
                  {isMinified ? <Maximize2 className="w-3 h-3 mr-1" /> : <Minimize2 className="w-3 h-3 mr-1" />}
                  {isMinified ? "EXPAND" : "MINIFY"}
                </Button>
                <Button variant="ghost" size="sm" onClick={() => { copyToClipboard(formatted); toast.success("SQL copied"); }}><Copy className="w-3 h-3 mr-1" /> COPY</Button>
              </div>
            </div>
            <pre className="flex-1 p-4 font-mono text-sm overflow-auto leading-relaxed whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html: highlighted }} />

            {explanation.length > 0 && (
              <div className="border-t-2 border-border p-4">
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">QUERY EXPLANATION</span>
                <div className="space-y-1">
                  {explanation.map((e, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      <span className="text-accent font-bold">{i + 1}.</span>
                      <span className="text-foreground/80">{e}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t-2 border-border p-4">
              <div className="flex items-center justify-between text-xs font-mono text-muted-foreground">
                <span>{formatted.length} CHARS</span>
                <span>{formatted.split("\n").length} LINES</span>
              </div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
