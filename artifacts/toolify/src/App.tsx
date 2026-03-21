import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { NoiseTexture } from "@/components/noise-texture";
import { useEffect, lazy, Suspense } from "react";

function ForceDark() {
  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);
  return null;
}

import Landing from "./pages/landing";
import Dashboard from "./pages/dashboard";
import NotFound from "./pages/not-found";

const BlobGenerator = lazy(() => import("./pages/tools/blob-generator"));
const GradientGenerator = lazy(() => import("./pages/tools/gradient-generator"));
const ColorPalette = lazy(() => import("./pages/tools/color-palette"));
const BoxShadow = lazy(() => import("./pages/tools/box-shadow"));
const JsonFormatter = lazy(() => import("./pages/tools/json-formatter"));
const TextEffects = lazy(() => import("./pages/tools/text-effects"));
const Glassmorphism = lazy(() => import("./pages/tools/glassmorphism"));
const Spacing = lazy(() => import("./pages/tools/spacing"));
const SVGShapes = lazy(() => import("./pages/tools/svg-shapes"));
const HashEncode = lazy(() => import("./pages/tools/hash-encode"));
const ClipPath = lazy(() => import("./pages/tools/clip-path"));
const Flexbox = lazy(() => import("./pages/tools/flexbox"));
const BorderRadius = lazy(() => import("./pages/tools/border-radius"));
const Regex = lazy(() => import("./pages/tools/regex"));
const JWT = lazy(() => import("./pages/tools/jwt"));
const CSSFilters = lazy(() => import("./pages/tools/css-filters"));
const UnitConverter = lazy(() => import("./pages/tools/unit-converter"));
const Markdown = lazy(() => import("./pages/tools/markdown"));
const UUIDGenerator = lazy(() => import("./pages/tools/uuid"));
const Base64File = lazy(() => import("./pages/tools/base64-file"));
const ContrastChecker = lazy(() => import("./pages/tools/contrast-checker"));
const GradientTailwind = lazy(() => import("./pages/tools/gradient-tailwind"));
const HtmlJsx = lazy(() => import("./pages/tools/html-jsx"));
const SQLFormatter = lazy(() => import("./pages/tools/sql-formatter"));
const Cron = lazy(() => import("./pages/tools/cron"));
const Password = lazy(() => import("./pages/tools/password"));
const ApiTester = lazy(() => import("./pages/tools/api-tester"));
const ColorPicker = lazy(() => import("./pages/tools/color-picker"));
const TextDiff = lazy(() => import("./pages/tools/text-diff"));
const URLParser = lazy(() => import("./pages/tools/url-parser"));
const CSSGrid = lazy(() => import("./pages/tools/css-grid"));
const Lorem = lazy(() => import("./pages/tools/lorem"));
const Timestamp = lazy(() => import("./pages/tools/timestamp"));
const JsonTs = lazy(() => import("./pages/tools/json-ts"));
const Chmod = lazy(() => import("./pages/tools/chmod"));
const ColorConverter = lazy(() => import("./pages/tools/color-converter"));
const MetaTags = lazy(() => import("./pages/tools/meta-tags"));
const AspectRatio = lazy(() => import("./pages/tools/aspect-ratio"));
const PlaceholderImages = lazy(() => import("./pages/tools/placeholder"));
const CSSAnimation = lazy(() => import("./pages/tools/css-animation"));
const CSSVariables = lazy(() => import("./pages/tools/css-variables"));
const SVGPath = lazy(() => import("./pages/tools/svg-path"));
const TableGen = lazy(() => import("./pages/tools/table-gen"));
const Encoding = lazy(() => import("./pages/tools/encoding"));
const CSSTransition = lazy(() => import("./pages/tools/css-transition"));
const BorderGen = lazy(() => import("./pages/tools/border-gen"));
const HTTPStatus = lazy(() => import("./pages/tools/http-status"));
const TypeScale = lazy(() => import("./pages/tools/type-scale"));
const TailwindConvert = lazy(() => import("./pages/tools/tailwind-convert"));
const DataGen = lazy(() => import("./pages/tools/data-gen"));
const TextShadow = lazy(() => import("./pages/tools/text-shadow"));
const RegexGen = lazy(() => import("./pages/tools/regex-gen"));
const JSONPath = lazy(() => import("./pages/tools/json-path"));
const CSSColumns = lazy(() => import("./pages/tools/css-columns"));
const ColorBlind = lazy(() => import("./pages/tools/color-blind"));
const FaviconGen = lazy(() => import("./pages/tools/favicon-gen"));
const ScrollAnimation = lazy(() => import("./pages/tools/scroll-animation"));
const OGImage = lazy(() => import("./pages/tools/og-image"));
const CSSCounter = lazy(() => import("./pages/tools/css-counter"));
const RequestBuilder = lazy(() => import("./pages/tools/request-builder"));
const CSSMask = lazy(() => import("./pages/tools/css-mask"));
const CronBuilder = lazy(() => import("./pages/tools/cron-builder"));
const CSSFilter = lazy(() => import("./pages/tools/css-filter"));
const HashGen = lazy(() => import("./pages/tools/hash-gen"));
const JWTDebugger = lazy(() => import("./pages/tools/jwt-debugger"));
const ChmodCalc = lazy(() => import("./pages/tools/chmod-calc"));
const CSSPrint = lazy(() => import("./pages/tools/css-print"));
const SVGOptimizer = lazy(() => import("./pages/tools/svg-optimizer"));
const ColorShades = lazy(() => import("./pages/tools/color-shades"));
const ReadmeGen = lazy(() => import("./pages/tools/readme-gen"));
const ImageResizer = lazy(() => import("./pages/tools/image-resizer"));
const QRGenerator = lazy(() => import("./pages/tools/qr-generator"));
const CSSSpecificity = lazy(() => import("./pages/tools/css-specificity"));
const EmojiPicker = lazy(() => import("./pages/tools/emoji-picker"));
const IPAddress = lazy(() => import("./pages/tools/ip-address"));
const StringUtils = lazy(() => import("./pages/tools/string-utils"));
const KeyframeAnimator = lazy(() => import("./pages/tools/keyframe-animator"));
const EnvFormatter = lazy(() => import("./pages/tools/env-formatter"));
const HTMLEntity = lazy(() => import("./pages/tools/html-entity"));
const GitignoreGen = lazy(() => import("./pages/tools/gitignore-gen"));
const JSONSchema = lazy(() => import("./pages/tools/json-schema"));
const CSSCursor = lazy(() => import("./pages/tools/css-cursor"));
const TextCounter = lazy(() => import("./pages/tools/text-counter"));
const ColorMixer = lazy(() => import("./pages/tools/color-mixer"));
const PackageJson = lazy(() => import("./pages/tools/package-json"));
const TailwindConfig = lazy(() => import("./pages/tools/tailwind-config"));
const NumberBase = lazy(() => import("./pages/tools/number-base"));
const SVGSprite = lazy(() => import("./pages/tools/svg-sprite"));
const DockerCompose = lazy(() => import("./pages/tools/docker-compose"));
const CSSTextStroke = lazy(() => import("./pages/tools/css-text-stroke"));
const TsConfigGen = lazy(() => import("./pages/tools/tsconfig-gen"));
const NginxConfig = lazy(() => import("./pages/tools/nginx-config"));
const GradientText = lazy(() => import("./pages/tools/gradient-text"));
const SlugGenerator = lazy(() => import("./pages/tools/slug-generator"));
const YamlFormatter = lazy(() => import("./pages/tools/yaml-formatter"));
const RegexCheatsheet = lazy(() => import("./pages/tools/regex-cheatsheet"));
const ESLintConfig = lazy(() => import("./pages/tools/eslint-config"));
const CommitMessage = lazy(() => import("./pages/tools/commit-message"));
const CSSOutline = lazy(() => import("./pages/tools/css-outline"));
const PrettierConfig = lazy(() => import("./pages/tools/prettier-config"));

