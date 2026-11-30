import Link from "next/link";
import { requireAdmin } from "@/lib/auth";

const nav = [
  ["/admin", "Painel"],
  ["/admin/conteudos", "Curadoria"],
  ["/admin/temas", "Temas & varredura"],
  ["/admin/fontes", "Fontes de coleta"],
  ["/admin/produtos", "Produtos"],
  ["/admin/pedidos", "Pedidos"],
  ["/admin/usuarios", "Membros"],
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 lg:grid-cols-[200px_1fr]">
      <aside className="flex gap-2 overflow-x-auto lg:flex-col">
        <p className="label-mono hidden lg:block">Administração</p>
        {nav.map(([href, label]) => (
          <Link key={href} href={href} className="whitespace-nowrap rounded-lg px-3 py-2 text-sm text-mist hover:bg-deep hover:text-light">
            {label}
          </Link>
        ))}
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
