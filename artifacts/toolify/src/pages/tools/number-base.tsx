import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

type Base = 2 | 8 | 10 | 16 | 36;

const BASES: { base: Base; name: string }[] = [
  { base: 2, name: "BINARY" },
  { base: 8, name: "OCTAL" },
  { base: 10, name: "DECIMAL" },
  { base: 16, name: "HEX" },
  { base: 36, name: "BASE36" },
];

const PRESETS = [
  { name: "ZERO", value: "0", base: 10 as Base },
  { name: "MAX BYTE", value: "255", base: 10 as Base },
  { name: "256", value: "256", base: 10 as Base },
  { name: "1024", value: "1024", base: 10 as Base },
  { name: "65535", value: "65535", base: 10 as Base },
  { name: "HEX FF", value: "FF", base: 16 as Base },
  { name: "HEX DEAD", value: "DEADBEEF", base: 16 as Base },
  { name: "BIN 1010", value: "10101010", base: 2 as Base },
  { name: "OCTAL 777", value: "777", base: 8 as Base },
  { name: "INT32 MAX", value: "2147483647", base: 10 as Base },
  { name: "POWER 2^16", value: "65536", base: 10 as Base },
  { name: "BASE36 ZZZ", value: "ZZZ", base: 36 as Base },
];

function parseInput(value: string, base: Base): bigint | null {
  try {
    const cleaned = value.trim().replace(/\s/g, "").replace(/^0[xXbBoO]/, "");
    if (!cleaned) return null;
    const valid = base === 2 ? /^[01]+$/ : base === 8 ? /^[0-7]+$/ : base === 10 ? /^-?[0-9]+$/ : base === 16 ? /^[0-9a-fA-F]+$/ : /^[0-9a-zA-Z]+$/;
    if (!valid.test(cleaned)) return null;
    if (base === 10) return BigInt(cleaned);
    return BigInt(parseInt(cleaned, base));
  } catch {
    return null;
  }
}

function toBinary(n: bigint): string {
  if (n < 0n) return "-" + (-n).toString(2);
  return n.toString(2);
}

function toGroupedBinary(n: bigint): string {
  const bin = toBinary(n);
  const padded = bin.padStart(Math.ceil(bin.length / 4) * 4, "0");
  return padded.match(/.{4}/g)?.join(" ") || bin;
}

function twosComplement(n: bigint, bits: number): string {
  if (n >= 0n) return n.toString(2).padStart(bits, "0");
  const mask = (1n << BigInt(bits)) - 1n;
  return ((mask + 1n + n) & mask).toString(2).padStart(bits, "0");
}

function toIEEE754(n: number): { sign: string; exponent: string; mantissa: string; hex: string } {
  const buf = new ArrayBuffer(8);
  new Float64Array(buf)[0] = n;
  const view = new DataView(buf);
  const hi = view.getUint32(0, false);
  const lo = view.getUint32(4, false);
  const bits = hi.toString(2).padStart(32, "0") + lo.toString(2).padStart(32, "0");
  return {
    sign: bits[0],
    exponent: bits.slice(1, 12),
    mantissa: bits.slice(12),
    hex: hi.toString(16).padStart(8, "0") + lo.toString(16).padStart(8, "0"),
  };
}

