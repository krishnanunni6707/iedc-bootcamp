"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { navLinks } from "@/data/navigation";
import { Mandala } from "@/components/illustrations/Ornaments";
import { lockScroll } from "@/lib/scroll";
import { TitleLogo } from "@/components/ui/TitleLogo";
import { cn } from "@/lib/utils";

export function MobileNavigation({ open, onClose, active }: { open: boolean; onClose: () => void; active: string }) {
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    lockScroll(true, "menu");
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lockScroll(false, "menu");
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          className="bg-maroon-silk fixed inset-0 z-[60] flex touch-none flex-col overflow-hidden overscroll-contain md:hidden"
          initial={{ clipPath: "circle(0% at 92% 4%)" }}
          animate={{ clipPath: "circle(150% at 92% 4%)" }}
          exit={{ clipPath: "circle(0% at 92% 4%)" }}
          transition={{ duration: 0.6, ease: [0.65, 0, 0.35, 1] }}
        >
          <Mandala className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 opacity-25" color="#F9B900" />
          <div className="flex h-[76px] items-center justify-between px-5">
            <TitleLogo className="h-12" />
            <button
              ref={closeBtn}
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="grid h-11 w-11 place-items-center rounded-full border-2 border-gold/50 text-gold"
            >
              <X size={22} />
            </button>
          </div>
          <ul className="flex flex-1 flex-col justify-center gap-2 px-8">
            {navLinks.map((l, i) => (
              <motion.li
                key={l.href}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 + i * 0.07, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <a
                  href={l.href}
                  onClick={onClose}
                  className={cn(
                    "flex items-center gap-4 py-3 font-heading text-4xl",
                    active === l.href ? "text-gold" : "text-cream hover:text-gold",
                  )}
                >
                  <span className="font-accent text-sm text-gold/70">0{i + 1}</span>
                  {l.label}
                </a>
              </motion.li>
            ))}
          </ul>
          <p className="px-8 pb-10 font-accent text-xs tracking-[0.35em] text-gold/80">LEARN • BUILD • INNOVATE</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
