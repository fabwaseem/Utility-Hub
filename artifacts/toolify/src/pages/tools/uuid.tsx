import { useState, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard, downloadFile } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RefreshCw, Download } from "lucide-react";

type IDType = "uuid-v4" | "nano-id" | "custom";

function generateUUIDv4(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, b => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const NANO_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-";
function generateNanoID(length: number = 21): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, b => NANO_CHARS[b % NANO_CHARS.length]).join("");
}

function generateCustom(length: number, charset: string, prefix: string, suffix: string): string {
  const chars = charset || "abcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  const body = Array.from(bytes, b => chars[b % chars.length]).join("");
  return `${prefix}${body}${suffix}`;
}

export default function UUID() {
  const [idType, setIdType] = useState<IDType>("uuid-v4");
  const [count, setCount] = useState(10);
  const [nanoLength, setNanoLength] = useState(21);
  const [customLength, setCustomLength] = useState(12);
  const [prefix, setPrefix] = useState("");
  const [suffix, setSuffix] = useState("");
  const [charset, setCharset] = useState("abcdefghijklmnopqrstuvwxyz0123456789");
  const [uppercase, setUppercase] = useState(false);
  const [ids, setIds] = useState<string[]>(() => Array.from({ length: 10 }, generateUUIDv4));

  const generate = useCallback(() => {
    const newIds = Array.from({ length: count }, () => {
      let id = "";
      switch (idType) {
        case "uuid-v4": id = generateUUIDv4(); break;
        case "nano-id": id = generateNanoID(nanoLength); break;
        case "custom": id = generateCustom(customLength, charset, prefix, suffix); break;
      }
      return uppercase ? id.toUpperCase() : id;
    });
    setIds(newIds);
  }, [idType, count, nanoLength, customLength, charset, prefix, suffix, uppercase]);

  const copyAll = () => {
    copyToClipboard(ids.join("\n"));
    toast.success(`${ids.length} IDs copied`);
  };

  const copyAsJSON = () => {
    copyToClipboard(JSON.stringify(ids, null, 2));
    toast.success("JSON copied");
  };

  const downloadAll = () => {
    downloadFile(ids.join("\n"), `ids-${idType}.txt`, "text/plain");
    toast.success("Downloaded");
  };

  const CHARSET_PRESETS = [
    { name: "ALPHA-NUM", value: "abcdefghijklmnopqrstuvwxyz0123456789" },
    { name: "HEX", value: "0123456789abcdef" },
    { name: "NUMBERS", value: "0123456789" },
    { name: "ALPHA", value: "abcdefghijklmnopqrstuvwxyz" },
  ];

  return (
    <>
      <Navbar />
      <ToolLayout id="uuid">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-5 max-h-[80vh] overflow-y-auto">
            <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground block">Controls</span>

            <div>
              <Label>ID TYPE</Label>
              <div className="grid grid-cols-3 gap-1 mt-2">
                {(["uuid-v4", "nano-id", "custom"] as IDType[]).map(t => (
                  <button key={t} onClick={() => { setIdType(t); }} className={`border-2 px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${idType === t ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{t}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>COUNT — {count}</Label>
              <input type="range" min="1" max="1000" value={count} onChange={e => setCount(+e.target.value)} className="w-full accent-accent mt-1" />
            </div>

            {idType === "nano-id" && (
              <div>
                <Label>LENGTH — {nanoLength}</Label>
                <input type="range" min="4" max="64" value={nanoLength} onChange={e => setNanoLength(+e.target.value)} className="w-full accent-accent mt-1" />
              </div>
            )}

            {idType === "custom" && (
              <>
                <div>
                  <Label>LENGTH — {customLength}</Label>
                  <input type="range" min="4" max="64" value={customLength} onChange={e => setCustomLength(+e.target.value)} className="w-full accent-accent mt-1" />
                </div>
                <div>
                  <Label>PREFIX</Label>
                  <Input value={prefix} onChange={e => setPrefix(e.target.value)} placeholder="e.g. usr_" className="mt-1 font-mono" />
                </div>
                <div>
                  <Label>SUFFIX</Label>
                  <Input value={suffix} onChange={e => setSuffix(e.target.value)} placeholder="e.g. _prod" className="mt-1 font-mono" />
                </div>
                <div>
                  <Label>CHARSET</Label>
                  <div className="grid grid-cols-2 gap-1 mt-1">
                    {CHARSET_PRESETS.map(p => (
                      <button key={p.name} onClick={() => setCharset(p.value)} className={`border-2 border-border px-2 py-1.5 text-[10px] font-bold uppercase tracking-widest transition-colors ${charset === p.value ? "bg-accent text-accent-foreground border-accent" : "text-muted-foreground hover:border-accent"}`}>{p.name}</button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <div className="flex items-center gap-3">
              <button onClick={() => setUppercase(!uppercase)} className={`border-2 border-border px-4 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${uppercase ? "bg-accent text-accent-foreground border-accent" : "text-muted-foreground hover:border-accent"}`}>UPPERCASE</button>
            </div>

            <Button className="w-full" onClick={generate}>
              <RefreshCw className="w-4 h-4 mr-2" /> GENERATE {count} IDS
            </Button>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="flex-1" onClick={copyAll}><Copy className="w-3 h-3 mr-1" /> COPY ALL</Button>
              <Button variant="outline" size="sm" className="flex-1" onClick={copyAsJSON}><Copy className="w-3 h-3 mr-1" /> JSON</Button>
              <Button variant="outline" size="sm" className="flex-1" onClick={downloadAll}><Download className="w-3 h-3 mr-1" /> .TXT</Button>
            </div>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">{ids.length} GENERATED IDS</span>
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{idType.toUpperCase()}</span>
            </div>
            <div className="flex-1 overflow-auto p-4">
              <div className="space-y-0 divide-y divide-border">
                {ids.slice(0, 200).map((id, i) => (
                  <button
                    key={i}
                    onClick={() => { copyToClipboard(id); toast.success("ID copied"); }}
                    className="w-full flex items-center gap-4 py-2 group hover:bg-accent/10 transition-colors text-left"
                  >
                    <span className="text-[10px] font-bold tracking-widest text-muted-foreground/50 w-8 text-right">{i + 1}</span>
                    <span className="font-mono text-sm text-foreground group-hover:text-accent transition-colors truncate">{id}</span>
                  </button>
                ))}
                {ids.length > 200 && (
                  <div className="py-4 text-center text-xs font-bold uppercase tracking-widest text-muted-foreground">
                    ... and {ids.length - 200} more (copy all to get full list)
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
