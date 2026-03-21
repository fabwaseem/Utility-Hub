import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

type IPMode = "ipv4" | "ipv6" | "subnet";

const PRESETS = [
  { name: "LOCALHOST", ip: "127.0.0.1", cidr: 8 },
  { name: "PRIVATE A", ip: "10.0.0.1", cidr: 8 },
  { name: "PRIVATE B", ip: "172.16.0.1", cidr: 12 },
  { name: "PRIVATE C", ip: "192.168.1.1", cidr: 24 },
  { name: "CLASS A", ip: "10.0.0.0", cidr: 8 },
  { name: "CLASS B", ip: "172.16.0.0", cidr: 16 },
  { name: "CLASS C", ip: "192.168.0.0", cidr: 24 },
  { name: "LINK LOCAL", ip: "169.254.0.1", cidr: 16 },
  { name: "MULTICAST", ip: "224.0.0.1", cidr: 4 },
  { name: "BROADCAST", ip: "255.255.255.255", cidr: 32 },
  { name: "/25 SUBNET", ip: "192.168.1.0", cidr: 25 },
  { name: "/28 SUBNET", ip: "10.0.0.0", cidr: 28 },
];

function parseIPv4(ip: string): number[] | null {
  const parts = ip.trim().split(".");
  if (parts.length !== 4) return null;
  const nums = parts.map(Number);
  if (nums.some((n) => isNaN(n) || n < 0 || n > 255)) return null;
  return nums;
}

function ipToNum(octets: number[]): number {
  return ((octets[0] << 24) | (octets[1] << 16) | (octets[2] << 8) | octets[3]) >>> 0;
}

function numToIp(n: number): string {
  return `${(n >>> 24) & 0xFF}.${(n >>> 16) & 0xFF}.${(n >>> 8) & 0xFF}.${n & 0xFF}`;
}

function numToBinary(n: number): string {
  return [
    ((n >>> 24) & 0xFF).toString(2).padStart(8, "0"),
    ((n >>> 16) & 0xFF).toString(2).padStart(8, "0"),
    ((n >>> 8) & 0xFF).toString(2).padStart(8, "0"),
    (n & 0xFF).toString(2).padStart(8, "0"),
  ].join(".");
}

function classifyIP(octets: number[]): string {
  const first = octets[0];
  if (first === 127) return "Loopback";
  if (first === 10) return "Private (Class A)";
  if (first === 172 && octets[1] >= 16 && octets[1] <= 31) return "Private (Class B)";
  if (first === 192 && octets[1] === 168) return "Private (Class C)";
  if (first >= 224 && first <= 239) return "Multicast (Class D)";
  if (first >= 240) return "Reserved (Class E)";
  if (first === 169 && octets[1] === 254) return "Link-Local (APIPA)";
  if (first < 128) return "Public (Class A)";
  if (first < 192) return "Public (Class B)";
  return "Public (Class C)";
}

function isIPv6(s: string): boolean {
  return /^[0-9a-fA-F:]+$/.test(s.trim()) && s.includes(":");
}

function expandIPv6(s: string): string | null {
  let addr = s.trim().toLowerCase();
  if (addr.includes("::")) {
    const parts = addr.split("::");
    if (parts.length > 2) return null;
    const left = parts[0] ? parts[0].split(":") : [];
    const right = parts[1] ? parts[1].split(":") : [];
    const fill = 8 - left.length - right.length;
    if (fill < 0) return null;
    const middle = Array(fill).fill("0000");
    const all = [...left, ...middle, ...right];
    return all.map((g) => g.padStart(4, "0")).join(":");
  }
  const groups = addr.split(":");
  if (groups.length !== 8) return null;
  return groups.map((g) => g.padStart(4, "0")).join(":");
}

