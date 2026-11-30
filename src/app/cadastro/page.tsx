import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/AuthForms";
import { getSession } from "@/lib/auth";

export const metadata = { title: "Cadastro" };

export default async function Cadastro({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (await getSession()) redirect(next || "/membros");
  return (
    <div className="mx-auto grid max-w-5xl gap-12 px-5 py-20 md:grid-cols-2">
      <div>
        <p className="label-mono">Acesso de membro</p>
        <h1 className="mt-4 font-display text-5xl leading-tight">Para quem de fato tem a mente aberta.</h1>
        <ul className="mt-8 space-y-3 text-mist">
          <li className="border-b border-line pb-3">— Biblioteca completa de eBooks, artigos e vídeos</li>
          <li className="border-b border-line pb-3">— Trilhas organizadas por assunto</li>
          <li className="border-b border-line pb-3">— Favoritos para montar seu próprio caminho de estudo</li>
          <li className="border-b border-line pb-3">— Novos conteúdos curados todos os dias</li>
        </ul>
      </div>
      <div className="md:pt-16">
        <RegisterForm next={next} />
      </div>
    </div>
  );
}
