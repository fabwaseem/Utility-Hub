import { useState, useMemo, useCallback } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard, downloadFile } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw, Download } from "lucide-react";

interface NginxConfig {
  serverName: string;
  listenPort: number;
  enableSSL: boolean;
  sslCert: string;
  sslKey: string;
  rootPath: string;
  indexFiles: string;
  enableGzip: boolean;
  gzipTypes: string[];
  enableProxy: boolean;
  proxyPass: string;
  proxyHeaders: boolean;
  proxyWebsocket: boolean;
  enableRateLimit: boolean;
  rateLimitZone: string;
  rateLimitRate: string;
  enableCors: boolean;
  corsOrigin: string;
  cacheStatic: boolean;
  cacheExpiry: string;
  errorPages: boolean;
  accessLog: string;
  errorLog: string;
  workerConnections: number;
  clientMaxBody: string;
  enableSecurityHeaders: boolean;
  redirectHttp: boolean;
}

const DEFAULT: NginxConfig = {
  serverName: "example.com", listenPort: 80, enableSSL: false, sslCert: "/etc/ssl/certs/cert.pem",
  sslKey: "/etc/ssl/private/key.pem", rootPath: "/var/www/html", indexFiles: "index.html index.htm",
  enableGzip: true, gzipTypes: ["text/plain", "text/css", "application/json", "application/javascript", "text/xml", "image/svg+xml"],
  enableProxy: false, proxyPass: "http://localhost:3000", proxyHeaders: true, proxyWebsocket: false,
  enableRateLimit: false, rateLimitZone: "one", rateLimitRate: "10r/s",
  enableCors: false, corsOrigin: "*", cacheStatic: true, cacheExpiry: "30d",
  errorPages: true, accessLog: "/var/log/nginx/access.log", errorLog: "/var/log/nginx/error.log",
  workerConnections: 1024, clientMaxBody: "10m", enableSecurityHeaders: true, redirectHttp: false,
};

const PRESETS: { name: string; config: NginxConfig }[] = [
  { name: "STATIC SITE", config: { ...DEFAULT } },
  { name: "REVERSE PROXY", config: { ...DEFAULT, enableProxy: true, proxyPass: "http://localhost:3000", proxyHeaders: true, rootPath: "" } },
  { name: "SSL + PROXY", config: { ...DEFAULT, enableSSL: true, enableProxy: true, proxyPass: "http://localhost:3000", proxyHeaders: true, redirectHttp: true, listenPort: 443 } },
  { name: "SPA (REACT)", config: { ...DEFAULT, rootPath: "/var/www/app/dist", indexFiles: "index.html" } },
  { name: "WEBSOCKET", config: { ...DEFAULT, enableProxy: true, proxyPass: "http://localhost:8080", proxyWebsocket: true, proxyHeaders: true } },
  { name: "API GATEWAY", config: { ...DEFAULT, enableProxy: true, proxyPass: "http://localhost:5000", enableRateLimit: true, enableCors: true, enableSecurityHeaders: true, enableGzip: true } },
  { name: "HIGH PERF", config: { ...DEFAULT, workerConnections: 4096, cacheStatic: true, cacheExpiry: "365d", enableGzip: true, clientMaxBody: "50m" } },
  { name: "MINIMAL", config: { ...DEFAULT, enableGzip: false, cacheStatic: false, errorPages: false, enableSecurityHeaders: false } },
];

const GZIP_TYPES = ["text/plain", "text/css", "text/xml", "application/json", "application/javascript", "application/xml", "image/svg+xml", "font/woff2"];

