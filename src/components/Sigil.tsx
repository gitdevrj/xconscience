/**
 * O símbolo do xconscience — o eclipse.
 * O disco escuro é o véu; o crescente, a luz que existe além dele;
 * o X é o desconhecido (e a inicial da marca); o ponto no centro, o observador.
 * Abaixo de ~28px usa a versão simplificada (traço mais grosso, X inteiro), que segue legível.
 * Arquivos da marca: public/brand · guia: docs/marca.md
 */
export function Sigil({ className = "", small = false }: { className?: string; small?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" fill="currentColor" className={className} aria-hidden>
      {small ? (
        <>
          <path fillRule="evenodd" d="M4 50a46 46 0 1 0 92 0a46 46 0 1 0 -92 0ZM5.66 46a40.34 40.34 0 1 0 80.69 0a40.34 40.34 0 1 0 -80.69 0Z" /><path d="M50 50L28.08 28.08M50 50L71.92 71.92M50 50L71.92 28.08M50 50L28.08 71.92" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" /><circle cx="50" cy="50" r="9" />
        </>
      ) : (
        <>
          <path fillRule="evenodd" d="M4 50a46 46 0 1 0 92 0a46 46 0 1 0 -92 0ZM5.08 47.4a42.32 42.32 0 1 0 84.65 0a42.32 42.32 0 1 0 -84.65 0Z" /><path d="M40.81 40.81L26.67 26.67M59.19 59.19L73.33 73.33M59.19 40.81L73.33 26.67M40.81 59.19L26.67 73.33" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" /><circle cx="50" cy="50" r="5.2" />
        </>
      )}
    </svg>
  );
}
