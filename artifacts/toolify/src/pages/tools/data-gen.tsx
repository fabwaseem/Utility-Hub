import { useState, useMemo, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, Shuffle, RotateCcw } from "lucide-react";

type OutputFormat = "json" | "csv" | "sql" | "typescript";
type FieldType = "firstName" | "lastName" | "fullName" | "email" | "phone" | "company" | "jobTitle" | "address" | "city" | "country" | "zipCode" | "avatar" | "id" | "uuid" | "boolean" | "date" | "number" | "paragraph";

interface FieldConfig {
  id: string;
  name: string;
  type: FieldType;
}

let _fid = 0;
function nextId(): string { return `f-${++_fid}`; }

const FIRST_NAMES = ["James", "Mary", "John", "Patricia", "Robert", "Jennifer", "Michael", "Linda", "David", "Elizabeth", "William", "Barbara", "Richard", "Susan", "Joseph", "Jessica", "Thomas", "Sarah", "Charles", "Karen", "Christopher", "Lisa", "Daniel", "Nancy", "Matthew", "Betty", "Anthony", "Margaret", "Mark", "Sandra", "Emma", "Olivia", "Ava", "Sophia", "Isabella", "Mia", "Charlotte", "Amelia", "Harper", "Evelyn"];
const LAST_NAMES = ["Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis", "Rodriguez", "Martinez", "Hernandez", "Lopez", "Gonzalez", "Wilson", "Anderson", "Thomas", "Taylor", "Moore", "Jackson", "Martin", "Lee", "Perez", "Thompson", "White", "Harris", "Sanchez", "Clark", "Ramirez", "Lewis", "Robinson"];
const COMPANIES = ["Acme Corp", "TechVault", "DataFlow", "CloudNine", "CodeForge", "PixelPerfect", "NovaTech", "ByteWorks", "SkyLab", "CyberDyne", "InnoSoft", "WebScale", "AppStack", "DevCore", "NetPrime", "DigiCraft", "ProStack", "EdgeTech", "MindSpark", "CoreLogic"];
const JOBS = ["Software Engineer", "Product Manager", "UX Designer", "Data Scientist", "DevOps Engineer", "Frontend Developer", "Backend Developer", "Full Stack Developer", "QA Engineer", "Tech Lead", "CTO", "VP Engineering", "System Architect", "Cloud Engineer", "ML Engineer", "Mobile Developer", "Security Engineer", "Database Admin", "Scrum Master", "Project Manager"];
const STREETS = ["Oak Ave", "Maple St", "Cedar Rd", "Pine Blvd", "Elm Way", "Birch Dr", "Willow Ln", "Park Ave", "Main St", "Broadway"];
const CITIES = ["New York", "San Francisco", "Austin", "Seattle", "Denver", "Chicago", "Boston", "Portland", "Miami", "Nashville", "Berlin", "London", "Tokyo", "Paris", "Amsterdam"];
const COUNTRIES = ["United States", "United Kingdom", "Canada", "Germany", "France", "Japan", "Australia", "Netherlands", "Sweden", "Norway"];
const DOMAINS = ["gmail.com", "outlook.com", "company.io", "mail.com", "work.dev", "tech.org"];

function pick<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }
function randInt(min: number, max: number): number { return Math.floor(Math.random() * (max - min + 1)) + min; }

function generateField(type: FieldType): string | number | boolean {
  const fn = pick(FIRST_NAMES);
  const ln = pick(LAST_NAMES);
  switch (type) {
    case "firstName": return fn;
    case "lastName": return ln;
    case "fullName": return `${fn} ${ln}`;
    case "email": return `${fn.toLowerCase()}.${ln.toLowerCase()}${randInt(1, 99)}@${pick(DOMAINS)}`;
    case "phone": return `+1${randInt(200, 999)}${randInt(100, 999)}${randInt(1000, 9999)}`;
    case "company": return pick(COMPANIES);
    case "jobTitle": return pick(JOBS);
    case "address": return `${randInt(100, 9999)} ${pick(STREETS)}`;
    case "city": return pick(CITIES);
    case "country": return pick(COUNTRIES);
    case "zipCode": return String(randInt(10000, 99999));
    case "avatar": return `https://api.dicebear.com/7.x/initials/svg?seed=${fn}+${ln}`;
    case "id": return randInt(1, 100000);
    case "uuid": return crypto.randomUUID();
    case "boolean": return Math.random() > 0.5;
    case "date": { const d = new Date(Date.now() - randInt(0, 365 * 5) * 86400000); return d.toISOString().split("T")[0]; }
    case "number": return randInt(0, 10000);
    case "paragraph": return "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.";
  }
}