export default function IPAddress() {
  const [mode, setMode] = useState<IPMode>("subnet");
  const [ip, setIp] = useState("192.168.1.1");
  const [cidr, setCidr] = useState(24);
  const [ipv6, setIpv6] = useState("2001:db8::1");

  const ipv4Result = useMemo(() => {
    const octets = parseIPv4(ip);
    if (!octets) return null;
    const num = ipToNum(octets);
    const mask = cidr === 0 ? 0 : (0xFFFFFFFF << (32 - cidr)) >>> 0;
    const network = (num & mask) >>> 0;
    const broadcast = (network | (~mask >>> 0)) >>> 0;
    const firstHost = network + 1;
    const lastHost = broadcast - 1;
    const totalHosts = Math.max(0, (broadcast - network - 1));
    const wildcard = (~mask) >>> 0;

    return {
      ip: ip.trim(),
      octets,
      binary: numToBinary(num),
      classification: classifyIP(octets),
      decimal: num,
      hex: `0x${num.toString(16).toUpperCase().padStart(8, "0")}`,
      cidr,
      subnetMask: numToIp(mask),
      subnetBinary: numToBinary(mask),
      wildcard: numToIp(wildcard),
      networkAddr: numToIp(network),
      broadcastAddr: numToIp(broadcast),
      firstUsable: cidr >= 31 ? "N/A" : numToIp(firstHost),
      lastUsable: cidr >= 31 ? "N/A" : numToIp(lastHost),
      totalHosts: cidr >= 31 ? (cidr === 32 ? 1 : 2) : totalHosts,
      cidrNotation: `${numToIp(network)}/${cidr}`,
    };
  }, [ip, cidr]);

  const ipv6Result = useMemo(() => {
    if (!isIPv6(ipv6)) return null;
    const expanded = expandIPv6(ipv6);
    if (!expanded) return null;
    const compressed = ipv6.trim();
    const groups = expanded.split(":");
    return {
      input: compressed,
      expanded,
      groups,
      type: compressed.startsWith("fe80") ? "Link-Local" : compressed.startsWith("fc") || compressed.startsWith("fd") ? "Unique Local" : compressed.startsWith("ff") ? "Multicast" : compressed === "::1" || expanded === "0000:0000:0000:0000:0000:0000:0000:0001" ? "Loopback" : "Global Unicast",
      binary: groups.map((g) => parseInt(g, 16).toString(2).padStart(16, "0")).join(":"),
    };
  }, [ipv6]);

  const copyAll = () => {
    if (mode === "ipv6") {
      if (ipv6Result) {
        copyToClipboard(`IPv6: ${ipv6Result.input}\nExpanded: ${ipv6Result.expanded}\nType: ${ipv6Result.type}`);
        toast.success("IPv6 info copied");
      }
    } else if (ipv4Result) {
      const lines = [
        `IP: ${ipv4Result.ip}`,
        `Binary: ${ipv4Result.binary}`,
        `Class: ${ipv4Result.classification}`,
        `CIDR: ${ipv4Result.cidrNotation}`,
        `Subnet Mask: ${ipv4Result.subnetMask}`,
        `Network: ${ipv4Result.networkAddr}`,
        `Broadcast: ${ipv4Result.broadcastAddr}`,
        `First Usable: ${ipv4Result.firstUsable}`,
        `Last Usable: ${ipv4Result.lastUsable}`,
        `Total Hosts: ${ipv4Result.totalHosts}`,
      ].join("\n");
      copyToClipboard(lines);
      toast.success("IP info copied");
    }
  };

  const Row = ({ label, value }: { label: string; value: string | number }) => (
    <div className="flex items-center justify-between py-1.5 border-b border-border">
      <span className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground">{label}</span>
      <button onClick={() => { copyToClipboard(String(value)); toast.success("Copied"); }} className="text-xs font-mono text-foreground hover:text-accent transition-colors text-right max-w-[60%] truncate">{value}</button>
    </div>
  );

  return (
    <>
      <Navbar />
      <ToolLayout id="ip-address">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div>
              <Label>MODE</Label>
              <div className="flex gap-1 mt-1">
                {(["subnet", "ipv4", "ipv6"] as IPMode[]).map((m) => (
                  <button key={m} onClick={() => setMode(m)} aria-pressed={mode === m} className={`flex-1 border-2 py-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${mode === m ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{m}</button>
                ))}
              </div>
            </div>

            {mode !== "ipv6" ? (
              <>
                <div>
                  <Label>IPv4 ADDRESS</Label>
                  <input value={ip} onChange={(e) => setIp(e.target.value)} className="w-full bg-muted border-2 border-border px-3 py-2 text-sm font-mono mt-1 focus:outline-none focus:border-accent text-foreground" placeholder="192.168.1.1" spellCheck={false} />
                </div>
                {mode === "subnet" && (
                  <div>
                    <Label>CIDR PREFIX — /{cidr}</Label>
                    <input type="range" min={0} max={32} value={cidr} onChange={(e) => setCidr(parseInt(e.target.value))} className="w-full mt-1 accent-[hsl(var(--accent))]" />
                    <div className="flex justify-between text-[8px] font-mono text-muted-foreground">
                      <span>/0</span><span>/8</span><span>/16</span><span>/24</span><span>/32</span>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div>
                <Label>IPv6 ADDRESS</Label>
                <input value={ipv6} onChange={(e) => setIpv6(e.target.value)} className="w-full bg-muted border-2 border-border px-3 py-2 text-sm font-mono mt-1 focus:outline-none focus:border-accent text-foreground" placeholder="2001:db8::1" spellCheck={false} />
              </div>
            )}

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {PRESETS.map((p) => (
                  <button key={p.name} onClick={() => { setIp(p.ip); setCidr(p.cidr); setMode("subnet"); }} className="border-2 border-border px-1 py-1 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-1">
              <Button onClick={copyAll} className="flex-1 gap-1"><Copy className="w-3.5 h-3.5" />COPY ALL</Button>
              <Button variant="outline" onClick={() => { setIp("192.168.1.1"); setCidr(24); setIpv6("2001:db8::1"); setMode("subnet"); }}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>IP ADDRESS INFO</Label>
              <span className="text-[9px] font-mono text-muted-foreground">{mode.toUpperCase()} MODE</span>
            </div>
            <div className="flex-1 border-2 border-border overflow-y-auto p-4">
              {mode !== "ipv6" && ipv4Result ? (
                <div className="space-y-0">
                  <Row label="IP ADDRESS" value={ipv4Result.ip} />
                  <Row label="BINARY" value={ipv4Result.binary} />
                  <Row label="DECIMAL" value={ipv4Result.decimal} />
                  <Row label="HEX" value={ipv4Result.hex} />
                  <Row label="CLASSIFICATION" value={ipv4Result.classification} />
                  <div className="py-2" />
                  <Row label="CIDR" value={ipv4Result.cidrNotation} />
                  <Row label="SUBNET MASK" value={ipv4Result.subnetMask} />
                  <Row label="MASK BINARY" value={ipv4Result.subnetBinary} />
                  <Row label="WILDCARD" value={ipv4Result.wildcard} />
                  <Row label="NETWORK" value={ipv4Result.networkAddr} />
                  <Row label="BROADCAST" value={ipv4Result.broadcastAddr} />
                  <Row label="FIRST USABLE" value={ipv4Result.firstUsable} />
                  <Row label="LAST USABLE" value={ipv4Result.lastUsable} />
                  <Row label="TOTAL HOSTS" value={ipv4Result.totalHosts.toLocaleString()} />
                </div>
              ) : mode !== "ipv6" && (
                <p className="text-center text-muted-foreground text-xs font-bold uppercase tracking-widest py-12">ENTER A VALID IPv4 ADDRESS</p>
              )}

              {mode === "ipv6" && ipv6Result ? (
                <div className="space-y-0">
                  <Row label="INPUT" value={ipv6Result.input} />
                  <Row label="EXPANDED" value={ipv6Result.expanded} />
                  <Row label="TYPE" value={ipv6Result.type} />
                  <Row label="GROUPS" value={ipv6Result.groups.length.toString()} />
                  <div className="py-2" />
                  <div className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground mb-1">BINARY</div>
                  <div className="bg-muted border-2 border-border p-2 text-[8px] font-mono text-foreground break-all leading-relaxed">{ipv6Result.binary}</div>
                  <div className="py-2" />
                  <div className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground mb-1">GROUPS BREAKDOWN</div>
                  <div className="grid grid-cols-4 gap-1">
                    {ipv6Result.groups.map((g, i) => (
                      <div key={i} className="border-2 border-border p-1.5 text-center">
                        <div className="text-[8px] text-muted-foreground">G{i + 1}</div>
                        <div className="text-xs font-mono text-accent">{g}</div>
                        <div className="text-[7px] text-muted-foreground">{parseInt(g, 16)}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : mode === "ipv6" && (
                <p className="text-center text-muted-foreground text-xs font-bold uppercase tracking-widest py-12">ENTER A VALID IPv6 ADDRESS</p>
              )}
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
