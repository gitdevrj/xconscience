import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-32 text-center">
      <p className="font-display text-7xl text-gold/60">404</p>
      <h1 className="mt-4 font-display text-3xl">Este caminho ainda não existe.</h1>
      <Link href="/" className="btn btn-ghost mt-8">Voltar ao início</Link>
    </div>
  );
}