const DEFAULT_FIELDS: FieldConfig[] = [
  { id: nextId(), name: "id", type: "id" },
  { id: nextId(), name: "name", type: "fullName" },
  { id: nextId(), name: "email", type: "email" },
  { id: nextId(), name: "company", type: "company" },
  { id: nextId(), name: "jobTitle", type: "jobTitle" },
  { id: nextId(), name: "phone", type: "phone" },
  { id: nextId(), name: "city", type: "city" },
  { id: nextId(), name: "active", type: "boolean" },
];

const FIELD_TYPES: { value: FieldType; label: string }[] = [
  { value: "id", label: "ID (Number)" },
  { value: "uuid", label: "UUID" },
  { value: "firstName", label: "First Name" },
  { value: "lastName", label: "Last Name" },
  { value: "fullName", label: "Full Name" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone" },
  { value: "company", label: "Company" },
  { value: "jobTitle", label: "Job Title" },
  { value: "address", label: "Address" },
  { value: "city", label: "City" },
  { value: "country", label: "Country" },
  { value: "zipCode", label: "Zip Code" },
  { value: "avatar", label: "Avatar URL" },
  { value: "boolean", label: "Boolean" },
  { value: "date", label: "Date" },
  { value: "number", label: "Number" },
  { value: "paragraph", label: "Paragraph" },
];

const TEMPLATE_PRESETS = [
  { name: "USERS", fields: [{ name: "id", type: "id" as FieldType }, { name: "name", type: "fullName" as FieldType }, { name: "email", type: "email" as FieldType }, { name: "avatar", type: "avatar" as FieldType }, { name: "active", type: "boolean" as FieldType }] },
  { name: "EMPLOYEES", fields: [{ name: "id", type: "id" as FieldType }, { name: "name", type: "fullName" as FieldType }, { name: "email", type: "email" as FieldType }, { name: "company", type: "company" as FieldType }, { name: "title", type: "jobTitle" as FieldType }, { name: "phone", type: "phone" as FieldType }] },
  { name: "ADDRESSES", fields: [{ name: "id", type: "id" as FieldType }, { name: "name", type: "fullName" as FieldType }, { name: "street", type: "address" as FieldType }, { name: "city", type: "city" as FieldType }, { name: "country", type: "country" as FieldType }, { name: "zip", type: "zipCode" as FieldType }] },
  { name: "PRODUCTS", fields: [{ name: "id", type: "uuid" as FieldType }, { name: "name", type: "company" as FieldType }, { name: "price", type: "number" as FieldType }, { name: "inStock", type: "boolean" as FieldType }, { name: "createdAt", type: "date" as FieldType }] },
];

function sanitizeIdentifier(name: string): string {
  return name.replace(/[^a-zA-Z0-9_]/g, "_").replace(/^[0-9]/, "_$&");
}

function escapeForSql(v: string | number | boolean): string {
  if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
  if (typeof v === "number") return String(v);
  return `'${String(v).replace(/'/g, "''")}'`;
}

export default function DataGen() {
  const [fields, setFields] = useState<FieldConfig[]>(DEFAULT_FIELDS);
  const [count, setCount] = useState(10);
  const [format, setFormat] = useState<OutputFormat>("json");
  const [seed, setSeed] = useState(0);
  const [tableName, setTableName] = useState("users");

  const data = useMemo(() => {
    void seed;
    return Array.from({ length: count }, () => {
      const row: Record<string, string | number | boolean> = {};
      for (const f of fields) {
        row[f.name] = generateField(f.type);
      }
      return row;
    });
  }, [fields, count, seed]);

  const output = useMemo(() => {
    switch (format) {
      case "json":
        return JSON.stringify(data, null, 2);
      case "csv": {
        const header = fields.map(f => f.name).join(",");
        const rows = data.map(row => fields.map(f => {
          const v = row[f.name];
          const s = String(v);
          return s.includes(",") || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s;
        }).join(","));
        return [header, ...rows].join("\n");
      }
      case "sql": {
        const safeTbl = sanitizeIdentifier(tableName);
        const safeCols = fields.map(f => sanitizeIdentifier(f.name));
        const cols = safeCols.join(", ");
        const rows = data.map(row => {
          const vals = fields.map(f => escapeForSql(row[f.name])).join(", ");
          return `INSERT INTO ${safeTbl} (${cols}) VALUES (${vals});`;
        });
        return rows.join("\n");
      }
      case "typescript": {
        const safeName = sanitizeIdentifier(tableName);
        const typeName = safeName.charAt(0).toUpperCase() + safeName.slice(1);
        const iface = `interface ${typeName} {\n${fields.map(f => {
          const t = f.type === "id" || f.type === "number" ? "number" : f.type === "boolean" ? "boolean" : "string";
          return `  ${sanitizeIdentifier(f.name)}: ${t};`;
        }).join("\n")}\n}\n\n`;
        return iface + `const data: ${typeName}[] = ${JSON.stringify(data, null, 2)};`;
      }
    }
  }, [data, format, fields, tableName]);

  const addField = () => {
    setFields(fs => [...fs, { id: nextId(), name: "newField", type: "firstName" }]);
  };

  const removeField = (id: string) => {
    setFields(fs => fs.filter(f => f.id !== id));
  };

  const updateField = (id: string, patch: Partial<FieldConfig>) => {
    setFields(fs => fs.map(f => f.id === id ? { ...f, ...patch } : f));
  };

  const applyPreset = (p: typeof TEMPLATE_PRESETS[0]) => {
    setFields(p.fields.map(f => ({ ...f, id: nextId() })));
    setTableName(p.name.toLowerCase());
  };

  return (
    <>
      <Navbar />
      <ToolLayout id="data-gen">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Schema — {fields.length} fields</span>
              <div className="flex gap-1">
                <Button variant="outline" size="sm" onClick={() => setSeed(s => s + 1)}><Shuffle className="w-3 h-3 mr-1" /> REGENERATE</Button>
                <Button variant="outline" size="sm" onClick={() => { setFields(DEFAULT_FIELDS); setCount(10); }}><RotateCcw className="w-3 h-3" /></Button>
              </div>
            </div>

            <div>
              <Label>COUNT — {count}</Label>
              <input type="range" min="1" max="100" value={count} onChange={e => setCount(+e.target.value)} className="w-full accent-accent mt-1" />
            </div>

            <div className="space-y-2">
              {fields.map(f => (
                <div key={f.id} className="border-2 border-border p-2 flex gap-1 items-center">
                  <input value={f.name} onChange={e => updateField(f.id, { name: e.target.value })} className="bg-transparent border-b border-border px-1 py-0.5 text-xs font-mono flex-1 focus:outline-none focus:border-accent text-foreground" spellCheck={false} />
                  <select value={f.type} onChange={e => updateField(f.id, { type: e.target.value as FieldType })} className="bg-muted border border-border px-1 py-0.5 text-[9px] font-bold uppercase tracking-widest focus:outline-none focus:border-accent text-foreground">
                    {FIELD_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                  <button onClick={() => removeField(f.id)} aria-label={`Remove ${f.name} field`} className="text-muted-foreground hover:text-red-400 text-xs">×</button>
                </div>
              ))}
              <Button variant="outline" size="sm" className="w-full" onClick={addField}>+ ADD FIELD</Button>
            </div>

            <div>
              <Label>TEMPLATES</Label>
              <div className="grid grid-cols-4 gap-1 mt-2">
                {TEMPLATE_PRESETS.map(p => (
                  <button key={p.name} onClick={() => applyPreset(p)} className="border-2 border-border px-2 py-1.5 text-[9px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1">
              {(["json", "csv", "sql", "typescript"] as OutputFormat[]).map(f => (
                <button key={f} onClick={() => setFormat(f)} className={`border-2 px-2 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${format === f ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{f === "typescript" ? "TS" : f.toUpperCase()}</button>
              ))}
            </div>

            {(format === "sql" || format === "typescript") && (
              <div>
                <Label>TABLE NAME</Label>
                <input value={tableName} onChange={e => setTableName(e.target.value)} className="w-full bg-muted border-2 border-border px-2 py-1.5 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" spellCheck={false} />
              </div>
            )}

            <Button className="w-full" onClick={() => { copyToClipboard(output); toast.success(`${format.toUpperCase()} copied`); }}>
              <Copy className="w-3 h-3 mr-2" /> COPY {count} RECORDS
            </Button>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">{format.toUpperCase()} — {count} RECORDS</span>
              <span className="text-xs font-mono text-muted-foreground">{fields.length} fields</span>
            </div>
            <pre className="flex-1 p-4 font-mono text-xs overflow-auto whitespace-pre-wrap text-foreground/90">{output}</pre>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
