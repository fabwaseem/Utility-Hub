import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

type Perm = { read: boolean; write: boolean; execute: boolean };
type Special = { setuid: boolean; setgid: boolean; sticky: boolean };

const PRESETS = [
  { name: "FILES DEFAULT", octal: "644", desc: "Owner rw, Group r, Others r" },
  { name: "DIRS DEFAULT", octal: "755", desc: "Owner rwx, Group rx, Others rx" },
  { name: "FULL ACCESS", octal: "777", desc: "Everyone rwx" },
  { name: "OWNER ONLY", octal: "700", desc: "Owner rwx, no access for others" },
  { name: "READ ONLY", octal: "444", desc: "Everyone read only" },
  { name: "SCRIPTS", octal: "755", desc: "Executable by all, writable by owner" },
  { name: "PRIVATE KEY", octal: "600", desc: "Owner rw only" },
  { name: "SETUID", octal: "4755", desc: "SetUID + standard dir permissions" },
  { name: "STICKY", octal: "1777", desc: "Sticky bit (/tmp style)" },
  { name: "WEB FILES", octal: "644", desc: "Web server readable files" },
  { name: "CGI SCRIPT", octal: "755", desc: "Executable CGI script" },
  { name: "NO ACCESS", octal: "000", desc: "No permissions" },
];

function permToOctal(p: Perm): number {
  return (p.read ? 4 : 0) + (p.write ? 2 : 0) + (p.execute ? 1 : 0);
}

function octalToPerm(n: number): Perm {
  return { read: !!(n & 4), write: !!(n & 2), execute: !!(n & 1) };
}

function permToSymbolic(p: Perm): string {
  return (p.read ? "r" : "-") + (p.write ? "w" : "-") + (p.execute ? "x" : "-");
}

function fullSymbolic(owner: Perm, group: Perm, others: Perm, special: Special, isDir: boolean): string {
  const prefix = isDir ? "d" : "-";
  let oStr = permToSymbolic(owner);
  let gStr = permToSymbolic(group);
  let tStr = permToSymbolic(others);

  if (special.setuid) oStr = oStr.slice(0, 2) + (owner.execute ? "s" : "S");
  if (special.setgid) gStr = gStr.slice(0, 2) + (group.execute ? "s" : "S");
  if (special.sticky) tStr = tStr.slice(0, 2) + (others.execute ? "t" : "T");

  return prefix + oStr + gStr + tStr;
}

