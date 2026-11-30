"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { startAmbient } from "@/lib/ambient";
import { Decrypt } from "./Decrypt";
import { Sigil } from "./Sigil";

export const GATE_KEY = "xc_veil";

/**
 * O véu. Cobre a página inicial na primeira visita de cada sessão.
 * Um toque o levanta — com ou sem som. Links diretos (ex.: um conteúdo aberto
 * pelo Google) nunca são bloqueados: o véu só existe na home.
 * Um script inline no <head> marca <html data-veil="lifted"> antes da pintura
 * quando o véu já foi levantado nesta sessão, para não piscar.
 */
export function Gate() {
  const pathname = usePathname();
  const [state, setState] = useState<"closed" | "lifting" | "gone">("closed");

  useEffect(() => {
    if (document.documentElement.dataset.veil === "lifted") setState("gone");
  }, []);

  useEffect(() => {
    if (state !== "closed" || pathname !== "/") return;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [state, pathname]);

  if (pathname !== "/" || state === "gone") return null;

  const lift = (withSound: boolean) => {
    if (withSound) void startAmbient();
    try {
      sessionStorage.setItem(GATE_KEY, "1");
    } catch {}
    document.documentElement.dataset.veil = "lifted";
    document.documentElement.style.overflow = "";
    setState("lifting");
    window.dispatchEvent(new Event("xc:veil-lifted"));
    window.setTimeout(() => setState("gone"), 2600);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Entrada do xconscience"
      className={`veil-gate fixed inset-0 z-[70] flex cursor-pointer flex-col items-center justify-center bg-void px-6 text-center ${state === "lifting" ? "is-lifting" : ""}`}
      onClick={() => lift(false)}
    >
      <div className="veil-gate__inner flex flex-col items-center">
        <Sigil className="emerge h-14 w-14 text-light/70 animate-breathe" />
        <p className="label-mono mt-12">
          <Decrypt text="Existe algo atrás deste véu" delay={600} speed={45} />
        </p>
        <p className="emerge mt-6 font-display text-4xl italic text-light/90 md:text-5xl" style={{ animationDelay: "2.4s" }}>
          Você quer ver?
        </p>
        <div className="emerge mt-16 flex flex-col items-center gap-6" style={{ animationDelay: "3.4s" }}>
          <button
            type="button"
            autoFocus
            className="btn btn-ghost !border-mist/40 !text-light"
            onClick={(e) => {
              e.stopPropagation();
              lift(false);
            }}
          >
            Toque para atravessar
          </button>
          <button
            type="button"
            className="link-quiet font-mono text-[0.6rem] uppercase tracking-[0.28em]"
            onClick={(e) => {
              e.stopPropagation();
              lift(true);
            }}
          >
            ◦ atravessar com som
          </button>
        </div>
      </div>
    </div>
  );
}
