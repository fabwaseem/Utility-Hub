import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { copyToClipboard, downloadFile } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, Download, RotateCcw, Plus, Trash2 } from "lucide-react";

let _bid = 0;
function nextId(): string { return `b-${++_bid}`; }

interface Badge { id: string; label: string; message: string; color: string; }
interface Feature { id: string; text: string; }
interface TechItem { id: string; name: string; }

const LICENSE_OPTIONS = ["MIT", "Apache-2.0", "GPL-3.0", "BSD-3-Clause", "ISC", "UNLICENSED"];
const BADGE_COLORS = ["brightgreen", "green", "yellowgreen", "yellow", "orange", "red", "blue", "informational", "success"];

const PRESETS = [
  { name: "NODE.JS", project: "my-node-app", desc: "A Node.js application", tech: ["Node.js", "Express", "TypeScript"], license: "MIT" },
  { name: "REACT", project: "my-react-app", desc: "A React web application", tech: ["React", "Vite", "TypeScript", "Tailwind CSS"], license: "MIT" },
  { name: "PYTHON", project: "my-python-app", desc: "A Python application", tech: ["Python", "FastAPI", "PostgreSQL"], license: "Apache-2.0" },
  { name: "API", project: "my-api", desc: "A REST API service", tech: ["Node.js", "Express", "PostgreSQL", "Redis"], license: "MIT" },
  { name: "CLI", project: "my-cli-tool", desc: "A command-line tool", tech: ["Go", "Cobra", "SQLite"], license: "BSD-3-Clause" },
  { name: "MOBILE", project: "my-mobile-app", desc: "A cross-platform mobile app", tech: ["React Native", "Expo", "TypeScript"], license: "MIT" },
];

