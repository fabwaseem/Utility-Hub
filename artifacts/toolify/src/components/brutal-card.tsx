import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface BrutalCardProps {
  children: React.ReactNode;
  className?: string;
  number?: string;
  hoverable?: boolean;
  onClick?: () => void;
  delay?: number;
}

export function BrutalCard({
  children,
  className,
  number,
  hoverable = true,
  onClick,
  delay = 0,
}: BrutalCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.4 }}
      onClick={onClick}
      className={cn(
        "bg-background border-2 border-border p-8 md:p-12 relative overflow-hidden",
        hoverable &&
          "group cursor-pointer transition-all duration-300 hover:bg-accent",
        className
      )}
    >
      {number && (
        <span
          className="absolute -top-4 -right-2 text-[8rem] md:text-[10rem] font-bold tracking-tighter leading-none text-muted/30 group-hover:text-accent-foreground/10 transition-colors select-none pointer-events-none"
          aria-hidden="true"
        >
          {number}
        </span>
      )}
      <div className="relative z-10">{children}</div>
    </motion.div>
  );
}
