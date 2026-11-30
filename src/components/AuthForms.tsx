"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginAction, registerAction, type FormState } from "@/app/actions";

function Error({ state }: { state: FormState }) {
  return state?.error ? <p className="rounded-lg border border-bad/40 bg-bad/10 px-3 py-2 text-sm text-bad">{state.error}</p> : null;
}

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(loginAction, undefined);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <div>
        <label className="label" htmlFor="email">E-mail</label>
        <input className="input" id="email" name="email" type="email" required autoComplete="email" />
      </div>
      <div>
        <label className="label" htmlFor="password">Senha</label>
        <input className="input" id="password" name="password" type="password" required autoComplete="current-password" />
      </div>
      <Error state={state} />
      <button className="btn btn-primary w-full" disabled={pending}>{pending ? "Entrando…" : "Entrar"}</button>
      <p className="text-center text-sm text-mist">
        Ainda não é membro? <Link href={`/cadastro${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="text-gold">Cadastre-se</Link>
      </p>
    </form>
  );
}

export function RegisterForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(registerAction, undefined);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <div>
        <label className="label" htmlFor="name">Nome</label>
        <input className="input" id="name" name="name" required autoComplete="name" />
      </div>
      <div>
        <label className="label" htmlFor="email">E-mail</label>
        <input className="input" id="email" name="email" type="email" required autoComplete="email" />
      </div>
      <div>
        <label className="label" htmlFor="password">Senha (mín. 8 caracteres)</label>
        <input className="input" id="password" name="password" type="password" minLength={8} required autoComplete="new-password" />
      </div>
      <label className="flex items-start gap-3 rounded-xl border border-line p-3 text-sm text-mist">
        <input type="checkbox" name="manifesto" className="mt-1 accent-[#d9b871]" required />
        <span>
          Li e aceito o <Link href="/manifesto" target="_blank" className="text-gold">manifesto xconscience</Link>: busco
          o conhecimento com a mente aberta, senso crítico e respeito às diferentes tradições.
        </span>
      </label>
      <Error state={state} />
      <button className="btn btn-primary w-full" disabled={pending}>{pending ? "Criando acesso…" : "Criar meu acesso"}</button>
      <p className="text-center text-sm text-mist">
        Já é membro? <Link href={`/entrar${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="text-gold">Entrar</Link>
      </p>
    </form>
  );
}
