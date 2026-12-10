export type TitleSplitResult = {
  units: HTMLElement[];
  shine: HTMLElement | null;
};

const ORIG_HTML_KEY = "stOrigHtml";

type WordToken = {
  text: string;
  inheritClass: string;
  trailingSpace: boolean;
};

/** Restores an element's original pre-split markup if previously split. */
export function restoreSplitTitle(el: HTMLElement) {
  const orig = el.dataset[ORIG_HTML_KEY];
  if (orig !== undefined) {
    el.innerHTML = orig;
  }
}

/**
 * Splits a real DOM heading into wrapped line masks -> words -> chars (or words on mobile)
 * without causing layout shift or breaking responsive wraps, while preserving inline
 * gradient classes like `.text-gold-gradient` and ARIA semantics (`aria-label` on h2,
 * `aria-hidden` on split spans).
 */
export function splitTitleIntoLines(el: HTMLElement, mode: "char" | "word"): TitleSplitResult {
  if (el.dataset[ORIG_HTML_KEY] === undefined) {
    el.dataset[ORIG_HTML_KEY] = el.innerHTML;
  } else {
    el.innerHTML = el.dataset[ORIG_HTML_KEY]!;
  }

  const fullText = (el.textContent || "").replace(/\s+/g, " ").trim();
  if (fullText && !el.getAttribute("aria-label")) {
    el.setAttribute("aria-label", fullText);
  }

  // Extract flat ordered word tokens preserving styling classes (e.g. .text-gold-gradient)
  const tokens: WordToken[] = [];
  const walk = (node: Node, inheritedClass: string) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const raw = node.textContent || "";
      const parts = raw.split(/(\s+)/);
      for (let p = 0; p < parts.length; p++) {
        const part = parts[p];
        if (!part || /^\s+$/.test(part)) continue;
        const nextIsSpace = p + 1 < parts.length && /^\s+$/.test(parts[p + 1]);
        tokens.push({
          text: part,
          inheritClass: inheritedClass,
          trailingSpace: nextIsSpace,
        });
      }
      return;
    }
    if (node.nodeType === Node.ELEMENT_NODE) {
      const childEl = node as HTMLElement;
      const cls = childEl.classList.contains("text-gold-gradient")
        ? `${inheritedClass} text-gold-gradient`.trim()
        : inheritedClass;
      Array.from(childEl.childNodes).forEach((c) => walk(c, cls));
      // If an inline span ended before a following space/sibling word in parent
      if (tokens.length > 0 && !tokens[tokens.length - 1].trailingSpace) {
        const nextSib = childEl.nextSibling;
        if (nextSib?.nodeType === Node.TEXT_NODE && /^\s/.test(nextSib.textContent || "")) {
          tokens[tokens.length - 1].trailingSpace = true;
        }
      }
    }
  };
  Array.from(el.childNodes).forEach((c) => walk(c, ""));

  if (tokens.length === 0) {
    return { units: [], shine: null };
  }

  // Lock explicit computed line-height so masked block lines match original box height cleanly
  const cs = window.getComputedStyle(el);
  if (cs.lineHeight && cs.lineHeight !== "normal") {
    el.style.lineHeight = cs.lineHeight;
  }

  // Pass 1: render inline word probes at real typography width to detect exact wrap lines
  const measureFrag = document.createDocumentFragment();
  const probeSpans: HTMLSpanElement[] = [];
  tokens.forEach((tok, idx) => {
    const span = document.createElement("span");
    span.textContent = tok.text;
    span.style.display = "inline-block";
    span.style.whiteSpace = "nowrap";
    if (tok.inheritClass) span.className = tok.inheritClass;
    measureFrag.appendChild(span);
    probeSpans.push(span);
    if (idx < tokens.length - 1) {
      measureFrag.appendChild(document.createTextNode(" "));
    }
  });
  el.innerHTML = "";
  el.appendChild(measureFrag);

  const lines: WordToken[][] = [];
  let currentLineTop: number | null = null;
  let currentLine: WordToken[] = [];
  probeSpans.forEach((span, idx) => {
    const top = span.getBoundingClientRect().top;
    if (currentLineTop === null || Math.abs(top - currentLineTop) <= 8) {
      currentLineTop = currentLineTop ?? top;
      currentLine.push(tokens[idx]);
    } else {
      lines.push(currentLine);
      currentLine = [tokens[idx]];
      currentLineTop = top;
    }
  });
  if (currentLine.length > 0) lines.push(currentLine);

  // Pass 2: build clean masked lines containing aria-hidden word / char unit spans
  const units: HTMLElement[] = [];
  const finalFrag = document.createDocumentFragment();

  lines.forEach((lineTokens) => {
    const lineMask = document.createElement("span");
    lineMask.className = "st-line-mask block overflow-hidden";
    lineMask.setAttribute("aria-hidden", "true");
    // Tiny vertical pad accommodates script ascenders/descenders without shifting layout flow
    lineMask.style.paddingBottom = "0.08em";
    lineMask.style.marginBottom = "-0.08em";

    lineTokens.forEach((tok, wIdx) => {
      if (mode === "char") {
        const wordWrap = document.createElement("span");
        wordWrap.className = "st-word inline-block whitespace-nowrap";
        for (const ch of Array.from(tok.text)) {
          const charSpan = document.createElement("span");
          charSpan.className = tok.inheritClass ? `st-unit st-char inline-block ${tok.inheritClass}` : "st-unit st-char inline-block";
          charSpan.textContent = ch;
          wordWrap.appendChild(charSpan);
          units.push(charSpan);
        }
        lineMask.appendChild(wordWrap);
      } else {
        const wordSpan = document.createElement("span");
        wordSpan.className = tok.inheritClass ? `st-unit st-word inline-block whitespace-nowrap ${tok.inheritClass}` : "st-unit st-word inline-block whitespace-nowrap";
        wordSpan.textContent = tok.text;
        lineMask.appendChild(wordSpan);
        units.push(wordSpan);
      }
      if (wIdx < lineTokens.length - 1) {
        lineMask.appendChild(document.createTextNode("\u00A0"));
      }
    });

    finalFrag.appendChild(lineMask);
  });

  // Subtle gold shine shimmer passing over letters once after the title lands
  const shine = document.createElement("span");
  shine.className = "st-shine pointer-events-none absolute inset-0 opacity-0";
  shine.setAttribute("aria-hidden", "true");
  shine.style.background =
    "linear-gradient(110deg, transparent 34%, rgba(255, 245, 198, 0.52) 48%, rgba(249, 185, 0, 0.42) 52%, transparent 66%)";
  shine.style.backgroundSize = "240% 100%";
  shine.style.backgroundPosition = "135% 0";
  shine.style.mixBlendMode = "screen";
  shine.style.maskImage = "linear-gradient(to right, transparent 0%, #000 12%, #000 88%, transparent 100%)";
  shine.style.setProperty("-webkit-mask-image", "linear-gradient(to right, transparent 0%, #000 12%, #000 88%, transparent 100%)");
  finalFrag.appendChild(shine);

  el.style.position = "relative";
  el.innerHTML = "";
  el.appendChild(finalFrag);

  return { units, shine };
}
