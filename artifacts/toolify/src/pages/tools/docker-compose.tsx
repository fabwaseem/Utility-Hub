import { useState, useMemo, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard, downloadFile } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Download, Plus, Trash2 } from "lucide-react";

interface ServiceDef {
  id: number;
  name: string;
  image: string;
  ports: string;
  environment: string;
  volumes: string;
  command: string;
  dependsOn: string;
  restart: string;
  networks: string;
}

let nextId = 1;
const genId = () => nextId++;

const RESTARTS = ["no", "always", "on-failure", "unless-stopped"];
const VERSIONS = ["3.8", "3.9", "3"];

const SERVICE_TEMPLATES: { name: string; service: Omit<ServiceDef, "id"> }[] = [
  { name: "NODE.JS", service: { name: "app", image: "node:20-alpine", ports: "3000:3000", environment: "NODE_ENV=production", volumes: "./:/app", command: "npm start", dependsOn: "", restart: "unless-stopped", networks: "app-network" } },
  { name: "POSTGRES", service: { name: "db", image: "postgres:16-alpine", ports: "5432:5432", environment: "POSTGRES_USER=admin\nPOSTGRES_PASSWORD=secret\nPOSTGRES_DB=mydb", volumes: "pgdata:/var/lib/postgresql/data", command: "", dependsOn: "", restart: "unless-stopped", networks: "app-network" } },
  { name: "REDIS", service: { name: "redis", image: "redis:7-alpine", ports: "6379:6379", environment: "", volumes: "redisdata:/data", command: "redis-server --appendonly yes", dependsOn: "", restart: "unless-stopped", networks: "app-network" } },
  { name: "NGINX", service: { name: "nginx", image: "nginx:alpine", ports: "80:80\n443:443", environment: "", volumes: "./nginx.conf:/etc/nginx/nginx.conf:ro\n./html:/usr/share/nginx/html:ro", command: "", dependsOn: "app", restart: "unless-stopped", networks: "app-network" } },
  { name: "MYSQL", service: { name: "mysql", image: "mysql:8", ports: "3306:3306", environment: "MYSQL_ROOT_PASSWORD=root\nMYSQL_DATABASE=mydb\nMYSQL_USER=user\nMYSQL_PASSWORD=password", volumes: "mysqldata:/var/lib/mysql", command: "", dependsOn: "", restart: "unless-stopped", networks: "app-network" } },
  { name: "MONGODB", service: { name: "mongo", image: "mongo:7", ports: "27017:27017", environment: "MONGO_INITDB_ROOT_USERNAME=admin\nMONGO_INITDB_ROOT_PASSWORD=secret", volumes: "mongodata:/data/db", command: "", dependsOn: "", restart: "unless-stopped", networks: "app-network" } },
  { name: "PYTHON", service: { name: "api", image: "python:3.12-slim", ports: "8000:8000", environment: "PYTHONUNBUFFERED=1", volumes: "./:/app", command: "python -m uvicorn main:app --host 0.0.0.0", dependsOn: "db", restart: "unless-stopped", networks: "app-network" } },
  { name: "RABBITMQ", service: { name: "rabbitmq", image: "rabbitmq:3-management-alpine", ports: "5672:5672\n15672:15672", environment: "RABBITMQ_DEFAULT_USER=admin\nRABBITMQ_DEFAULT_PASS=secret", volumes: "rabbitmqdata:/var/lib/rabbitmq", command: "", dependsOn: "", restart: "unless-stopped", networks: "app-network" } },
  { name: "MINIO", service: { name: "minio", image: "minio/minio", ports: "9000:9000\n9001:9001", environment: "MINIO_ROOT_USER=admin\nMINIO_ROOT_PASSWORD=secret123", volumes: "miniodata:/data", command: "server /data --console-address :9001", dependsOn: "", restart: "unless-stopped", networks: "app-network" } },
  { name: "MAILHOG", service: { name: "mailhog", image: "mailhog/mailhog", ports: "1025:1025\n8025:8025", environment: "", volumes: "", command: "", dependsOn: "", restart: "unless-stopped", networks: "app-network" } },
  { name: "ADMINER", service: { name: "adminer", image: "adminer", ports: "8080:8080", environment: "", volumes: "", command: "", dependsOn: "db", restart: "unless-stopped", networks: "app-network" } },
  { name: "ELASTICSEARCH", service: { name: "elasticsearch", image: "elasticsearch:8.11.0", ports: "9200:9200", environment: "discovery.type=single-node\nES_JAVA_OPTS=-Xms512m -Xmx512m", volumes: "esdata:/usr/share/elasticsearch/data", command: "", dependsOn: "", restart: "unless-stopped", networks: "app-network" } },
];

