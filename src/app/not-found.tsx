import Link from 'next/link';
import { ButtonLink } from '@/components/ui/button';
import { getSiteSettings } from '@/modules/settings/queries';

/** Página mostrada quando o endereço não existe. */
export default async function NotFound() {
  const settings = await getSiteSettings();

  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center px-6 py-16">
      <p>
        <Link href="/" className="font-serif text-lg font-semibold text-ink hover:underline">
          {settings.siteName}
        </Link>
      </p>

      <h1 className="mt-10 font-serif text-4xl leading-tight font-semibold sm:text-5xl">
        Esta página não está na estante.
      </h1>

      <p className="mt-4 max-w-prose text-lg leading-relaxed text-muted">
        O endereço pode ter mudado, ou o livro pode ter saído do catálogo.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/livros">Ver o catálogo</ButtonLink>
        <ButtonLink href="/" variant="secondary">
          Ir para o início
        </ButtonLink>
      </div>
    </main>
  );
}
