import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, ArrowLeftRight } from "lucide-react";

type Category = "css" | "length" | "weight" | "time" | "data" | "temperature";

interface UnitDef {
  name: string;
  toBase: (v: number) => number;
  fromBase: (v: number) => number;
}

const UNITS: Record<Category, Record<string, UnitDef>> = {
  css: {
    px: { name: "Pixels", toBase: v => v, fromBase: v => v },
    rem: { name: "REM (16px)", toBase: v => v * 16, fromBase: v => v / 16 },
    em: { name: "EM (16px)", toBase: v => v * 16, fromBase: v => v / 16 },
    vw: { name: "VW (1920px)", toBase: v => v * 19.2, fromBase: v => v / 19.2 },
    vh: { name: "VH (1080px)", toBase: v => v * 10.8, fromBase: v => v / 10.8 },
    pt: { name: "Points", toBase: v => v * 1.333, fromBase: v => v / 1.333 },
    "%": { name: "Percent", toBase: v => v, fromBase: v => v },
  },
  length: {
    m: { name: "Meters", toBase: v => v, fromBase: v => v },
    km: { name: "Kilometers", toBase: v => v * 1000, fromBase: v => v / 1000 },
    cm: { name: "Centimeters", toBase: v => v / 100, fromBase: v => v * 100 },
    mm: { name: "Millimeters", toBase: v => v / 1000, fromBase: v => v * 1000 },
    in: { name: "Inches", toBase: v => v * 0.0254, fromBase: v => v / 0.0254 },
    ft: { name: "Feet", toBase: v => v * 0.3048, fromBase: v => v / 0.3048 },
    mi: { name: "Miles", toBase: v => v * 1609.344, fromBase: v => v / 1609.344 },
  },
  weight: {
    kg: { name: "Kilograms", toBase: v => v, fromBase: v => v },
    g: { name: "Grams", toBase: v => v / 1000, fromBase: v => v * 1000 },
    mg: { name: "Milligrams", toBase: v => v / 1e6, fromBase: v => v * 1e6 },
    lb: { name: "Pounds", toBase: v => v * 0.453592, fromBase: v => v / 0.453592 },
    oz: { name: "Ounces", toBase: v => v * 0.0283495, fromBase: v => v / 0.0283495 },
  },
  time: {
    ms: { name: "Milliseconds", toBase: v => v / 1000, fromBase: v => v * 1000 },
    s: { name: "Seconds", toBase: v => v, fromBase: v => v },
    min: { name: "Minutes", toBase: v => v * 60, fromBase: v => v / 60 },
    h: { name: "Hours", toBase: v => v * 3600, fromBase: v => v / 3600 },
    d: { name: "Days", toBase: v => v * 86400, fromBase: v => v / 86400 },
  },
  data: {
    B: { name: "Bytes", toBase: v => v, fromBase: v => v },
    KB: { name: "Kilobytes", toBase: v => v * 1024, fromBase: v => v / 1024 },
    MB: { name: "Megabytes", toBase: v => v * 1048576, fromBase: v => v / 1048576 },
    GB: { name: "Gigabytes", toBase: v => v * 1073741824, fromBase: v => v / 1073741824 },
    TB: { name: "Terabytes", toBase: v => v * 1099511627776, fromBase: v => v / 1099511627776 },
  },
  temperature: {
    "°C": { name: "Celsius", toBase: v => v, fromBase: v => v },
    "°F": { name: "Fahrenheit", toBase: v => (v - 32) * 5 / 9, fromBase: v => v * 9 / 5 + 32 },
    K: { name: "Kelvin", toBase: v => v - 273.15, fromBase: v => v + 273.15 },
  },
};

const CATEGORY_LABELS: Record<Category, string> = {
  css: "CSS UNITS", length: "LENGTH", weight: "WEIGHT",
  time: "TIME", data: "DATA", temperature: "TEMPERATURE",
};

