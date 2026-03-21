import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { copyToClipboard } from "@/lib/utils";
import { toast } from "sonner";
import { Copy, RotateCcw } from "lucide-react";

const SAMPLE_HTML = `<div class="container">
  <h1 class="title">Hello World</h1>
  <img src="logo.png" alt="Logo">
  <br>
  <hr>
  <input type="text" class="input" readonly tabindex="0">
  <label for="name">Name</label>
  <p style="color: red; font-size: 16px; background-color: #fff;">
    Styled paragraph
  </p>
  <button onclick="handleClick()" class="btn primary">
    Click Me
  </button>
  <!-- This is a comment -->
  <textarea class="editor" maxlength="100"></textarea>
</div>`;

const SELF_CLOSING = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);

const ATTR_MAP: Record<string, string> = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  readonly: "readOnly",
  maxlength: "maxLength",
  colspan: "colSpan",
  rowspan: "rowSpan",
  enctype: "encType",
  formaction: "formAction",
  novalidate: "noValidate",
  crossorigin: "crossOrigin",
  autocomplete: "autoComplete",
  autofocus: "autoFocus",
  contenteditable: "contentEditable",
  spellcheck: "spellCheck",
  cellpadding: "cellPadding",
  cellspacing: "cellSpacing",
  charset: "charSet",
  frameborder: "frameBorder",
  allowfullscreen: "allowFullScreen",
  srcset: "srcSet",
  usemap: "useMap",
};

function convertInlineStyle(styleStr: string): string {
  const props = styleStr.split(";").filter(s => s.trim());
  const obj: Record<string, string> = {};
  for (const prop of props) {
    const [key, ...rest] = prop.split(":");
    if (!key || rest.length === 0) continue;
    const cssKey = key.trim();
    const value = rest.join(":").trim();
    const camelKey = cssKey.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    obj[camelKey] = value;
  }
  const entries = Object.entries(obj).map(([k, v]) => {
    const numVal = parseFloat(v);
    if (!isNaN(numVal) && v === numVal.toString()) return `${k}: ${numVal}`;
    return `${k}: "${v}"`;
  });
  return `{{ ${entries.join(", ")} }}`;
}

function htmlToJsx(html: string): string {
  let jsx = html;

  jsx = jsx.replace(/<!--[\s\S]*?-->/g, match => {
    const content = match.replace("<!--", "").replace("-->", "").trim();
    return `{/* ${content} */}`;
  });

  jsx = jsx.replace(/style="([^"]*)"/g, (_, styleStr) => {
    return `style=${convertInlineStyle(styleStr)}`;
  });

  for (const [htmlAttr, jsxAttr] of Object.entries(ATTR_MAP)) {
    const regex = new RegExp(`\\b${htmlAttr}=`, "gi");
    jsx = jsx.replace(regex, `${jsxAttr}=`);
  }

  jsx = jsx.replace(/\bon(\w+)="([^"]*)"/g, (_, event, handler) => {
    const jsxEvent = `on${event.charAt(0).toUpperCase()}${event.slice(1)}`;
    return `${jsxEvent}={${handler}}`;
  });

  for (const tag of SELF_CLOSING) {
    const regex = new RegExp(`<(${tag})(\\s[^>]*)?>(?!\\s*<\\/${tag}>)`, "gi");
    jsx = jsx.replace(regex, (match) => {
      if (match.endsWith("/>")) return match;
      return match.replace(/>$/, " />");
    });
  }

  return jsx;
}

function wrapAsComponent(jsx: string, name: string): string {
  return `export default function ${name}() {\n  return (\n    ${jsx.split("\n").join("\n    ")}\n  );\n}`;
}

