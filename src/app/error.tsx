'use client';

import { useEffect } from 'react';
import { Button, ButtonLink } from '@/components/ui/button';

type ErrorPageProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

/** Página mostrada quando acontece um erro ao abrir uma tela. */
export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center px-6 py-16">
      <h1 className="font-serif text-4xl leading-tight font-semibold sm:text-5xl">
        Não foi possível abrir esta página.
      </h1>

      <p className="mt-4 max-w-prose text-lg leading-relaxed text-muted">
        Pode ter sido uma falha momentânea de conexão. Tente de novo em instantes.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={() => reset()}>Tentar de novo</Button>
        <ButtonLink href="/" variant="secondary">
          Ir para o início
        </ButtonLink>
      </div>
    </main>
  );
}