export default function Chmod() {
  const [owner, setOwner] = useState<Perm>({ read: true, write: true, execute: false });
  const [group, setGroup] = useState<Perm>({ read: true, write: false, execute: false });
  const [others, setOthers] = useState<Perm>({ read: true, write: false, execute: false });
  const [special, setSpecial] = useState<Special>({ setuid: false, setgid: false, sticky: false });
  const [isDir, setIsDir] = useState(false);
  const [octalInput, setOctalInput] = useState("");

  const octal = useMemo(() => {
    const sp = (special.setuid ? 4 : 0) + (special.setgid ? 2 : 0) + (special.sticky ? 1 : 0);
    const base = `${permToOctal(owner)}${permToOctal(group)}${permToOctal(others)}`;
    return sp > 0 ? `${sp}${base}` : base;
  }, [owner, group, others, special]);

  const symbolic = useMemo(() => fullSymbolic(owner, group, others, special, isDir), [owner, group, others, special, isDir]);

  const chmodCmd = `chmod ${octal} <filename>`;
  const chmodSymbolic = `chmod ${symbolic.slice(1)} <filename>`;

  const applyOctal = (val: string) => {
    const digits = val.replace(/[^0-7]/g, "");
    setOctalInput(digits);
    if (digits.length >= 3) {
      let o: number, g: number, t: number, sp = 0;
      if (digits.length === 4) {
        sp = parseInt(digits[0]);
        o = parseInt(digits[1]);
        g = parseInt(digits[2]);
        t = parseInt(digits[3]);
      } else {
        o = parseInt(digits[0]);
        g = parseInt(digits[1]);
        t = parseInt(digits[2]);
      }
      setOwner(octalToPerm(o));
      setGroup(octalToPerm(g));
      setOthers(octalToPerm(t));
      setSpecial({ setuid: !!(sp & 4), setgid: !!(sp & 2), sticky: !!(sp & 1) });
    }
  };

  const applyPreset = (p: typeof PRESETS[0]) => {
    applyOctal(p.octal);
    setOctalInput(p.octal);
  };

  const reset = () => {
    setOwner({ read: true, write: true, execute: false });
    setGroup({ read: true, write: false, execute: false });
    setOthers({ read: true, write: false, execute: false });
    setSpecial({ setuid: false, setgid: false, sticky: false });
    setOctalInput("");
  };

  const PermRow = ({ label, perm, setPerm }: { label: string; perm: Perm; setPerm: (p: Perm) => void }) => (
    <div className="border-2 border-border p-3">
      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground block mb-2">{label}</span>
      <div className="grid grid-cols-3 gap-1">
        {(["read", "write", "execute"] as const).map(p => (
          <button key={p} onClick={() => setPerm({ ...perm, [p]: !perm[p] })} className={`border-2 px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${perm[p] ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{p[0].toUpperCase()}</button>
        ))}
      </div>
      <div className="mt-2 text-center">
        <span className="font-mono text-lg font-bold text-accent">{permToOctal(perm)}</span>
        <span className="text-xs text-muted-foreground ml-2 font-mono">{permToSymbolic(perm)}</span>
      </div>
    </div>
  );

  return (
    <>
      <Navbar />
      <ToolLayout id="chmod">
        <div className="grid grid-cols-1 lg:grid-cols-[380px_1fr] gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Controls</span>
              <Button variant="outline" size="sm" onClick={reset}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <div>
              <Label>OCTAL INPUT</Label>
              <Input value={octalInput} onChange={e => applyOctal(e.target.value)} className="mt-1 font-mono text-lg" placeholder="755" maxLength={4} spellCheck={false} />
            </div>

            <button onClick={() => setIsDir(!isDir)} className={`w-full border-2 px-3 py-2 text-xs font-bold uppercase tracking-widest transition-colors ${isDir ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{isDir ? "DIRECTORY" : "FILE"}</button>

            <PermRow label="OWNER" perm={owner} setPerm={setOwner} />
            <PermRow label="GROUP" perm={group} setPerm={setGroup} />
            <PermRow label="OTHERS" perm={others} setPerm={setOthers} />

            <div className="border-2 border-border p-3">
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground block mb-2">SPECIAL</span>
              <div className="grid grid-cols-3 gap-1">
                {(["setuid", "setgid", "sticky"] as const).map(s => (
                  <button key={s} onClick={() => setSpecial({ ...special, [s]: !special[s] })} className={`border-2 px-2 py-2 text-[10px] font-bold uppercase tracking-widest transition-colors ${special[s] ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{s}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => applyPreset(p)} className="border-2 border-border px-2 py-1.5 text-[9px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors text-left">{p.name}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-6 text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">OCTAL</span>
              <div className="text-6xl md:text-7xl font-bold font-mono text-accent tracking-wider">{octal}</div>
            </div>
            <div className="border-b-2 border-border p-6 text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">SYMBOLIC</span>
              <div className="text-4xl md:text-5xl font-bold font-mono text-foreground tracking-wider">{symbolic}</div>
            </div>

            <div className="border-b-2 border-border p-6 space-y-3">
              <div className="relative">
                <pre className="bg-muted border-2 border-border p-3 text-sm font-mono">{chmodCmd}</pre>
                <Button variant="ghost" size="icon" aria-label="Copy chmod command" className="absolute top-1 right-1" onClick={() => { copyToClipboard(chmodCmd); toast.success("Command copied"); }}><Copy className="w-3 h-3" /></Button>
              </div>
              <div className="relative">
                <pre className="bg-muted border-2 border-border p-3 text-sm font-mono">{chmodSymbolic}</pre>
                <Button variant="ghost" size="icon" aria-label="Copy symbolic command" className="absolute top-1 right-1" onClick={() => { copyToClipboard(chmodSymbolic); toast.success("Symbolic command copied"); }}><Copy className="w-3 h-3" /></Button>
              </div>
            </div>

            <div className="flex-1 p-6">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-3">PERMISSION MATRIX</span>
              <div className="overflow-x-auto">
                <table className="w-full text-sm font-mono">
                  <thead>
                    <tr className="border-b-2 border-border">
                      <th className="text-left py-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground"></th>
                      <th className="text-center py-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">READ</th>
                      <th className="text-center py-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">WRITE</th>
                      <th className="text-center py-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">EXECUTE</th>
                      <th className="text-center py-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">OCTAL</th>
                    </tr>
                  </thead>
                  <tbody>
                    {([["OWNER", owner], ["GROUP", group], ["OTHERS", others]] as const).map(([label, perm]) => (
                      <tr key={label} className="border-b border-border">
                        <td className="py-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{label}</td>
                        <td className="text-center py-2"><span className={perm.read ? "text-accent" : "text-muted-foreground/30"}>r</span></td>
                        <td className="text-center py-2"><span className={perm.write ? "text-accent" : "text-muted-foreground/30"}>w</span></td>
                        <td className="text-center py-2"><span className={perm.execute ? "text-accent" : "text-muted-foreground/30"}>x</span></td>
                        <td className="text-center py-2 text-accent font-bold">{permToOctal(perm as Perm)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
