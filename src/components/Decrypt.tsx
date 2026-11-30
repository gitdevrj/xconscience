"use client";

import { useEffect, useRef, useState } from "react";

// Só caracteres presentes na JetBrains Mono (latim + grego) — a largura não oscila
const GLYPHS = "ΑΒΓΔΘΛΞΠΣΦΨΩ#%&*+=<>/\\|§01";

function scramble(text: string, revealed: number) {
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (i < revealed || c === " " || c === "·" || c === "—") out += c;
    else out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
  }
  return out;
}

/**
 * Texto que se decifra letra por letra.
 * trigger="view": decifra ao entrar na tela (uma vez).
 * trigger="hover": embaralha e decifra ao passar o mouse sobre o link/elemento pai.
 * O texto real fica sempre no aria-label — leitores de tela não ouvem os símbolos.
 */
export function Decrypt({
  text,
  trigger = "view",
  speed = 38,
  delay = 0,
  className = "",
}: {
  text: string;
  trigger?: "view" | "hover";
  speed?: number;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(text);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const run = (from = 0) => {
      window.clearInterval(timer.current);
      let step = from;
      timer.current = window.setInterval(() => {
        step += 1;
        const revealed = Math.floor(step / 2);
        setShown(scramble(text, revealed));
        if (revealed >= text.length) {
          window.clearInterval(timer.current);
          setShown(text);
        }
      }, speed);
    };

    if (trigger === "hover") {
      const host = (el.closest("a,button") as HTMLElement | null) ?? el;
      const onEnter = () => run();
      host.addEventListener("mouseenter", onEnter);
      return () => {
        host.removeEventListener("mouseenter", onEnter);
        window.clearInterval(timer.current);
      };
    }

    // trigger === "view": começa cifrado e decifra quando aparece
    setShown(scramble(text, 0));
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      // Na home, os textos fora do véu esperam ele subir para começar a decifrar
      const veilOpen = document.querySelector(".veil-gate") && !el.closest(".veil-gate");
      if (veilOpen && document.documentElement.dataset.veil !== "lifted") {
        window.addEventListener("xc:veil-lifted", () => window.setTimeout(() => run(), delay + 900), { once: true });
      } else {
        window.setTimeout(() => run(), delay);
      }
    };
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          start();
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearInterval(timer.current);
    };
  }, [text, trigger, speed, delay]);

  return (
    <span ref={ref} aria-label={text} className={className}>
      <span aria-hidden>{shown}</span>
    </span>
  );
}
