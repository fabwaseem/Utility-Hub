import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/navbar";
import { TOOLS_CATALOG } from "@/hooks/use-recent-tools";
import { KineticHeading } from "@/components/kinetic-heading";
import { MarqueeRow } from "@/components/marquee-row";
import { FAQAccordion } from "@/components/faq-accordion";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Marquee from "react-fast-marquee";
import { useRef, useEffect, useState } from "react";

const STATS = [
  { number: "10+", label: "PRO TOOLS" },
  { number: "100%", label: "FREE FOREVER" },
  { number: "0ms", label: "SERVER LAG" },
  { number: "∞", label: "EXPORTS" },
];

const FAQ_ITEMS = [
  {
    question: "Is everything really free?",
    answer:
      "Yes. Every tool is 100% free with no limits, no signup, no paywall. All processing happens in your browser — we never even see your data.",
  },
  {
    question: "Do I need to create an account?",
    answer:
      "No. Zero authentication required. Open a tool, use it, export your work. That's it. Your recent tools are saved locally in your browser.",
  },
  {
    question: "What export formats are supported?",
    answer:
      "Every tool supports multiple formats: CSS, Tailwind v4, React inline styles, SCSS, and JSON config. Visual tools also support PNG, SVG, JPG, and WebP image downloads.",
  },
  {
    question: "Is my data sent to any server?",
    answer:
      "Never. Everything runs 100% client-side in your browser. No analytics, no tracking, no server calls. Your data stays on your machine.",
  },
  {
    question: "Can I share my configurations?",
    answer:
      "Yes. Every tool generates a shareable URL that encodes your exact settings. Send the link to anyone and they'll see the same output.",
  },
];

const WHY_STATEMENTS = [
  { text: "NO LOGIN", sub: "Zero friction, instant access" },
  { text: "NO PAYWALLS", sub: "Every feature, always free" },
  { text: "NO TRACKING", sub: "Your data never leaves your browser" },
  { text: "JUST TOOLS", sub: "Built for builders, not metrics" },
];

