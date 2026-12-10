'use client';

import { useActionState } from 'react';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { signInAction } from '@/modules/auth/actions';

/** Formulário de entrada ligado à ação de autenticação já existente. */
export function AdminLoginForm() {
  const [state, formAction, pending] = useActionState(signInAction, null);
  const errors = state && !state.ok ? (state.fieldErrors ?? {}) : {};

  return (
    <form action={formAction} className="space-y-5">
      {state && !state.ok ? (
        <div
          role="alert"
          className="rounded-md border border-danger/40 bg-danger-soft px-3 py-2.5 text-sm leading-relaxed text-danger"
        >
          {state.message}
        </div>
      ) : null}

      <TextField
        name="email"
        label="E-mail"
        type="email"
        placeholder="seu@email.com"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        required
        error={errors.email}
      />

      <TextField
        name="password"
        label="Senha"
        type="password"
        placeholder="Digite sua senha"
        autoComplete="current-password"
        required
        error={errors.password}
      />

      <Button type="submit" disabled={pending} className="w-full">
        {pending ? <Spinner size={17} /> : null}
        {pending ? 'Verificando acesso...' : 'Entrar no painel'}
      </Button>
      <p className="text-center text-xs leading-relaxed text-muted">
        O acesso é validado pelo Supabase e pela lista de administradores cadastrados no banco.
      </p>
    </form>
  );
}
