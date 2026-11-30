"use client";

import { useEffect, useState } from "react";
import { isPlaying, onAmbientChange, soundPreferred, startAmbient, stopAmbient } from "@/lib/ambient";

/** Interruptor discreto do som ambiente, fixo no canto da tela. */
export function SoundToggle() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    setOn(isPlaying());
    const off = onAmbientChange(setOn);
    // Quem já escolheu "com som" antes: retoma no primeiro toque (navegadores exigem um gesto)
    if (soundPreferred() && !isPlaying()) {
      const resume = () => void startAmbient();
      window.addEventListener("pointerdown", resume, { once: true });
      return () => {
        off();
        window.removeEventListener("pointerdown", resume);
      };
    }
    return () => {
      off();
    };
  }, []);

  return (
    <button
      type="button"
      onClick={() => (on ? stopAmbient() : void startAmbient())}
      aria-pressed={on}
      aria-label={on ? "Desligar som ambiente" : "Ligar som ambiente"}
      className="group fixed bottom-5 right-5 z-50 flex items-center gap-3 font-mono text-[0.58rem] uppercase tracking-[0.28em] text-mist/60 transition hover:text-light"
    >
      <span className="flex h-3 items-end gap-[2px]" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`w-px bg-current ${on ? "sound-bar" : ""}`}
            style={{ height: on ? undefined : "2px", animationDelay: `${i * 0.18}s` }}
          />
        ))}
      </span>
      <span>{on ? "Som" : "Silêncio"}</span>
    </button>
  );
}