function LoadingFallback() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="text-center">
        <span className="text-4xl font-bold uppercase tracking-tighter text-muted-foreground animate-pulse">
          Loading...
        </span>
      </div>
    </div>
  );
}

const queryClient = new QueryClient();

function Router() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <Switch>
        <Route path="/" component={Landing} />
        <Route path="/tools" component={Dashboard} />
        <Route path="/tools/blob-generator" component={BlobGenerator} />
        <Route path="/tools/gradient-generator" component={GradientGenerator} />
        <Route path="/tools/color-palette" component={ColorPalette} />
        <Route path="/tools/box-shadow" component={BoxShadow} />
        <Route path="/tools/json-formatter" component={JsonFormatter} />
        <Route path="/tools/text-effects" component={TextEffects} />
        <Route path="/tools/glassmorphism" component={Glassmorphism} />
        <Route path="/tools/spacing" component={Spacing} />
        <Route path="/tools/svg-shapes" component={SVGShapes} />
        <Route path="/tools/hash-encode" component={HashEncode} />
        <Route path="/tools/clip-path" component={ClipPath} />
        <Route path="/tools/flexbox" component={Flexbox} />
        <Route path="/tools/border-radius" component={BorderRadius} />
        <Route path="/tools/regex" component={Regex} />
        <Route path="/tools/jwt" component={JWT} />
        <Route path="/tools/css-filters" component={CSSFilters} />
        <Route path="/tools/unit-converter" component={UnitConverter} />
        <Route path="/tools/markdown" component={Markdown} />
        <Route path="/tools/uuid" component={UUIDGenerator} />
        <Route path="/tools/base64-file" component={Base64File} />
        <Route path="/tools/contrast-checker" component={ContrastChecker} />
        <Route path="/tools/gradient-tailwind" component={GradientTailwind} />
        <Route path="/tools/html-jsx" component={HtmlJsx} />
        <Route path="/tools/sql-formatter" component={SQLFormatter} />
        <Route path="/tools/cron" component={Cron} />
        <Route path="/tools/password" component={Password} />
        <Route path="/tools/api-tester" component={ApiTester} />
        <Route path="/tools/color-picker" component={ColorPicker} />
        <Route path="/tools/text-diff" component={TextDiff} />
        <Route path="/tools/url-parser" component={URLParser} />
        <Route path="/tools/css-grid" component={CSSGrid} />
        <Route path="/tools/lorem" component={Lorem} />
        <Route path="/tools/timestamp" component={Timestamp} />
        <Route path="/tools/json-ts" component={JsonTs} />
        <Route path="/tools/chmod" component={Chmod} />
        <Route path="/tools/color-converter" component={ColorConverter} />
        <Route path="/tools/meta-tags" component={MetaTags} />
        <Route path="/tools/aspect-ratio" component={AspectRatio} />
        <Route path="/tools/placeholder" component={PlaceholderImages} />
        <Route path="/tools/css-animation" component={CSSAnimation} />
        <Route path="/tools/css-variables" component={CSSVariables} />
        <Route path="/tools/svg-path" component={SVGPath} />
        <Route path="/tools/table-gen" component={TableGen} />
        <Route path="/tools/encoding" component={Encoding} />
        <Route path="/tools/css-transition" component={CSSTransition} />
        <Route path="/tools/border-gen" component={BorderGen} />
        <Route path="/tools/http-status" component={HTTPStatus} />
        <Route path="/tools/type-scale" component={TypeScale} />
        <Route path="/tools/tailwind-convert" component={TailwindConvert} />
        <Route path="/tools/data-gen" component={DataGen} />
        <Route path="/tools/text-shadow" component={TextShadow} />
        <Route path="/tools/regex-gen" component={RegexGen} />
        <Route path="/tools/json-path" component={JSONPath} />
        <Route path="/tools/css-columns" component={CSSColumns} />
        <Route path="/tools/color-blind" component={ColorBlind} />
        <Route path="/tools/favicon-gen" component={FaviconGen} />
        <Route path="/tools/scroll-animation" component={ScrollAnimation} />
        <Route path="/tools/og-image" component={OGImage} />
        <Route path="/tools/css-counter" component={CSSCounter} />
        <Route path="/tools/request-builder" component={RequestBuilder} />
        <Route path="/tools/css-mask" component={CSSMask} />
        <Route path="/tools/cron-builder" component={CronBuilder} />
        <Route path="/tools/css-filter" component={CSSFilter} />
        <Route path="/tools/hash-gen" component={HashGen} />
        <Route path="/tools/jwt-debugger" component={JWTDebugger} />
        <Route path="/tools/chmod-calc" component={ChmodCalc} />
        <Route path="/tools/css-print" component={CSSPrint} />
        <Route path="/tools/svg-optimizer" component={SVGOptimizer} />
        <Route path="/tools/color-shades" component={ColorShades} />
        <Route path="/tools/readme-gen" component={ReadmeGen} />
        <Route path="/tools/image-resizer" component={ImageResizer} />
        <Route path="/tools/qr-generator" component={QRGenerator} />
        <Route path="/tools/css-specificity" component={CSSSpecificity} />
        <Route path="/tools/emoji-picker" component={EmojiPicker} />
        <Route path="/tools/ip-address" component={IPAddress} />
        <Route path="/tools/string-utils" component={StringUtils} />
        <Route path="/tools/keyframe-animator" component={KeyframeAnimator} />
        <Route path="/tools/env-formatter" component={EnvFormatter} />
        <Route path="/tools/html-entity" component={HTMLEntity} />
        <Route path="/tools/gitignore-gen" component={GitignoreGen} />
        <Route path="/tools/json-schema" component={JSONSchema} />
        <Route path="/tools/css-cursor" component={CSSCursor} />
        <Route path="/tools/text-counter" component={TextCounter} />
        <Route path="/tools/color-mixer" component={ColorMixer} />
        <Route path="/tools/package-json" component={PackageJson} />
        <Route path="/tools/tailwind-config" component={TailwindConfig} />
        <Route path="/tools/number-base" component={NumberBase} />
        <Route path="/tools/svg-sprite" component={SVGSprite} />
        <Route path="/tools/docker-compose" component={DockerCompose} />
        <Route path="/tools/css-text-stroke" component={CSSTextStroke} />
        <Route path="/tools/tsconfig-gen" component={TsConfigGen} />
        <Route path="/tools/nginx-config" component={NginxConfig} />
        <Route path="/tools/gradient-text" component={GradientText} />
        <Route path="/tools/slug-generator" component={SlugGenerator} />
        <Route path="/tools/yaml-formatter" component={YamlFormatter} />
        <Route path="/tools/regex-cheatsheet" component={RegexCheatsheet} />
        <Route path="/tools/eslint-config" component={ESLintConfig} />
        <Route path="/tools/commit-message" component={CommitMessage} />
        <Route path="/tools/css-outline" component={CSSOutline} />
        <Route path="/tools/prettier-config" component={PrettierConfig} />
        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ForceDark />
        <NoiseTexture />
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
