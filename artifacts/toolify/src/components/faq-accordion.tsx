import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus } from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQAccordionProps {
  items: FAQItem[];
}

export function FAQAccordion({ items }: FAQAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="divide-y-2 divide-border border-y-2 border-border">
      {items.map((item, i) => (
        <div key={i}>
          <button
            onClick={() => setOpenIndex(openIndex === i ? null : i)}
            aria-expanded={openIndex === i}
            aria-controls={`faq-panel-${i}`}
            className="w-full flex items-center justify-between py-8 md:py-10 text-left group transition-colors hover:text-accent"
          >
            <span className="text-xl md:text-2xl lg:text-3xl font-bold uppercase tracking-tighter pr-8">
              {item.question}
            </span>
            <span className="shrink-0 border-2 border-border p-2 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-foreground transition-all">
              {openIndex === i ? (
                <Minus className="w-5 h-5" />
              ) : (
                <Plus className="w-5 h-5" />
              )}
            </span>
          </button>
          <AnimatePresence>
            {openIndex === i && (
              <motion.div
                id={`faq-panel-${i}`}
                role="region"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <p className="pb-8 text-base md:text-lg text-muted-foreground tracking-tight leading-relaxed max-w-3xl">
                  {item.answer}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