export default function Landing() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) =>
      setPrefersReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      <Navbar />

      <main className="relative z-10">
        <section
          ref={heroRef}
          className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden pt-16"
        >
          <motion.div
            style={{ scale: heroScale, opacity: heroOpacity }}
            className="max-w-[95vw] mx-auto px-4 text-center"
          >
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="mb-6"
            >
              <span className="inline-block border-2 border-border px-4 py-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Free Developer Utilities
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-[clamp(3rem,12vw,14rem)] font-bold uppercase tracking-tighter leading-[0.85] mb-8"
            >
              <span className="block text-foreground">All your</span>
              <span className="block text-foreground">dev tools.</span>
              <span className="block text-accent">One place.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="text-lg md:text-xl lg:text-2xl text-muted-foreground max-w-2xl mx-auto mb-12 tracking-tight leading-tight"
            >
              Fast, free, no login required. Premium generators and formatters
              for modern developers and designers.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link href="/tools" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto text-base">
                  Start Using Tools
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link href="/tools" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto text-base"
                >
                  View All Tools
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </section>

        <section className="border-y-2 border-accent bg-accent text-accent-foreground py-6 overflow-hidden">
          <Marquee
            speed={prefersReducedMotion ? 0 : 80}
            gradient={false}
            autoFill={true}
            className="marquee-container"
          >
            {STATS.map((stat, i) => (
              <div key={i} className="flex items-center gap-6 mx-8">
                <span className="text-[4rem] md:text-[6rem] font-bold tracking-tighter leading-none">
                  {stat.number}
                </span>
                <span className="text-sm md:text-base font-bold uppercase tracking-widest opacity-60">
                  {stat.label}
                </span>
                <span className="text-2xl opacity-30 mx-4">/</span>
              </div>
            ))}
          </Marquee>
        </section>

        <section className="border-b-2 border-border py-4 overflow-hidden bg-background">
          <MarqueeRow
            items={[
              "FREE",
              "NO LOGIN",
              "INSTANT",
              "DEV TOOLS",
              "DESIGN TOOLS",
              "OPEN SOURCE",
              "CLIENT-SIDE",
              "EXPORT ANYTHING",
            ]}
            speed={100}
            separator="•"
            textClassName="text-sm md:text-base text-muted-foreground/50"
            reducedMotion={prefersReducedMotion}
          />
        </section>

        <section className="max-w-[95vw] mx-auto px-4 py-32">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mb-16"
          >
            <KineticHeading>
              Tools that
              <br />
              <span className="text-accent">ship faster.</span>
            </KineticHeading>
            <p className="text-lg md:text-xl text-muted-foreground max-w-xl tracking-tight leading-tight mt-6">
              Skip the generic googling. Every tool is production-grade with
              multi-format export, presets, and keyboard shortcuts.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-border">
            {TOOLS_CATALOG.map((tool, i) => (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                key={tool.id}
              >
                <Link href={tool.path}>
                  <div className="group bg-background p-8 md:p-12 cursor-pointer transition-all duration-300 hover:bg-accent relative overflow-hidden min-h-[280px] flex flex-col justify-between">
                    <div>
                      <span
                        className="text-[6rem] md:text-[8rem] font-bold tracking-tighter leading-none text-muted/80 group-hover:text-accent-foreground/10 transition-colors select-none"
                        aria-hidden="true"
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground group-hover:text-accent-foreground/60 transition-colors mb-2 block">
                        {tool.category}
                      </span>
                      <h3 className="text-2xl md:text-3xl font-bold uppercase tracking-tighter mb-2 text-foreground group-hover:text-accent-foreground transition-colors">
                        {tool.name}
                      </h3>
                      <p className="text-base text-muted-foreground group-hover:text-accent-foreground/70 transition-colors tracking-tight">
                        {tool.description}
                      </p>
                      <div className="flex items-center gap-2 mt-4 text-sm font-bold uppercase tracking-widest text-muted-foreground group-hover:text-accent-foreground transition-colors opacity-0 group-hover:opacity-100 -translate-x-4 group-hover:translate-x-0 transition-all duration-300">
                        Open Tool <ArrowRight className="w-4 h-4" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="border-y-2 border-border py-32">
          <div className="max-w-[95vw] mx-auto px-4">
            <KineticHeading className="mb-16">
              Why this
              <br />
              <span className="text-accent">exists.</span>
            </KineticHeading>

            <div className="space-y-0 divide-y-2 divide-border border-y-2 border-border">
              {WHY_STATEMENTS.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="group flex items-center justify-between py-8 md:py-12 cursor-default transition-colors hover:text-accent"
                >
                  <div className="flex items-baseline gap-6 md:gap-10">
                    <span
                      className="text-3xl md:text-5xl lg:text-7xl font-bold tracking-tighter uppercase transition-transform duration-300 group-hover:translate-x-4"
                    >
                      {item.text}
                    </span>
                  </div>
                  <span className="text-xs md:text-sm font-bold uppercase tracking-widest text-muted-foreground group-hover:text-accent transition-colors hidden md:block">
                    {item.sub}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b-2 border-border py-32">
          <div className="max-w-[95vw] mx-auto px-4">
            <KineticHeading className="mb-16">
              How it
              <br />
              <span className="text-accent">works.</span>
            </KineticHeading>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-border">
              {[
                {
                  step: "01",
                  title: "Pick a tool",
                  desc: "Choose from 10 professional-grade generators and formatters.",
                },
                {
                  step: "02",
                  title: "Customize",
                  desc: "Tweak every parameter with real-time preview and undo/redo.",
                },
                {
                  step: "03",
                  title: "Export",
                  desc: "Copy as CSS, Tailwind, React, SCSS, JSON. Download PNG, SVG, WebP.",
                },
              ].map((item, i) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 }}
                  className="bg-background p-8 md:p-12 group"
                >
                  <span
                    className="text-[5rem] md:text-[8rem] font-bold tracking-tighter leading-none text-muted/40 block mb-4"
                    aria-hidden="true"
                  >
                    {item.step}
                  </span>
                  <h3 className="text-2xl md:text-3xl font-bold uppercase tracking-tighter mb-3 text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-base text-muted-foreground tracking-tight leading-tight">
                    {item.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-32">
          <div className="max-w-[95vw] mx-auto px-4">
            <KineticHeading className="mb-16">
              Common
              <br />
              <span className="text-accent">questions.</span>
            </KineticHeading>

            <FAQAccordion items={FAQ_ITEMS} />
          </div>
        </section>

        <section className="py-32 overflow-hidden">
          <Marquee
            speed={prefersReducedMotion ? 0 : 40}
            gradient={false}
            autoFill={true}
            className="marquee-container mb-8"
          >
            {TOOLS_CATALOG.map((tool, i) => (
              <span
                key={i}
                className="text-[clamp(2rem,6vw,5rem)] font-bold uppercase tracking-tighter text-muted-foreground/20 mx-8 whitespace-nowrap"
              >
                {tool.name}
              </span>
            ))}
          </Marquee>

          <div className="max-w-[95vw] mx-auto px-4 text-center">
            <KineticHeading className="mb-8">
              Ready to
              <br />
              <span className="text-accent">build?</span>
            </KineticHeading>
            <Link href="/tools">
              <Button size="lg" className="text-lg h-16 px-12">
                Launch Toolify
                <ArrowRight className="w-6 h-6 ml-3" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t-2 border-border bg-background overflow-hidden">
        <div className="py-6 border-b-2 border-border">
          <MarqueeRow
            items={["BUILT FOR CREATORS", "DESIGNED FOR DEVELOPERS", "MADE FOR DESIGNERS"]}
            speed={50}
            separator="/"
            textClassName="text-2xl md:text-4xl text-muted-foreground/30"
            direction="right"
            reducedMotion={prefersReducedMotion}
          />
        </div>
        <div className="max-w-[95vw] mx-auto px-4 py-12 flex flex-col md:flex-row justify-between items-center gap-6">
          <span className="font-bold text-xl tracking-tighter uppercase">
            Toolify
          </span>
          <p className="text-sm text-muted-foreground uppercase tracking-widest">
            &copy; {new Date().getFullYear()} Toolify. Built for developers.
          </p>
        </div>
      </footer>
    </div>
  );
}