export default function ReadmeGenTool() {
  const [projectName, setProjectName] = useState("my-awesome-project");
  const [description, setDescription] = useState("A modern web application built with React and TypeScript");
  const [features, setFeatures] = useState<Feature[]>([
    { id: nextId(), text: "Fast and responsive UI" },
    { id: nextId(), text: "Type-safe codebase" },
    { id: nextId(), text: "Comprehensive API integration" },
  ]);
  const [techStack, setTechStack] = useState<TechItem[]>([
    { id: nextId(), name: "React" },
    { id: nextId(), name: "TypeScript" },
    { id: nextId(), name: "Vite" },
    { id: nextId(), name: "Tailwind CSS" },
  ]);
  const [license, setLicense] = useState("MIT");
  const [author, setAuthor] = useState("Your Name");
  const [repoUrl, setRepoUrl] = useState("https://github.com/username/repo");
  const [badges, setBadges] = useState<Badge[]>([
    { id: nextId(), label: "license", message: "MIT", color: "blue" },
    { id: nextId(), label: "version", message: "1.0.0", color: "green" },
  ]);
  const [includeInstall, setIncludeInstall] = useState(true);
  const [includeToc, setIncludeToc] = useState(true);
  const [includeContributing, setIncludeContributing] = useState(true);
  const [installCmd, setInstallCmd] = useState("npm install");
  const [runCmd, setRunCmd] = useState("npm run dev");

  const addFeature = () => setFeatures(f => [...f, { id: nextId(), text: "" }]);
  const updateFeature = (id: string, text: string) => setFeatures(f => f.map(x => x.id === id ? { ...x, text } : x));
  const removeFeature = (id: string) => setFeatures(f => f.filter(x => x.id !== id));

  const addTech = () => setTechStack(t => [...t, { id: nextId(), name: "" }]);
  const updateTech = (id: string, name: string) => setTechStack(t => t.map(x => x.id === id ? { ...x, name } : x));
  const removeTech = (id: string) => setTechStack(t => t.filter(x => x.id !== id));

  const addBadge = () => setBadges(b => [...b, { id: nextId(), label: "", message: "", color: "blue" }]);
  const updateBadge = (id: string, patch: Partial<Badge>) => setBadges(b => b.map(x => x.id === id ? { ...x, ...patch } : x));
  const removeBadge = (id: string) => setBadges(b => b.filter(x => x.id !== id));

  const applyPreset = (p: typeof PRESETS[0]) => {
    setProjectName(p.project);
    setDescription(p.desc);
    setLicense(p.license);
    setTechStack(p.tech.map(name => ({ id: nextId(), name })));
  };

  const markdown = useMemo(() => {
    const lines: string[] = [];
    lines.push(`# ${projectName}`);
    lines.push("");
    if (badges.length > 0) {
      lines.push(badges.filter(b => b.label && b.message).map(b => `![${b.label}](https://img.shields.io/badge/${encodeURIComponent(b.label)}-${encodeURIComponent(b.message)}-${b.color})`).join(" "));
      lines.push("");
    }
    lines.push(description);
    lines.push("");

    if (includeToc) {
      lines.push("## Table of Contents");
      lines.push("");
      lines.push("- [Features](#features)");
      lines.push("- [Tech Stack](#tech-stack)");
      if (includeInstall) lines.push("- [Getting Started](#getting-started)");
      if (includeContributing) lines.push("- [Contributing](#contributing)");
      lines.push("- [License](#license)");
      lines.push("");
    }

    if (features.length > 0) {
      lines.push("## Features");
      lines.push("");
      features.filter(f => f.text).forEach(f => lines.push(`- ${f.text}`));
      lines.push("");
    }

    if (techStack.length > 0) {
      lines.push("## Tech Stack");
      lines.push("");
      techStack.filter(t => t.name).forEach(t => lines.push(`- **${t.name}**`));
      lines.push("");
    }

    if (includeInstall) {
      lines.push("## Getting Started");
      lines.push("");
      lines.push("### Prerequisites");
      lines.push("");
      lines.push("- Node.js >= 18");
      lines.push("- npm or yarn");
      lines.push("");
      lines.push("### Installation");
      lines.push("");
      lines.push("```bash");
      lines.push(`git clone ${repoUrl}`);
      lines.push(`cd ${projectName}`);
      lines.push(installCmd);
      lines.push("```");
      lines.push("");
      lines.push("### Running");
      lines.push("");
      lines.push("```bash");
      lines.push(runCmd);
      lines.push("```");
      lines.push("");
    }

    if (includeContributing) {
      lines.push("## Contributing");
      lines.push("");
      lines.push("Contributions are welcome! Please feel free to submit a Pull Request.");
      lines.push("");
      lines.push("1. Fork the project");
      lines.push("2. Create your feature branch (`git checkout -b feature/amazing-feature`)");
      lines.push("3. Commit your changes (`git commit -m 'Add amazing feature'`)");
      lines.push("4. Push to the branch (`git push origin feature/amazing-feature`)");
      lines.push("5. Open a Pull Request");
      lines.push("");
    }

    lines.push("## License");
    lines.push("");
    lines.push(`This project is licensed under the ${license} License - see the [LICENSE](LICENSE) file for details.`);
    lines.push("");
    lines.push("---");
    lines.push("");
    lines.push(`Made with ❤️ by ${author}`);

    return lines.join("\n");
  }, [projectName, description, features, techStack, license, author, repoUrl, badges, includeInstall, includeToc, includeContributing, installCmd, runCmd]);

  return (
    <>
      <Navbar />
      <ToolLayout id="readme-gen">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-border">
          <div className="bg-background border-2 border-border p-6 space-y-3 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Editor</span>
              <Button variant="outline" size="sm" onClick={() => { setProjectName("my-awesome-project"); setDescription("A modern web application"); }}><RotateCcw className="w-3 h-3 mr-1" /> RESET</Button>
            </div>

            <div>
              <Label>PROJECT NAME</Label>
              <Input value={projectName} onChange={e => setProjectName(e.target.value)} className="mt-1 font-mono text-xs" spellCheck={false} />
            </div>
            <div>
              <Label>DESCRIPTION</Label>
              <textarea value={description} onChange={e => setDescription(e.target.value)} className="w-full bg-muted border-2 border-border px-3 py-2 text-sm mt-1 focus:outline-none focus:border-accent text-foreground resize-none min-h-[60px]" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label>AUTHOR</Label>
                <Input value={author} onChange={e => setAuthor(e.target.value)} className="mt-1 text-xs" />
              </div>
              <div>
                <Label>LICENSE</Label>
                <div className="flex flex-wrap gap-1 mt-1">
                  {LICENSE_OPTIONS.map(l => (
                    <button key={l} onClick={() => setLicense(l)} aria-pressed={license === l} className={`border-2 px-1.5 py-0.5 text-[7px] font-bold uppercase tracking-widest transition-colors ${license === l ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`}>{l}</button>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <Label>REPO URL</Label>
              <Input value={repoUrl} onChange={e => setRepoUrl(e.target.value)} className="mt-1 font-mono text-xs" spellCheck={false} />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Label>FEATURES — {features.length}</Label>
                <button onClick={addFeature} className="text-[9px] font-bold text-accent hover:underline">+ ADD</button>
              </div>
              <div className="space-y-1 mt-1">
                {features.map(f => (
                  <div key={f.id} className="flex gap-1 items-center">
                    <input value={f.text} onChange={e => updateFeature(f.id, e.target.value)} className="bg-muted border-2 border-border px-2 py-1 text-xs flex-1 focus:outline-none focus:border-accent text-foreground" placeholder="Feature..." />
                    <button onClick={() => removeFeature(f.id)} aria-label={`Remove feature`} className="text-muted-foreground hover:text-red-400"><Trash2 className="w-3 h-3" /></button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Label>TECH STACK — {techStack.length}</Label>
                <button onClick={addTech} className="text-[9px] font-bold text-accent hover:underline">+ ADD</button>
              </div>
              <div className="flex flex-wrap gap-1 mt-1">
                {techStack.map(t => (
                  <div key={t.id} className="flex items-center gap-0.5 border-2 border-border">
                    <input value={t.name} onChange={e => updateTech(t.id, e.target.value)} className="bg-muted px-2 py-1 text-[9px] font-mono w-20 focus:outline-none focus:bg-accent/10 text-foreground" placeholder="Tech" />
                    <button onClick={() => removeTech(t.id)} aria-label={`Remove tech`} className="px-1 text-muted-foreground hover:text-red-400"><Trash2 className="w-2.5 h-2.5" /></button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Label>BADGES — {badges.length}</Label>
                <button onClick={addBadge} className="text-[9px] font-bold text-accent hover:underline">+ ADD</button>
              </div>
              <div className="space-y-1 mt-1">
                {badges.map(b => (
                  <div key={b.id} className="flex gap-1 items-center">
                    <input value={b.label} onChange={e => updateBadge(b.id, { label: e.target.value })} className="bg-muted border-2 border-border px-1 py-0.5 text-[9px] w-16 font-mono focus:outline-none focus:border-accent text-foreground" placeholder="label" />
                    <input value={b.message} onChange={e => updateBadge(b.id, { message: e.target.value })} className="bg-muted border-2 border-border px-1 py-0.5 text-[9px] flex-1 font-mono focus:outline-none focus:border-accent text-foreground" placeholder="message" />
                    <select value={b.color} onChange={e => updateBadge(b.id, { color: e.target.value })} className="bg-muted border-2 border-border px-1 py-0.5 text-[9px] font-mono text-foreground">
                      {BADGE_COLORS.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <button onClick={() => removeBadge(b.id)} aria-label="Remove badge" className="text-muted-foreground hover:text-red-400"><Trash2 className="w-2.5 h-2.5" /></button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1">
              {[
                { key: "includeToc", label: "TOC", val: includeToc, set: setIncludeToc },
                { key: "includeInstall", label: "INSTALL", val: includeInstall, set: setIncludeInstall },
                { key: "includeContributing", label: "CONTRIB", val: includeContributing, set: setIncludeContributing },
              ].map(t => (
                <button key={t.key} onClick={() => t.set(!t.val)} className={`border-2 py-1 text-[8px] font-bold uppercase tracking-widest transition-colors ${t.val ? "bg-accent text-accent-foreground border-accent" : "border-border text-muted-foreground hover:border-accent"}`} aria-pressed={t.val}>{t.label}</button>
              ))}
            </div>

            {includeInstall && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label>INSTALL CMD</Label>
                  <Input value={installCmd} onChange={e => setInstallCmd(e.target.value)} className="mt-1 font-mono text-xs" />
                </div>
                <div>
                  <Label>RUN CMD</Label>
                  <Input value={runCmd} onChange={e => setRunCmd(e.target.value)} className="mt-1 font-mono text-xs" />
                </div>
              </div>
            )}

            <div>
              <Label>PRESETS</Label>
              <div className="grid grid-cols-3 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => applyPreset(p)} className="border-2 border-border px-1 py-1.5 text-[7px] font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors">{p.name}</button>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => { copyToClipboard(markdown); toast.success("README copied"); }}><Copy className="w-3 h-3 mr-2" /> COPY</Button>
              <Button variant="outline" className="flex-1" onClick={() => { downloadFile("README.md", markdown, "text/markdown"); toast.success("Downloaded"); }}><Download className="w-3 h-3 mr-2" /> DOWNLOAD</Button>
            </div>
          </div>

          <div className="bg-background border-2 border-border min-h-[500px] flex flex-col">
            <div className="border-b-2 border-border p-4">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">PREVIEW — {markdown.split("\n").length} lines</span>
            </div>
            <pre className="flex-1 p-4 font-mono text-xs overflow-auto whitespace-pre-wrap text-foreground/90">{markdown}</pre>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
