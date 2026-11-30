import { desc } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getSession } from "@/lib/auth";
import { setUserRoleAction } from "../actions";

export const metadata = { title: "Membros" };

export default async function Usuarios() {
  const me = await getSession();
  const rows = await db
    .select({ id: users.id, name: users.name, email: users.email, role: users.role, createdAt: users.createdAt, lastLoginAt: users.lastLoginAt })
    .from(users)
    .orderBy(desc(users.createdAt))
    .limit(500);
  return (
    <div>
      <h1 className="font-display text-4xl">Membros</h1>
      <p className="mt-1 text-sm text-mist">{rows.length} cadastrados</p>
      <div className="card mt-6 overflow-x-auto">
        <table className="admin-table w-full">
          <thead><tr><th>Nome</th><th>E-mail</th><th>Cadastro</th><th>Último acesso</th><th>Papel</th></tr></thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td className="text-mist">{u.email}</td>
                <td className="text-xs text-mist">{u.createdAt.toLocaleDateString("pt-BR")}</td>
                <td className="text-xs text-mist">{u.lastLoginAt?.toLocaleString("pt-BR") ?? "—"}</td>
                <td>
                  {u.id === me?.sub ? (
                    <span className="chip text-gold">{u.role} (você)</span>
                  ) : (
                    <form action={setUserRoleAction}>
                      <input type="hidden" name="id" value={u.id} />
                      <input type="hidden" name="role" value={u.role === "ADMIN" ? "MEMBER" : "ADMIN"} />
                      <button className={`chip ${u.role === "ADMIN" ? "text-gold" : ""}`}>
                        {u.role} · {u.role === "ADMIN" ? "remover admin" : "tornar admin"}
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
