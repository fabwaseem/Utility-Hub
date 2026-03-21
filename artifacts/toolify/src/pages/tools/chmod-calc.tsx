import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

type PermBit = boolean;

interface PermSet {
  read: PermBit;
  write: PermBit;
  execute: PermBit;
}

const DEFAULT_PERMS = {
  owner: { read: true, write: true, execute: true } as PermSet,
  group: { read: true, write: false, execute: true } as PermSet,
  others: { read: true, write: false, execute: true } as PermSet,
};

const PRESETS = [
  { name: "777 — FULL", owner: { read: true, write: true, execute: true }, group: { read: true, write: true, execute: true }, others: { read: true, write: true, execute: true } },
  { name: "755 — STD DIR", owner: { read: true, write: true, execute: true }, group: { read: true, write: false, execute: true }, others: { read: true, write: false, execute: true } },
  { name: "644 — STD FILE", owner: { read: true, write: true, execute: false }, group: { read: true, write: false, execute: false }, others: { read: true, write: false, execute: false } },
  { name: "600 — PRIVATE", owner: { read: true, write: true, execute: false }, group: { read: false, write: false, execute: false }, others: { read: false, write: false, execute: false } },
  { name: "700 — OWNER ONLY", owner: { read: true, write: true, execute: true }, group: { read: false, write: false, execute: false }, others: { read: false, write: false, execute: false } },
  { name: "750 — GROUP READ", owner: { read: true, write: true, execute: true }, group: { read: true, write: false, execute: true }, others: { read: false, write: false, execute: false } },
  { name: "664 — SHARED", owner: { read: true, write: true, execute: false }, group: { read: true, write: true, execute: false }, others: { read: true, write: false, execute: false } },
  { name: "444 — READ ONLY", owner: { read: true, write: false, execute: false }, group: { read: true, write: false, execute: false }, others: { read: true, write: false, execute: false } },
  { name: "000 — NONE", owner: { read: false, write: false, execute: false }, group: { read: false, write: false, execute: false }, others: { read: false, write: false, execute: false } },
  { name: "400 — SSH KEY", owner: { read: true, write: false, execute: false }, group: { read: false, write: false, execute: false }, others: { read: false, write: false, execute: false } },
  { name: "775 — COLLAB", owner: { read: true, write: true, execute: true }, group: { read: true, write: true, execute: true }, others: { read: true, write: false, execute: true } },
  { name: "666 — RW ALL", owner: { read: true, write: true, execute: false }, group: { read: true, write: true, execute: false }, others: { read: true, write: true, execute: false } },
];

function permToOctal(p: PermSet): number {
  return (p.read ? 4 : 0) + (p.write ? 2 : 0) + (p.execute ? 1 : 0);
}

function permToSymbol(p: PermSet): string {
  return (p.read ? "r" : "-") + (p.write ? "w" : "-") + (p.execute ? "x" : "-");
}

