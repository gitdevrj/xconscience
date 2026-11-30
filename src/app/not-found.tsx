import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-5 py-32 text-center">
      <p className="label-mono">Erro 404</p>
      <h1 className="mt-8 font-display text-5xl italic">Este caminho ainda não foi revelado.</h1>
      <Link href="/" className="btn btn-ghost mt-12">Voltar ao limiar</Link>
    </div>
  );
}