const PRESETS = [
  { name: "FORM", html: `<form class="form" action="/submit">\n  <label for="email">Email</label>\n  <input type="email" class="input" placeholder="you@example.com">\n  <button type="submit" class="btn">Submit</button>\n</form>` },
  { name: "NAV", html: `<nav class="navbar">\n  <a href="/" class="logo">Brand</a>\n  <ul class="nav-list">\n    <li><a href="/about">About</a></li>\n    <li><a href="/contact">Contact</a></li>\n  </ul>\n</nav>` },
  { name: "CARD", html: `<div class="card">\n  <img src="image.jpg" alt="Card image">\n  <div class="card-body">\n    <h3 class="card-title">Card Title</h3>\n    <p>Card description goes here.</p>\n    <button onclick="handleClick()" class="btn">Learn More</button>\n  </div>\n</div>` },
  { name: "TABLE", html: `<table class="table">\n  <thead>\n    <tr>\n      <th>Name</th>\n      <th>Email</th>\n    </tr>\n  </thead>\n  <tbody>\n    <tr>\n      <td>John</td>\n      <td>john@example.com</td>\n    </tr>\n  </tbody>\n</table>` },
];

export default function HtmlJsx() {
  const [html, setHtml] = useState(SAMPLE_HTML);
  const [componentName, setComponentName] = useState("MyComponent");

  const jsx = useMemo(() => htmlToJsx(html), [html]);
  const component = useMemo(() => wrapAsComponent(jsx, componentName), [jsx, componentName]);

  const changes = useMemo(() => {
    const diffs: string[] = [];
    if (html.includes(' class=')) diffs.push('class → className');
    if (html.includes(' for=')) diffs.push('for → htmlFor');
    if (html.includes('style="')) diffs.push('style string → style object');
    if (/on\w+="/.test(html)) diffs.push('event handlers → JSX syntax');
    if (html.includes('<!--')) diffs.push('HTML comments → JSX comments');
    for (const tag of SELF_CLOSING) {
      const r = new RegExp(`<${tag}[^/]*>(?!.*</${tag}>)`, "i");
      if (r.test(html)) { diffs.push('self-closing tags fixed'); break; }
    }
    return diffs;
  }, [html]);

  return (
    <>
      <Navbar />
      <ToolLayout id="html-jsx">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-border">
          <div className="bg-background border-2 border-border flex flex-col min-h-[500px]">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">HTML INPUT</span>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => setHtml(SAMPLE_HTML)}>SAMPLE</Button>
                <Button variant="ghost" size="sm" onClick={() => setHtml("")}><RotateCcw className="w-3 h-3 mr-1" /> CLEAR</Button>
              </div>
            </div>
            <textarea
              value={html}
              onChange={e => setHtml(e.target.value)}
              className="flex-1 bg-transparent p-4 font-mono text-sm resize-none focus:outline-none text-foreground min-h-[300px]"
              spellCheck={false}
              placeholder="Paste your HTML here..."
            />
            <div className="border-t-2 border-border p-4">
              <Label>PRESETS</Label>
              <div className="grid grid-cols-2 gap-1 mt-2">
                {PRESETS.map(p => (
                  <button key={p.name} onClick={() => setHtml(p.html)} className="border-2 border-border px-3 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:border-accent transition-colors text-left">{p.name}</button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-background border-2 border-border flex flex-col min-h-[500px]">
            <div className="border-b-2 border-border p-4 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-widest text-accent">JSX OUTPUT</span>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => { copyToClipboard(jsx); toast.success("JSX copied"); }}><Copy className="w-3 h-3 mr-1" /> JSX</Button>
                <Button variant="ghost" size="sm" onClick={() => { copyToClipboard(component); toast.success("Component copied"); }}><Copy className="w-3 h-3 mr-1" /> COMPONENT</Button>
              </div>
            </div>
            <pre className="flex-1 p-4 font-mono text-sm overflow-auto text-foreground/90 whitespace-pre-wrap">{jsx}</pre>

            {changes.length > 0 && (
              <div className="border-t-2 border-border p-4">
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-2">CHANGES MADE</span>
                <div className="flex flex-wrap gap-1">
                  {changes.map(c => (
                    <span key={c} className="border-2 border-accent/30 px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-accent">{c}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="border-t-2 border-border p-4 flex items-center gap-2">
              <Label className="shrink-0">COMPONENT NAME</Label>
              <input value={componentName} onChange={e => setComponentName(e.target.value)} className="bg-muted border-2 border-border px-3 py-1.5 text-sm font-mono flex-1 focus:outline-none focus:border-accent text-foreground" />
            </div>
          </div>
        </div>
      </ToolLayout>
    </>
  );
}