export default function UnitConverter() {
  const [category, setCategory] = useState<Category>("css");
  const [value, setValue] = useState("16");
  const [fromUnit, setFromUnit] = useState("px");
  const [toUnit, setToUnit] = useState("rem");

  const units = UNITS[category];
  const unitKeys = Object.keys(units);

  const numValue = parseFloat(value) || 0;

  const converted = useMemo(() => {
    if (!units[fromUnit] || !units[toUnit]) return 0;
    const base = units[fromUnit].toBase(numValue);
    return units[toUnit].fromBase(base);
  }, [numValue, fromUnit, toUnit, units]);

  const allConversions = useMemo(() => {
    if (!units[fromUnit]) return {};
    const base = units[fromUnit].toBase(numValue);
    const results: Record<string, number> = {};
    for (const [key, def] of Object.entries(units)) {
      if (key !== fromUnit) results[key] = def.fromBase(base);
    }
    return results;
  }, [numValue, fromUnit, units]);

  const swap = () => {
    const newVal = formatNumber(converted);
    setValue(newVal);
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const handleCategoryChange = (cat: Category) => {
    setCategory(cat);
    const keys = Object.keys(UNITS[cat]);
    setFromUnit(keys[0]);
    setToUnit(keys[1] || keys[0]);
  };

  function formatNumber(n: number): string {
    if (Number.isInteger(n)) return n.toString();
    return parseFloat(n.toFixed(6)).toString();
  }

  return (
    <>
      <Navbar />
      <ToolLayout id="unit-converter">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-5 max-h-[80vh] overflow-y-auto">
            <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground block">Controls</span>

            <div>
              <Label>CATEGORY</Label>
              <div className="grid grid-cols-3 gap-1 mt-2">
                {(Object.keys(UNITS) as Category[]).map(c => (
                  <button key={c} onClick={() => handleCategoryChange(c)} className={`border-2 px-2 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${category === c ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{CATEGORY_LABELS[c]}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>VALUE</Label>
              <Input type="number" value={value} onChange={e => setValue(e.target.value)} className="mt-1 text-xl font-bold font-mono" />
            </div>

            <div>
              <Label>FROM</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {unitKeys.map(u => (
                  <button key={u} onClick={() => setFromUnit(u)} className={`border-2 px-2 py-1.5 text-[10px] font-bold uppercase tracking-widest transition-colors ${fromUnit === u ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{u}</button>
                ))}
              </div>
            </div>

            <div className="flex justify-center">
              <Button variant="outline" size="icon" onClick={swap} aria-label="Swap units"><ArrowLeftRight className="w-4 h-4" /></Button>
            </div>

            <div>
              <Label>TO</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {unitKeys.map(u => (
                  <button key={u} onClick={() => setToUnit(u)} className={`border-2 px-2 py-1.5 text-[10px] font-bold uppercase tracking-widest transition-colors ${toUnit === u ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{u}</button>
                ))}
              </div>
            </div>

            <div className="border-2 border-accent p-4 text-center">
              <div className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-1">RESULT</div>
              <div className="text-3xl font-bold font-mono text-accent">{formatNumber(converted)}</div>
              <div className="text-xs font-bold uppercase tracking-widest text-muted-foreground mt-1">{units[toUnit]?.name || toUnit}</div>
            </div>

            <Button variant="outline" className="w-full" onClick={() => { copyToClipboard(`${formatNumber(converted)}${toUnit}`); toast.success("Copied"); }}>
              <Copy className="w-3 h-3 mr-2" /> COPY RESULT
            </Button>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] p-8">
            <div className="mb-6">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">{CATEGORY_LABELS[category]} — ALL CONVERSIONS</span>
            </div>
            <div className="text-center mb-8">
              <span className="text-5xl md:text-6xl font-bold font-mono tracking-tighter text-foreground">{value}</span>
              <span className="text-2xl font-bold uppercase tracking-widest text-muted-foreground ml-3">{fromUnit}</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-border">
              {Object.entries(allConversions).map(([unit, val]) => (
                <button
                  key={unit}
                  onClick={() => { copyToClipboard(`${formatNumber(val)}${unit}`); toast.success(`${unit} copied`); }}
                  className="bg-background p-4 flex items-center justify-between group hover:bg-accent transition-colors"
                >
                  <div>
                    <div className="text-xl font-bold font-mono tracking-tighter group-hover:text-accent-foreground transition-colors">{formatNumber(val)}</div>
                    <div className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground group-hover:text-accent-foreground/60 transition-colors">{units[unit].name}</div>
                  </div>
                  <span className="text-lg font-bold uppercase tracking-widest text-muted-foreground/30 group-hover:text-accent-foreground/30 transition-colors">{unit}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