export default function NumberBase() {
  const [input, setInput] = useState("255");
  const [inputBase, setInputBase] = useState<Base>(10);
  const [bitWidth, setBitWidth] = useState(32);

  const parsed = useMemo(() => parseInput(input, inputBase), [input, inputBase]);

  const conversions = useMemo(() => {
    if (parsed === null) return null;
    const n = parsed;
    const num = Number(n);
    const ieee = Number.isFinite(num) ? toIEEE754(num) : null;

    return {
      decimal: n.toString(10),
      binary: toBinary(n),
      groupedBinary: toGroupedBinary(n),
      octal: n >= 0n ? n.toString(8) : "-" + (-n).toString(8),
      hex: n >= 0n ? n.toString(16).toUpperCase() : "-" + (-n).toString(16).toUpperCase(),
      base36: n >= 0n ? n.toString(36).toUpperCase() : "-" + (-n).toString(36).toUpperCase(),
      twosComp8: twosComplement(n, 8),
      twosComp16: twosComplement(n, 16),
      twosComp32: twosComplement(n, 32),
      twosCompCustom: twosComplement(n, bitWidth),
      bitLength: toBinary(n < 0n ? -n : n).length,
      byteLength: Math.ceil(toBinary(n < 0n ? -n : n).length / 8),
      isPowerOf2: n > 0n && (n & (n - 1n)) === 0n,
      isEven: (n & 1n) === 0n,
      ieee,
    };
  }, [parsed, bitWidth]);

  const Row = ({ label, value, mono }: { label: string; value: string; mono?: boolean }) => (
    <div className="flex items-center justify-between py-1.5 border-b-2 border-border">
      <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">{label}</span>
      <button onClick={() => { copyToClipboard(value); toast.success("Copied"); }} className={`text-xs text-foreground hover:text-accent transition-colors text-right max-w-[70%] truncate ${mono !== false ? "font-mono" : ""}`}>{value}</button>
    </div>
  );

  return (
    <>
      <Navbar />
      <ToolLayout id="number-base">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>INPUT BASE</Label>
              <div className="flex gap-1 mt-1">
                {BASES.map((b) => (
                  <button key={b.base} onClick={() => setInputBase(b.base)} aria-pressed={inputBase === b.base} className={`flex-1 border-2 py-1.5 text-[8px] font-bold uppercase tracking-widest transition-colors ${inputBase === b.base ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{b.name}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>INPUT VALUE (BASE {inputBase})</Label>
              <input value={input} onChange={(e) => setInput(e.target.value)} className="w-full bg-muted border-2 border-border px-3 py-2 text-sm font-mono mt-1 focus:outline-none focus:border-accent text-foreground" spellCheck={false} placeholder={inputBase === 2 ? "10101010" : inputBase === 16 ? "FF" : "255"} />
              {parsed === null && input && <p className="text-red-400 text-[9px] font-mono mt-1">INVALID FOR BASE {inputBase}</p>}
            </div>

            <div>
              <Label>TWO'S COMPLEMENT BITS — {bitWidth}</Label>
              <div className="flex gap-1 mt-1">
                {[8, 16, 32, 64].map((b) => (
                  <button key={b} onClick={() => setBitWidth(b)} aria-pressed={bitWidth === b} className={`flex-1 border-2 py-1 text-[9px] font-bold tracking-widest transition-colors ${bitWidth === b ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{b}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {PRESETS.map((p) => (
                  <button key={p.name} onClick={() => { setInput(p.value); setInputBase(p.base); }} className="border-2 border-border px-1 py-1 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-1">
              <Button onClick={() => { if (conversions) { const all = `Decimal: ${conversions.decimal}\nBinary: ${conversions.binary}\nOctal: ${conversions.octal}\nHex: ${conversions.hex}\nBase36: ${conversions.base36}`; copyToClipboard(all); toast.success("All copied"); } }} className="flex-1 gap-1" disabled={!conversions}><Copy className="w-3.5 h-3.5" />COPY ALL</Button>
              <Button variant="outline" onClick={() => { setInput("255"); setInputBase(10); }}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>CONVERSIONS</Label>
              {conversions && <span className="text-[9px] font-mono text-muted-foreground">{conversions.bitLength} BITS • {conversions.byteLength} BYTES</span>}
            </div>
            <div className="flex-1 border-2 border-border overflow-y-auto p-4">
              {conversions ? (
                <div>
                  <Row label="DECIMAL" value={conversions.decimal} />
                  <Row label="BINARY" value={conversions.binary} />
                  <Row label="BINARY (GROUPED)" value={conversions.groupedBinary} />
                  <Row label="OCTAL" value={conversions.octal} />
                  <Row label="HEXADECIMAL" value={conversions.hex} />
                  <Row label="BASE36" value={conversions.base36} />

                  <div className="py-2" />
                  <div className="text-[9px] font-bold uppercase tracking-widest text-accent mb-1">TWO'S COMPLEMENT</div>
                  <Row label="8-BIT" value={conversions.twosComp8} />
                  <Row label="16-BIT" value={conversions.twosComp16} />
                  <Row label="32-BIT" value={conversions.twosComp32} />
                  <Row label={`${bitWidth}-BIT`} value={conversions.twosCompCustom} />

                  <div className="py-2" />
                  <div className="text-[9px] font-bold uppercase tracking-widest text-accent mb-1">PROPERTIES</div>
                  <Row label="BIT LENGTH" value={String(conversions.bitLength)} />
                  <Row label="BYTE LENGTH" value={String(conversions.byteLength)} />
                  <Row label="POWER OF 2" value={conversions.isPowerOf2 ? "YES" : "NO"} mono={false} />
                  <Row label="EVEN/ODD" value={conversions.isEven ? "EVEN" : "ODD"} mono={false} />

                  {conversions.ieee && (
                    <>
                      <div className="py-2" />
                      <div className="text-[9px] font-bold uppercase tracking-widest text-accent mb-1">IEEE 754 (FLOAT64)</div>
                      <Row label="SIGN" value={conversions.ieee.sign} />
                      <Row label="EXPONENT (11-BIT)" value={conversions.ieee.exponent} />
                      <Row label="MANTISSA (52-BIT)" value={conversions.ieee.mantissa.slice(0, 20) + "..."} />
                      <Row label="HEX" value={conversions.ieee.hex.toUpperCase()} />
                    </>
                  )}

                  <div className="py-2" />
                  <div className="text-[9px] font-bold uppercase tracking-widest text-accent mb-1">BIT VISUALIZATION</div>
                  <div className="bg-muted border-2 border-border p-2 mt-1">
                    <div className="flex flex-wrap gap-0.5">
                      {conversions.groupedBinary.replace(/\s/g, "").split("").map((bit, i) => (
                        <div key={i} className={`w-5 h-5 flex items-center justify-center text-[9px] font-mono font-bold border-2 border-border ${bit === "1" ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"}`}>{bit}</div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-center text-muted-foreground text-xs font-bold uppercase tracking-widest py-12">ENTER A VALID NUMBER</p>
              )}
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
