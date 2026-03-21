import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface KineticHeadingProps {
  children: React.ReactNode;
  className?: string;
  as?: "h1" | "h2" | "h3";
  size?: "hero" | "section" | "subsection";
  animate?: boolean;
}

const sizeMap = {
  hero: "text-[clamp(3rem,12vw,14rem)]",
  section: "text-5xl md:text-7xl lg:text-8xl",
  subsection: "text-3xl md:text-4xl lg:text-5xl",
};

export function KineticHeading({
  children,
  className,
  as: Tag = "h2",
  size = "section",
  animate = true,
}: KineticHeadingProps) {
  const Wrapper = animate ? motion.div : "div";
  const animProps = animate
    ? {
        initial: { opacity: 0, y: 30 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true },
        transition: { duration: 0.5 },
      }
    : {};

  return (
    <Wrapper {...animProps}>
      <Tag
        className={cn(
          sizeMap[size],
          "font-bold uppercase tracking-tighter leading-[0.85]",
          className
        )}
      >
        {children}
      </Tag>
    </Wrapper>
  );
}