export default function ChmodCalcTool() {
  const [owner, setOwner] = useState<PermSet>(DEFAULT_PERMS.owner);
  const [group, setGroup] = useState<PermSet>(DEFAULT_PERMS.group);
  const [others, setOthers] = useState<PermSet>(DEFAULT_PERMS.others);
  const [octalInput, setOctalInput] = useState("");

  const octal = `${permToOctal(owner)}${permToOctal(group)}${permToOctal(others)}`;
  const symbolic = `-${permToSymbol(owner)}${permToSymbol(group)}${permToSymbol(others)}`;
  const chmodCmd = `chmod ${octal} filename`;
  const chmodSymbolicCmd = `chmod u=${permToSymbol(owner).replace(/-/g, "")},g=${permToSymbol(group).replace(/-/g, "")},o=${permToSymbol(others).replace(/-/g, "")} filename`;

  const handleOctalInput = (val: string) => {
    setOctalInput(val);
    if (/^[0-7]{3}$/.test(val)) {
      const [o, g, t] = val.split("").map(Number);
      setOwner({ read: !!(o & 4), write: !!(o & 2), execute: !!(o & 1) });
      setGroup({ read: !!(g & 4), write: !!(g & 2), execute: !!(g & 1) });
      setOthers({ read: !!(t & 4), write: !!(t & 2), execute: !!(t & 1) });
    }
  };

  const applyPreset = (p: typeof PRESETS[0]) => {
    setOwner(p.owner); setGroup(p.group); setOthers(p.others); setOctalInput("");
  };

  const roles: { name: string; perms: PermSet; setter: (p: PermSet) => void }[] = [
    { name: "OWNER (u)", perms: owner, setter: setOwner },
    { name: "GROUP (g)", perms: group, setter: setGroup },
    { name: "OTHERS (o)", perms: others, setter: setOthers },
  ];

  return (
    <>
      <Navbar />
      <ToolLayout id="chmod-calc">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Permissions</span>
              <Button variant="outline" size="sm" onClick={() => applyPreset(PRESETS[1])}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <div>
              <Label>ENTER OCTAL</Label>
              <input value={octalInput} onChange={e => handleOctalInput(e.target.value)} placeholder="e.g. 755" maxLength={3} className="w-full bg-muted border-2 border-border px-3 py-2 text-xl font-mono text-center mt-1 focus:outline-none focus:border-accent text-foreground tracking-[0.5em]" spellCheck={false} />
            </div>

            {roles.map(role => (
              <div key={role.name} className="border-2 border-border p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-accent">{role.name}</span>
                  <span className="text-xs font-mono text-muted-foreground">{permToOctal(role.perms)} — {permToSymbol(role.perms)}</span>
                </div>
                <div className="flex gap-1">
                  {(["read", "write", "execute"] as const).map(perm => (
                    <button key={perm} onClick={() => { role.setter({ ...role.perms, [perm]: !role.perms[perm] }); setOctalInput(""); }} className={`flex-1 border-2 py-2 text-[9px] font-bold uppercase tracking-widest transition-colors ${role.perms[perm] ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`} aria-pressed={role.perms[perm]}>{perm.charAt(0).toUpperCase()} — {perm}</button>
                  ))}
                </div>
              </div>
            ))}

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => applyPreset(p)} className="border-2 border-border px-1 py-1.5 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{p.name}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">RESULT</span>
            </div>
            <div className="border-b-2 border-border p-6 flex items-center justify-center gap-8">
              <div className="text-center">
                <span className="text-5xl font-mono font-bold text-accent block tracking-[0.3em]">{octal}</span>
                <span className="text-[9px] text-muted-foreground mt-1 block">OCTAL</span>
              </div>
              <div className="text-center">
                <span className="text-2xl font-mono font-bold text-foreground/80 block">{symbolic}</span>
                <span className="text-[9px] text-muted-foreground mt-1 block">SYMBOLIC</span>
              </div>
            </div>

            <div className="border-b-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-3">PERMISSION MATRIX</span>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-border">
                    <th className="py-2 text-left text-[9px] font-bold uppercase tracking-widest text-muted-foreground w-24" />
                    <th className="py-2 text-center text-[9px] font-bold uppercase tracking-widest text-muted-foreground">READ (4)</th>
                    <th className="py-2 text-center text-[9px] font-bold uppercase tracking-widest text-muted-foreground">WRITE (2)</th>
                    <th className="py-2 text-center text-[9px] font-bold uppercase tracking-widest text-muted-foreground">EXECUTE (1)</th>
                    <th className="py-2 text-center text-[9px] font-bold uppercase tracking-widest text-muted-foreground">OCTAL</th>
                  </tr>
                </thead>
                <tbody>
                  {roles.map(role => (
                    <tr key={role.name} className="border-b border-border/50">
                      <td className="py-2 text-[9px] font-bold uppercase tracking-widest text-accent">{role.name}</td>
                      <td className="py-2 text-center"><span className={`text-lg ${role.perms.read ? "text-green-400" : "text-red-400"}`}>{role.perms.read ? "✓" : "✗"}</span></td>
                      <td className="py-2 text-center"><span className={`text-lg ${role.perms.write ? "text-green-400" : "text-red-400"}`}>{role.perms.write ? "✓" : "✗"}</span></td>
                      <td className="py-2 text-center"><span className={`text-lg ${role.perms.execute ? "text-green-400" : "text-red-400"}`}>{role.perms.execute ? "✓" : "✗"}</span></td>
                      <td className="py-2 text-center font-mono font-bold text-accent">{permToOctal(role.perms)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 flex-1 space-y-2">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">COMMANDS</span>
              {[
                { label: "OCTAL", cmd: chmodCmd },
                { label: "SYMBOLIC", cmd: chmodSymbolicCmd },
              ].map(c => (
                <div key={c.label} className="flex items-center gap-2 border-2 border-border p-3">
                  <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground w-20 shrink-0">{c.label}</span>
                  <pre className="flex-1 text-xs font-mono text-foreground/80">{c.cmd}</pre>
                  <button onClick={() => { copyToClipboard(c.cmd); toast.success(`${c.label} command copied`); }} aria-label={`Copy ${c.label} command`} className="text-muted-foreground hover:text-accent shrink-0"><Copy className="w-3 h-3" /></button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
