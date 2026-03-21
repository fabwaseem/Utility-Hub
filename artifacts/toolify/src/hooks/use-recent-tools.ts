import { useState, useEffect } from 'react';

export interface ToolMeta {
  id: string;
  name: string;
  path: string;
  icon: string;
  category: 'Design' | 'Dev' | 'AI';
  description: string;
}

const STORAGE_KEY = 'toolify-recent';

export function useRecentTools() {
  const [recent, setRecent] = useState<ToolMeta[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setRecent(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load recent tools", e);
    }
  }, []);

  const addRecentTool = (tool: ToolMeta) => {
    setRecent(prev => {
      const filtered = prev.filter(t => t.id !== tool.id);
      const newRecent = [tool, ...filtered].slice(0, 5);
      
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newRecent));
      } catch (e) {
        console.error("Failed to save recent tools", e);
      }
      
      return newRecent;
    });
  };

  return { recent, addRecentTool };
}

export const TOOLS_CATALOG: ToolMeta[] = [
  { id: 'blob', name: 'Blob Generator', path: '/tools/blob-generator', icon: 'Wand2', category: 'Design', description: 'Generate organic SVG blob shapes' },
  { id: 'gradient', name: 'Gradient Generator', path: '/tools/gradient-generator', icon: 'Palette', category: 'Design', description: 'Create beautiful CSS gradients' },
  { id: 'palette', name: 'Color Palette', path: '/tools/color-palette', icon: 'Layers', category: 'Design', description: 'Generate harmonious color palettes' },
  { id: 'shadow', name: 'Box Shadow', path: '/tools/box-shadow', icon: 'Box', category: 'Design', description: 'Craft perfect CSS box shadows' },
  { id: 'json', name: 'JSON Formatter', path: '/tools/json-formatter', icon: 'Code', category: 'Dev', description: 'Format and validate JSON instantly' },
  { id: 'text-effect', name: 'Text Effects', path: '/tools/text-effects', icon: 'Type', category: 'Design', description: 'Stroke, gradient & animated text effects' },
  { id: 'glassmorphism', name: 'Glassmorphism', path: '/tools/glassmorphism', icon: 'Glasses', category: 'Design', description: 'Generate glass-style UI effects' },
  { id: 'spacing', name: 'Spacing & Layout', path: '/tools/spacing', icon: 'LayoutGrid', category: 'Dev', description: 'Visualize padding, margin & flex layouts' },
  { id: 'svg-shapes', name: 'SVG Shapes', path: '/tools/svg-shapes', icon: 'Pentagon', category: 'Design', description: 'Generate waves, curves & dividers' },
  { id: 'hash-encode', name: 'Hash & Encode', path: '/tools/hash-encode', icon: 'Lock', category: 'Dev', description: 'Base64, URL, HTML encoding & SHA hashing' },
  { id: 'clip-path', name: 'Clip-Path Editor', path: '/tools/clip-path', icon: 'Scissors', category: 'Design', description: 'Visual CSS clip-path polygon editor' },
  { id: 'flexbox', name: 'Flexbox Playground', path: '/tools/flexbox', icon: 'Columns', category: 'Dev', description: 'Interactive flexbox layout builder' },
  { id: 'border-radius', name: 'Border Radius', path: '/tools/border-radius', icon: 'Square', category: 'Design', description: 'Advanced border-radius & organic shapes' },
  { id: 'regex', name: 'Regex Tester', path: '/tools/regex', icon: 'Search', category: 'Dev', description: 'Live regex testing with match highlights' },
  { id: 'jwt', name: 'JWT Decoder', path: '/tools/jwt', icon: 'Key', category: 'Dev', description: 'Decode & inspect JWT tokens instantly' },
  { id: 'css-filters', name: 'CSS Filters', path: '/tools/css-filters', icon: 'SlidersHorizontal', category: 'Design', description: 'Visual CSS filter effects generator' },
  { id: 'unit-converter', name: 'Unit Converter', path: '/tools/unit-converter', icon: 'ArrowLeftRight', category: 'Dev', description: 'Smart px/rem/em & unit conversions' },
  { id: 'markdown', name: 'Markdown Preview', path: '/tools/markdown', icon: 'FileText', category: 'Dev', description: 'Live markdown editor with preview' },
  { id: 'uuid', name: 'UUID Generator', path: '/tools/uuid', icon: 'Fingerprint', category: 'Dev', description: 'Generate UUID v4, Nano ID & custom IDs' },
  { id: 'base64-file', name: 'Base64 File', path: '/tools/base64-file', icon: 'FileUp', category: 'Dev', description: 'File to Base64 with drag & drop' },
  { id: 'contrast-checker', name: 'Contrast Checker', path: '/tools/contrast-checker', icon: 'Eye', category: 'Design', description: 'WCAG color contrast & accessibility audit' },
  { id: 'gradient-tailwind', name: 'Gradient ↔ Tailwind', path: '/tools/gradient-tailwind', icon: 'Paintbrush', category: 'Design', description: 'Convert CSS gradients to Tailwind & back' },
  { id: 'html-jsx', name: 'HTML → JSX', path: '/tools/html-jsx', icon: 'FileCode', category: 'Dev', description: 'Convert HTML to React JSX components' },
  { id: 'sql-formatter', name: 'SQL Formatter', path: '/tools/sql-formatter', icon: 'Database', category: 'Dev', description: 'Format & highlight SQL queries' },
  { id: 'cron', name: 'Cron Generator', path: '/tools/cron', icon: 'Clock', category: 'Dev', description: 'Visual cron schedule builder' },
  { id: 'password', name: 'Password Generator', path: '/tools/password', icon: 'Shield', category: 'Dev', description: 'Secure password & passphrase generator' },
  { id: 'api-tester', name: 'API Tester', path: '/tools/api-tester', icon: 'Send', category: 'Dev', description: 'Lightweight HTTP request tester' },
  { id: 'color-picker', name: 'Image Color Picker', path: '/tools/color-picker', icon: 'Pipette', category: 'Design', description: 'Extract colors from any image' },
  { id: 'text-diff', name: 'Text Diff', path: '/tools/text-diff', icon: 'GitCompare', category: 'Dev', description: 'Compare texts & highlight differences' },
  { id: 'url-parser', name: 'URL Parser', path: '/tools/url-parser', icon: 'Link', category: 'Dev', description: 'Parse, edit & rebuild URLs' },
  { id: 'css-grid', name: 'CSS Grid Generator', path: '/tools/css-grid', icon: 'Grid3x3', category: 'Design', description: 'Visual CSS Grid layout builder' },
  { id: 'lorem', name: 'Lorem Ipsum', path: '/tools/lorem', icon: 'AlignLeft', category: 'Dev', description: 'Generate placeholder text & content' },
  { id: 'timestamp', name: 'Timestamp Converter', path: '/tools/timestamp', icon: 'Timer', category: 'Dev', description: 'Unix timestamp ↔ date converter' },
  { id: 'json-ts', name: 'JSON → TypeScript', path: '/tools/json-ts', icon: 'Braces', category: 'Dev', description: 'Convert JSON to TypeScript interfaces' },
  { id: 'chmod', name: 'Chmod Calculator', path: '/tools/chmod', icon: 'Terminal', category: 'Dev', description: 'Unix file permission calculator' },
  { id: 'color-converter', name: 'Color Converter', path: '/tools/color-converter', icon: 'SwatchBook', category: 'Design', description: 'HEX/RGB/HSL/OKLCH color converter' },
  { id: 'meta-tags', name: 'Meta Tags Generator', path: '/tools/meta-tags', icon: 'Tags', category: 'Dev', description: 'SEO meta tags & Open Graph generator' },
  { id: 'aspect-ratio', name: 'Aspect Ratio', path: '/tools/aspect-ratio', icon: 'Maximize', category: 'Design', description: 'Calculate & visualize aspect ratios' },
  { id: 'placeholder', name: 'Placeholder Images', path: '/tools/placeholder', icon: 'Image', category: 'Design', description: 'Generate placeholder image URLs' },
  { id: 'css-animation', name: 'CSS Animation', path: '/tools/css-animation', icon: 'Play', category: 'Design', description: 'Keyframe animation builder' },
  { id: 'css-variables', name: 'CSS Variables', path: '/tools/css-variables', icon: 'Variable', category: 'Design', description: 'CSS custom properties system builder' },
  { id: 'svg-path', name: 'SVG Path Editor', path: '/tools/svg-path', icon: 'PenTool', category: 'Design', description: 'Visual SVG path command editor' },
  { id: 'table-gen', name: 'Table Generator', path: '/tools/table-gen', icon: 'Table', category: 'Dev', description: 'HTML/Markdown/CSV table builder' },
  { id: 'encoding', name: 'Encoding Converter', path: '/tools/encoding', icon: 'Binary', category: 'Dev', description: 'Multi-encoding text converter' },
  { id: 'css-transition', name: 'CSS Transition', path: '/tools/css-transition', icon: 'MoveRight', category: 'Design', description: 'Visual CSS transition builder' },
  { id: 'border-gen', name: 'Border Generator', path: '/tools/border-gen', icon: 'RectangleHorizontal', category: 'Design', description: 'Advanced CSS border builder' },
  { id: 'http-status', name: 'HTTP Status Codes', path: '/tools/http-status', icon: 'Globe', category: 'Dev', description: 'Searchable HTTP status reference' },
  { id: 'type-scale', name: 'Typography Scale', path: '/tools/type-scale', icon: 'Heading', category: 'Design', description: 'Modular type scale calculator' },
  { id: 'tailwind-convert', name: 'CSS → Tailwind', path: '/tools/tailwind-convert', icon: 'Wind', category: 'Dev', description: 'Convert CSS to Tailwind classes' },
  { id: 'data-gen', name: 'Data Generator', path: '/tools/data-gen', icon: 'Users', category: 'Dev', description: 'Generate realistic fake data' },
  { id: 'text-shadow', name: 'Text Shadow', path: '/tools/text-shadow', icon: 'Type', category: 'Design', description: 'Multi-layer text shadow builder' },
  { id: 'regex-gen', name: 'Regex Generator', path: '/tools/regex-gen', icon: 'Braces', category: 'Dev', description: 'Build regex patterns visually' },
  { id: 'json-path', name: 'JSON Path Finder', path: '/tools/json-path', icon: 'Search', category: 'Dev', description: 'Interactive JSON path query tool' },
  { id: 'css-columns', name: 'CSS Columns', path: '/tools/css-columns', icon: 'Columns3', category: 'Design', description: 'Multi-column layout generator' },
  { id: 'color-blind', name: 'Color Blindness', path: '/tools/color-blind', icon: 'Eye', category: 'Design', description: 'Color blindness simulator' },
  { id: 'favicon-gen', name: 'Favicon Generator', path: '/tools/favicon-gen', icon: 'Image', category: 'Design', description: 'SVG/emoji favicon builder' },
  { id: 'scroll-animation', name: 'Scroll Animation', path: '/tools/scroll-animation', icon: 'ArrowDownUp', category: 'Design', description: 'CSS scroll animation builder' },
  { id: 'og-image', name: 'OG Image Designer', path: '/tools/og-image', icon: 'Share2', category: 'Design', description: 'Open Graph image template builder' },
  { id: 'css-counter', name: 'CSS Counter', path: '/tools/css-counter', icon: 'ListOrdered', category: 'Design', description: 'CSS counter-style generator' },
  { id: 'request-builder', name: 'Request Builder', path: '/tools/request-builder', icon: 'Send', category: 'Dev', description: 'cURL/fetch/axios code generator' },
  { id: 'css-mask', name: 'CSS Mask', path: '/tools/css-mask', icon: 'Shapes', category: 'Design', description: 'CSS clip-path & mask generator' },
  { id: 'hash-gen', name: 'Hash Generator', path: '/tools/hash-gen', icon: 'Hash', category: 'Dev', description: 'Text hashing with multiple algorithms' },
  { id: 'css-print', name: 'CSS Print', path: '/tools/css-print', icon: 'Printer', category: 'Design', description: 'Print stylesheet generator' },
  { id: 'svg-optimizer', name: 'SVG Optimizer', path: '/tools/svg-optimizer', icon: 'Minimize2', category: 'Design', description: 'SVG code cleaner & optimizer' },
  { id: 'color-shades', name: 'Color Shades', path: '/tools/color-shades', icon: 'Droplets', category: 'Design', description: 'Generate tints & shades from any color' },
  { id: 'readme-gen', name: 'README Generator', path: '/tools/readme-gen', icon: 'FileText', category: 'Dev', description: 'Generate project README.md files' },
  { id: 'image-resizer', name: 'Image Resizer', path: '/tools/image-resizer', icon: 'ImageDown', category: 'Design', description: 'Resize, crop & convert images' },
  { id: 'qr-generator', name: 'QR Generator', path: '/tools/qr-generator', icon: 'QrCode', category: 'Dev', description: 'Generate QR codes for text, URL, WiFi' },
  { id: 'css-specificity', name: 'CSS Specificity', path: '/tools/css-specificity', icon: 'Scale', category: 'Dev', description: 'CSS specificity calculator & ranker' },
  { id: 'emoji-picker', name: 'Emoji Picker', path: '/tools/emoji-picker', icon: 'Smile', category: 'Dev', description: 'Searchable emoji reference & picker' },
  { id: 'ip-address', name: 'IP Address', path: '/tools/ip-address', icon: 'Network', category: 'Dev', description: 'IPv4/IPv6 subnet calculator' },
  { id: 'string-utils', name: 'String Utils', path: '/tools/string-utils', icon: 'CaseSensitive', category: 'Dev', description: 'Case converter & string tools' },
  { id: 'env-formatter', name: 'Env Formatter', path: '/tools/env-formatter', icon: 'FileKey', category: 'Dev', description: '.env ↔ JSON ↔ YAML ↔ Docker converter' },
  { id: 'html-entity', name: 'HTML Entity', path: '/tools/html-entity', icon: 'Code2', category: 'Dev', description: 'HTML entity encoder/decoder & reference' },
  { id: 'gitignore-gen', name: '.gitignore Gen', path: '/tools/gitignore-gen', icon: 'GitBranch', category: 'Dev', description: '.gitignore generator with 20+ templates' },
  { id: 'json-schema', name: 'JSON Schema', path: '/tools/json-schema', icon: 'FileJson', category: 'Dev', description: 'Generate JSON Schema from sample data' },
  { id: 'css-cursor', name: 'CSS Cursor', path: '/tools/css-cursor', icon: 'MousePointer', category: 'Design', description: 'CSS cursor explorer & custom cursor builder' },
  { id: 'text-counter', name: 'Text Counter', path: '/tools/text-counter', icon: 'LetterText', category: 'Dev', description: 'Word count, readability & keyword density' },
  { id: 'color-mixer', name: 'Color Mixer', path: '/tools/color-mixer', icon: 'Blend', category: 'Design', description: 'Mix colors with RGB/HSL blend modes' },
  { id: 'package-json', name: 'Package.json', path: '/tools/package-json', icon: 'Package', category: 'Dev', description: 'npm package.json generator with presets' },
  { id: 'tailwind-config', name: 'Tailwind Config', path: '/tools/tailwind-config', icon: 'Wind', category: 'Dev', description: 'Tailwind config generator with presets' },
  { id: 'number-base', name: 'Number Base', path: '/tools/number-base', icon: 'Binary', category: 'Dev', description: 'Binary/Hex/Octal converter & IEEE 754' },
  { id: 'svg-sprite', name: 'SVG Sprite', path: '/tools/svg-sprite', icon: 'Layers', category: 'Design', description: 'Combine SVGs into sprite sheets' },
  { id: 'docker-compose', name: 'Docker Compose', path: '/tools/docker-compose', icon: 'Container', category: 'Dev', description: 'Docker compose.yml builder with templates' },
  { id: 'css-text-stroke', name: 'CSS Text Stroke', path: '/tools/css-text-stroke', icon: 'Type', category: 'Design', description: 'Text stroke & outline effect generator' },
  { id: 'tsconfig-gen', name: 'TSConfig Gen', path: '/tools/tsconfig-gen', icon: 'FileCode', category: 'Dev', description: 'TypeScript tsconfig.json builder' },
  { id: 'nginx-config', name: 'Nginx Config', path: '/tools/nginx-config', icon: 'Server', category: 'Dev', description: 'Nginx config generator with presets' },
  { id: 'gradient-text', name: 'Gradient Text', path: '/tools/gradient-text', icon: 'Sparkles', category: 'Design', description: 'CSS gradient text effect generator' },
  { id: 'slug-generator', name: 'Slug Generator', path: '/tools/slug-generator', icon: 'Link', category: 'Dev', description: 'URL slug builder with transliteration' },
  { id: 'yaml-formatter', name: 'YAML Formatter', path: '/tools/yaml-formatter', icon: 'FileText', category: 'Dev', description: 'YAML ↔ JSON converter & formatter' },
  { id: 'regex-cheatsheet', name: 'Regex Cheatsheet', path: '/tools/regex-cheatsheet', icon: 'BookOpen', category: 'Dev', description: 'Interactive regex reference & tester' },
  { id: 'eslint-config', name: 'ESLint Config', path: '/tools/eslint-config', icon: 'ShieldCheck', category: 'Dev', description: 'ESLint config generator with plugins' },
  { id: 'commit-message', name: 'Commit Message', path: '/tools/commit-message', icon: 'GitCommit', category: 'Dev', description: 'Conventional commit message builder' },
  { id: 'css-outline', name: 'CSS Outline', path: '/tools/css-outline', icon: 'Frame', category: 'Design', description: 'CSS outline property builder & preview' },
  { id: 'prettier-config', name: 'Prettier Config', path: '/tools/prettier-config', icon: 'Brush', category: 'Dev', description: 'Prettier config generator with preview' },
  { id: 'json-csv', name: 'JSON ↔ CSV', path: '/tools/json-csv', icon: 'Table', category: 'Dev', description: 'Convert JSON to CSV and back' },
  { id: 'html-minifier', name: 'HTML Minifier', path: '/tools/html-minifier', icon: 'Minimize', category: 'Dev', description: 'Minify & beautify HTML code' },
  { id: 'media-query', name: 'Media Query', path: '/tools/media-query', icon: 'MonitorSmartphone', category: 'Design', description: 'CSS media query builder with device presets' },
  { id: 'font-pair', name: 'Font Pair', path: '/tools/font-pair', icon: 'Type', category: 'Design', description: 'Google Fonts pairing suggestions & preview' },
  { id: 'code-screenshot', name: 'Code Screenshot', path: '/tools/code-screenshot', icon: 'Camera', category: 'Dev', description: 'Generate beautiful code snippet images' },
];
