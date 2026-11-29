"use client";

import { Fragment, useEffect, useRef } from "react";

// The dealt moment (taste-skill "word-highlight"): one statement whose words turn from half ink to ink
// as it crosses the middle of the screen; the `strong` words turn to the accent. Reduced motion: all ink.
export function WordHighlight({ parts }: { parts: { text: string; strong?: boolean }[] }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const words = [...el.querySelectorAll<HTMLElement>("[data-w]")];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      words.forEach((w) => w.classList.add("is-on"));
      return;
    }
    let frame = 0;
    let shown = -1;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const start = vh * 0.85;
      const end = vh * 0.45;
      const t = Math.min(1, Math.max(0, (start - r.top) / Math.max(1, start - end + r.height)));
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const k = atEnd ? words.length : Math.round(t * words.length);
      if (k === shown) return;
      shown = k;
      words.forEach((w, i) => w.classList.toggle("is-on", i < k));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <p ref={ref} className="mo-wh max-w-[960px] font-display text-[clamp(2rem,4.2vw,3.6rem)] leading-[1.16] tracking-[-0.02em] text-pretty">
      {parts.map((part, pi) => {
        const words = part.text.split(/(\s+)/);
        const inner = words.map((w, wi) =>
          /^\s+$/.test(w) || w === "" ? <Fragment key={wi}>{w}</Fragment> : <span key={wi} data-w>{w}</span>,
        );
        return part.strong ? <strong key={pi} className="[font-weight:inherit]">{inner}</strong> : <Fragment key={pi}>{inner}</Fragment>;
      })}
    </p>
  );
}