export default function NginxConfig() {
  const [config, setConfig] = useState<NginxConfig>({ ...DEFAULT });

  const output = useMemo(() => {
    const lines: string[] = [];

    lines.push(`worker_processes auto;`);
    lines.push(`events {`);
    lines.push(`    worker_connections ${config.workerConnections};`);
    lines.push(`}`);
    lines.push(``);
    lines.push(`http {`);
    lines.push(`    include       /etc/nginx/mime.types;`);
    lines.push(`    default_type  application/octet-stream;`);
    lines.push(`    sendfile      on;`);
    lines.push(`    keepalive_timeout 65;`);
    lines.push(`    client_max_body_size ${config.clientMaxBody};`);
    lines.push(``);

    if (config.enableGzip) {
      lines.push(`    gzip on;`);
      lines.push(`    gzip_vary on;`);
      lines.push(`    gzip_min_length 1024;`);
      lines.push(`    gzip_proxied any;`);
      lines.push(`    gzip_comp_level 6;`);
      lines.push(`    gzip_types ${config.gzipTypes.join(" ")};`);
      lines.push(``);
    }

    if (config.enableRateLimit) {
      lines.push(`    limit_req_zone $binary_remote_addr zone=${config.rateLimitZone}:10m rate=${config.rateLimitRate};`);
      lines.push(``);
    }

    if (config.redirectHttp && config.enableSSL) {
      lines.push(`    server {`);
      lines.push(`        listen 80;`);
      lines.push(`        server_name ${config.serverName};`);
      lines.push(`        return 301 https://$server_name$request_uri;`);
      lines.push(`    }`);
      lines.push(``);
    }

    lines.push(`    server {`);
    lines.push(`        listen ${config.listenPort}${config.enableSSL ? " ssl http2" : ""};`);
    lines.push(`        server_name ${config.serverName};`);
    lines.push(``);

    if (config.enableSSL) {
      lines.push(`        ssl_certificate     ${config.sslCert};`);
      lines.push(`        ssl_certificate_key ${config.sslKey};`);
      lines.push(`        ssl_protocols       TLSv1.2 TLSv1.3;`);
      lines.push(`        ssl_ciphers         HIGH:!aNULL:!MD5;`);
      lines.push(`        ssl_prefer_server_ciphers on;`);
      lines.push(``);
    }

    if (config.enableSecurityHeaders) {
      lines.push(`        add_header X-Frame-Options "SAMEORIGIN" always;`);
      lines.push(`        add_header X-Content-Type-Options "nosniff" always;`);
      lines.push(`        add_header X-XSS-Protection "1; mode=block" always;`);
      lines.push(`        add_header Referrer-Policy "strict-origin-when-cross-origin" always;`);
      lines.push(``);
    }

    if (config.enableCors) {
      lines.push(`        add_header Access-Control-Allow-Origin "${config.corsOrigin}" always;`);
      lines.push(`        add_header Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS" always;`);
      lines.push(`        add_header Access-Control-Allow-Headers "Authorization, Content-Type" always;`);
      lines.push(``);
    }

    lines.push(`        access_log ${config.accessLog};`);
    lines.push(`        error_log  ${config.errorLog};`);
    lines.push(``);

    if (config.enableProxy) {
      lines.push(`        location / {`);
      lines.push(`            proxy_pass ${config.proxyPass};`);
      if (config.proxyHeaders) {
        lines.push(`            proxy_set_header Host $host;`);
        lines.push(`            proxy_set_header X-Real-IP $remote_addr;`);
        lines.push(`            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;`);
        lines.push(`            proxy_set_header X-Forwarded-Proto $scheme;`);
      }
      if (config.proxyWebsocket) {
        lines.push(`            proxy_http_version 1.1;`);
        lines.push(`            proxy_set_header Upgrade $http_upgrade;`);
        lines.push(`            proxy_set_header Connection "upgrade";`);
      }
      if (config.enableRateLimit) {
        lines.push(`            limit_req zone=${config.rateLimitZone} burst=20 nodelay;`);
      }
      lines.push(`        }`);
    } else {
      if (config.rootPath) lines.push(`        root ${config.rootPath};`);
      lines.push(`        index ${config.indexFiles};`);
      lines.push(``);
      lines.push(`        location / {`);
      lines.push(`            try_files $uri $uri/ /index.html;`);
      lines.push(`        }`);
    }

    if (config.cacheStatic) {
      lines.push(``);
      lines.push(`        location ~* \\.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {`);
      lines.push(`            expires ${config.cacheExpiry};`);
      lines.push(`            add_header Cache-Control "public, immutable";`);
      lines.push(`        }`);
    }

    if (config.errorPages) {
      lines.push(``);
      lines.push(`        error_page 404 /404.html;`);
      lines.push(`        error_page 500 502 503 504 /50x.html;`);
    }

    lines.push(`    }`);
    lines.push(`}`);

    return lines.join("\n");
  }, [config]);

  const Toggle = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) => (
    <button onClick={() => onChange(!checked)} aria-pressed={checked} className={`border-2 px-2 py-1 text-[7px] font-bold uppercase tracking-widest transition-colors ${checked ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{label}</button>
  );

  const applyPreset = useCallback((p: typeof PRESETS[0]) => {
    setConfig(JSON.parse(JSON.stringify(p.config)));
  }, []);

  return (
    <>
      <Navbar />
      <ToolLayout id="nginx-config">
        <div className="grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-px bg-border min-h-[calc(100vh-57px)]">
          <div className="bg-background p-4 space-y-3 overflow-y-auto max-h-[calc(100vh-57px)]">
            <div className="flex gap-2">
              <div className="flex-1">
                <Label>SERVER NAME</Label>
                <input value={config.serverName} onChange={(e) => setConfig({ ...config, serverName: e.target.value })} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" />
              </div>
              <div className="w-20">
                <Label>PORT</Label>
                <input type="number" value={config.listenPort} onChange={(e) => setConfig({ ...config, listenPort: parseInt(e.target.value) || 80 })} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" />
              </div>
            </div>

            <div>
              <Label>FEATURES</Label>
              <div className="flex flex-wrap gap-1 mt-1">
                <Toggle label="SSL" checked={config.enableSSL} onChange={(v) => setConfig({ ...config, enableSSL: v, listenPort: v ? 443 : 80 })} />
                <Toggle label="GZIP" checked={config.enableGzip} onChange={(v) => setConfig({ ...config, enableGzip: v })} />
                <Toggle label="REVERSE PROXY" checked={config.enableProxy} onChange={(v) => setConfig({ ...config, enableProxy: v })} />
                <Toggle label="RATE LIMIT" checked={config.enableRateLimit} onChange={(v) => setConfig({ ...config, enableRateLimit: v })} />
                <Toggle label="CORS" checked={config.enableCors} onChange={(v) => setConfig({ ...config, enableCors: v })} />
                <Toggle label="CACHE STATIC" checked={config.cacheStatic} onChange={(v) => setConfig({ ...config, cacheStatic: v })} />
                <Toggle label="SECURITY HEADERS" checked={config.enableSecurityHeaders} onChange={(v) => setConfig({ ...config, enableSecurityHeaders: v })} />
                <Toggle label="ERROR PAGES" checked={config.errorPages} onChange={(v) => setConfig({ ...config, errorPages: v })} />
                <Toggle label="HTTP → HTTPS" checked={config.redirectHttp} onChange={(v) => setConfig({ ...config, redirectHttp: v })} />
              </div>
            </div>

            {config.enableProxy && (
              <div>
                <Label>PROXY PASS</Label>
                <input value={config.proxyPass} onChange={(e) => setConfig({ ...config, proxyPass: e.target.value })} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" />
                <div className="flex gap-1 mt-1">
                  <Toggle label="HEADERS" checked={config.proxyHeaders} onChange={(v) => setConfig({ ...config, proxyHeaders: v })} />
                  <Toggle label="WEBSOCKET" checked={config.proxyWebsocket} onChange={(v) => setConfig({ ...config, proxyWebsocket: v })} />
                </div>
              </div>
            )}

            {!config.enableProxy && (
              <div className="flex gap-2">
                <div className="flex-1">
                  <Label>ROOT PATH</Label>
                  <input value={config.rootPath} onChange={(e) => setConfig({ ...config, rootPath: e.target.value })} className="w-full bg-muted border-2 border-border px-2 py-1 text-xs font-mono mt-1 focus:outline-none focus:border-accent text-foreground" />
                </div>
              </div>
            )}

            {config.enableGzip && (
              <div>
                <Label>GZIP TYPES</Label>
                <div className="flex flex-wrap gap-1 mt-1">
                  {GZIP_TYPES.map((t) => {
                    const active = config.gzipTypes.includes(t);
                    return <button key={t} onClick={() => setConfig({ ...config, gzipTypes: active ? config.gzipTypes.filter((x) => x !== t) : [...config.gzipTypes, t] })} aria-pressed={active} className={`border-2 px-1 py-0.5 text-[6px] font-bold tracking-widest transition-colors ${active ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{t.replace("application/", "").replace("text/", "").replace("image/", "").replace("font/", "")}</button>;
                  })}
                </div>
              </div>
            )}

            <div>
              <Label>WORKER CONNECTIONS — {config.workerConnections}</Label>
              <div className="flex gap-1 mt-1">
                {[256, 512, 1024, 2048, 4096].map((n) => (
                  <button key={n} onClick={() => setConfig({ ...config, workerConnections: n })} aria-pressed={config.workerConnections === n} className={`flex-1 border-2 py-1 text-[7px] font-bold tracking-widest transition-colors ${config.workerConnections === n ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{n}</button>
                ))}
              </div>
            </div>

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-4 gap-1 mt-1">
                {PRESETS.map((p) => (
                  <button key={p.name} onClick={() => applyPreset(p)} className="border-2 border-border px-1 py-1 text-[6px] font-bold uppercase tracking-widest text-muted-foreground hover:border-accent hover:text-foreground transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-1">
              <Button onClick={() => { downloadFile(output, "nginx.conf", "text/plain"); toast.success("Downloaded"); }} className="flex-1 gap-1"><Download className="w-3.5 h-3.5" />DOWNLOAD</Button>
              <Button variant="outline" onClick={() => { copyToClipboard(output); toast.success("Copied"); }}><Copy className="w-3.5 h-3.5" /></Button>
              <Button variant="outline" onClick={() => setConfig({ ...DEFAULT })}><RotateCcw className="w-3.5 h-3.5" /></Button>
            </div>
          </div>

          <div className="bg-background p-4 flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <Label>NGINX.CONF</Label>
              <span className="text-[9px] font-mono text-muted-foreground">{output.split("\n").length} LINES • {new Blob([output]).size} B</span>
            </div>
            <div className="flex-1 border-2 border-border overflow-y-auto">
              <pre className="p-3 text-xs font-mono text-foreground whitespace-pre leading-relaxed">{output}</pre>
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
