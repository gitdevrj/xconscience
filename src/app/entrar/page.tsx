import { redirect } from "next/navigation";
import { LoginForm } from "@/components/AuthForms";
import { getSession } from "@/lib/auth";

export const metadata = { title: "Entrar" };

export default async function Entrar({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  if (await getSession()) redirect(next || "/membros");
  return (
    <div className="mx-auto max-w-md px-5 py-28">
      <h1 className="font-display text-5xl">Bem-vindo de volta</h1>
      <p className="mt-2 text-mist">Entre para continuar sua jornada.</p>
      <div className="mt-12">
        <LoginForm next={next} />
      </div>
    </div>
  );
}