const STACK_PRESETS = [
  { name: "MERN", services: ["NODE.JS", "MONGODB", "NGINX"] },
  { name: "PERN", services: ["NODE.JS", "POSTGRES", "NGINX"] },
  { name: "DJANGO", services: ["PYTHON", "POSTGRES", "REDIS", "NGINX"] },
  { name: "LAMP", services: ["NGINX", "MYSQL", "ADMINER"] },
  { name: "FULL STACK", services: ["NODE.JS", "POSTGRES", "REDIS", "NGINX", "MAILHOG"] },
  { name: "MICROSERVICES", services: ["NODE.JS", "POSTGRES", "REDIS", "RABBITMQ", "NGINX"] },
];

export default function DockerCompose() {
  const [services, setServices] = useState<ServiceDef[]>([
    { ...SERVICE_TEMPLATES[0].service, id: genId() },
    { ...SERVICE_TEMPLATES[1].service, id: genId() },
    { ...SERVICE_TEMPLATES[2].service, id: genId() },
  ]);
  const [version, setVersion] = useState("3.8");
  const [includeNetworks, setIncludeNetworks] = useState(true);
  const [includeVolumes, setIncludeVolumes] = useState(true);

  const output = useMemo(() => {
    const lines: string[] = [`version: "${version}"`, "", "services:"];
    const volumeNames = new Set<string>();
    const networkNames = new Set<string>();

    for (const svc of services) {
      lines.push(`  ${svc.name}:`);
      lines.push(`    image: ${svc.image}`);
      if (svc.command) lines.push(`    command: ${svc.command}`);
      if (svc.restart !== "no") lines.push(`    restart: ${svc.restart}`);

      if (svc.ports) {
        lines.push("    ports:");
        for (const p of svc.ports.split("\n").filter(Boolean)) lines.push(`      - "${p.trim()}"`);
      }

      if (svc.environment) {
        lines.push("    environment:");
        for (const e of svc.environment.split("\n").filter(Boolean)) {
          const [key, ...rest] = e.trim().split("=");
          lines.push(`      ${key}: "${rest.join("=")}"`);
        }
      }

      if (svc.volumes) {
        lines.push("    volumes:");
        for (const v of svc.volumes.split("\n").filter(Boolean)) {
          lines.push(`      - ${v.trim()}`);
          const volName = v.trim().split(":")[0];
          if (volName && !volName.startsWith(".") && !volName.startsWith("/")) volumeNames.add(volName);
        }
      }

      if (svc.dependsOn) {
        lines.push("    depends_on:");
        for (const d of svc.dependsOn.split(",").map((s) => s.trim()).filter(Boolean)) {
          lines.push(`      - ${d}`);
        }
      }

      if (svc.networks && includeNetworks) {
        lines.push("    networks:");
        for (const n of svc.networks.split(",").map((s) => s.trim()).filter(Boolean)) {
          lines.push(`      - ${n}`);
          networkNames.add(n);
        }
      }

      lines.push("");
    }

    if (includeVolumes && volumeNames.size > 0) {
      lines.push("volumes:");
      for (const v of volumeNames) lines.push(`  ${v}:`);
      lines.push("");
    }

    if (includeNetworks && networkNames.size > 0) {
      lines.push("networks:");
      for (const n of networkNames) lines.push(`  ${n}:\n    driver: bridge`);
    }

    return lines.join("\n").trim();
  }, [services, version, includeNetworks, includeVolumes]);

  const addTemplate = useCallback((tmpl: typeof SERVICE_TEMPLATES[0]) => {
    setServices([...services, { ...tmpl.service, id: genId() }]);
  }, [services]);

  const applyStack = useCallback((stack: typeof STACK_PRESETS[0]) => {
    const newServices = stack.services
      .map((name) => SERVICE_TEMPLATES.find((t) => t.name === name))
      .filter(Boolean)
      .map((t) => ({ ...t!.service, id: genId() }));
    setServices(newServices);
  }, []);

  const updateService = (id: number, updates: Partial<ServiceDef>) => {
    setServices(services.map((s) => s.id === id ? { ...s, ...updates } : s));
  };

  return (
    <>
      <Navbar />
      <ToolLayout id="docker-compose">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-3 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div className="flex gap-2">
              <div className="flex-1">
                <Label>VERSION</Label>
                <div className="flex gap-1 mt-1">
                  {VERSIONS.map((v) => (
                    <button key={v} onClick={() => setVersion(v)} aria-pressed={version === v} className={`flex-1 border-2 py-1 text-[8px] font-bold tracking-widest transition-colors ${version === v ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{v}</button>
                  ))}
                </div>
              </div>
              <div>
                <Label>OPTIONS</Label>
                <div className="flex gap-1 mt-1">
                  <button onClick={() => setIncludeNetworks(!includeNetworks)} aria-pressed={includeNetworks} className={`border-2 px-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${includeNetworks ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>NET</button>
                  <button onClick={() => setIncludeVolumes(!includeVolumes)} aria-pressed={includeVolumes} className={`border-2 px-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${includeVolumes ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>VOL</button>
                </div>
              </div>
            </div>

            <div>
              <Label>ADD SERVICE</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {SERVICE_TEMPLATES.map((t) => (
                  <button key={t.name} onClick={() => addTemplate(t)} className="border-2 border-border px-1 py-1 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{t.name}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>STACK PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-1">
                {STACK_PRESETS.map((s) => (
                  <button key={s.name} onClick={() => applyStack(s)} className="border-2 border-border px-1 py-1.5 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{s.name}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>SERVICES — {services.length}</Label>
              <div className="space-y-2 mt-1">
                {services.map((svc) => (
                  <div key={svc.id} className="border-2 border-border p-2 space-y-1">
                    <div className="flex items-center justify-between">
                      <input value={svc.name} onChange={(e) => updateService(svc.id, { name: e.target.value })} className="bg-transparent text-xs font-bold uppercase tracking-widest text-accent focus:outline-none border-b-2 border-transparent focus:border-accent" />
                      <button onClick={() => setServices(services.filter((s) => s.id !== svc.id))} aria-label={`Remove ${svc.name}`} className="text-muted-foreground hover:text-red-400"><Trash2 className="w-3 h-3" /></button>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {(["image", "ports", "command", "dependsOn"] as const).map((field) => (
                        <div key={field}>
                          <label className="text-[6px] font-bold uppercase tracking-widest text-muted-foreground">{field}</label>
                          <input value={svc[field]} onChange={(e) => updateService(svc.id, { [field]: e.target.value })} className="w-full bg-muted border-2 border-border px-1 py-0.5 text-[8px] font-mono focus:outline-none focus:border-accent text-foreground" />
                        </div>
                      ))}
                    </div>
                    <div>
                      <label className="text-[6px] font-bold uppercase tracking-widest text-muted-foreground">RESTART</label>
                      <div className="flex gap-0.5">
                        {RESTARTS.map((r) => (
                          <button key={r} onClick={() => updateService(svc.id, { restart: r })} aria-pressed={svc.restart === r} className={`flex-1 border px-0.5 py-0.5 text-[6px] font-bold uppercase tracking-widest transition-colors ${svc.restart === r ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground"}`}>{r.slice(0, 6)}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-1">
              <Button onClick={() => { downloadFile(output, "docker-compose.yml", "text/yaml"); toast.success("Downloaded"); }} className="flex-1 gap-1"><Download className="w-3.5 h-3.5" />DOWNLOAD</Button>
              <Button variant="outline" onClick={() => { copyToClipboard(output); toast.success("Copied"); }}><Copy className="w-3.5 h-3.5" /></Button>
              <Button variant="outline" onClick={() => setServices([])}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>DOCKER-COMPOSE.YML</Label>
              <span className="text-[9px] font-mono text-muted-foreground">{services.length} SERVICES • {output.split("\n").length} LINES • {new Blob([output]).size} B</span>
            </div>
            <div className="flex-1 border-2 border-border overflow-y-auto">
              <pre className="p-3 text-xs font-mono text-foreground whitespace-pre leading-relaxed">{output || "ADD SERVICES TO GENERATE"}</pre>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
