import Marquee from "react-fast-marquee";
import { cn } from "@/lib/utils";

interface MarqueeRowProps {
  items: string[];
  speed?: number;
  separator?: string;
  className?: string;
  textClassName?: string;
  direction?: "left" | "right";
  pauseOnHover?: boolean;
  reducedMotion?: boolean;
}

export function MarqueeRow({
  items,
  speed = 60,
  separator = "•",
  className,
  textClassName,
  direction = "left",
  pauseOnHover = false,
  reducedMotion = false,
}: MarqueeRowProps) {
  return (
    <Marquee
      speed={reducedMotion ? 0 : speed}
      gradient={false}
      autoFill={true}
      direction={direction}
      pauseOnHover={pauseOnHover}
      className={cn("marquee-container", className)}
    >
      {items.map((text, i) => (
        <span
          key={i}
          className={cn(
            "font-bold uppercase tracking-tighter whitespace-nowrap mx-4",
            textClassName
          )}
        >
          {text}
          <span className="mx-4 opacity-40">{separator}</span>
        </span>
      ))}
    </Marquee>
  );
}
