import type { ReactNode } from 'react';

/** Moldura independente para o leitor: ocupa a tela sem o cabecalho do catalogo. */
export default function ReaderLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-dvh bg-paper text-ink">{children}</div>;
}
