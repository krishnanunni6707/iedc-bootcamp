import type { LucideIcon } from "lucide-react";

/** Arched (mehrab) card with a gold medallion icon. */
export function FeatureCard({ title, description, Icon, index }: { title: string; description: string; Icon: LucideIcon; index: number }) {
  return (
    <article className="exp-card group relative h-full [perspective:900px]">
      <div className="relative flex h-full flex-col items-center rounded-t-[999px] rounded-b-3xl border-2 border-gold-deep bg-cream px-6 pb-8 pt-16 text-center shadow-[0_24px_50px_-30px_rgba(87,5,11,.7)] transition-[transform,box-shadow] duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-2 group-hover:shadow-[0_34px_60px_-28px_rgba(87,5,11,.75)]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-[7px] rounded-t-[999px] rounded-b-[18px] border border-gold-deep/50" />
        <div aria-hidden="true" className="pattern-jaali pointer-events-none absolute inset-x-0 top-0 h-1/2 rounded-t-[999px] opacity-40 [mask-image:linear-gradient(#000,transparent)]" />
        <span className="relative grid h-20 w-20 place-items-center rounded-full bg-maroon text-gold shadow-[inset_0_0_0_3px_#57050B,inset_0_0_0_5px_#F9B900,0_10px_20px_-8px_rgba(87,5,11,.7)] transition-transform duration-700 group-hover:rotate-[360deg]">
          <Icon size={32} strokeWidth={1.7} aria-hidden="true" />
        </span>
        <span aria-hidden="true" className="mt-4 font-accent text-xs font-bold tracking-[0.3em] text-terracotta">0{index + 1}</span>
        <h3 className="mt-1 font-heading text-2xl leading-tight text-maroon">{title}</h3>
        <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-soft">{description}</p>
        <span aria-hidden="true" className="mt-auto block h-1 w-12 translate-y-4 rounded-full bg-gold-deep/70 transition-all duration-500 group-hover:w-24 group-hover:bg-gold" />
      </div>
    </article>
  );
}
