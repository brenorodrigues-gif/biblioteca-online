import type { ReactNode } from 'react';

/** Identidade visual comum às telas administrativas, separada do tema público. */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="tema-painel min-h-screen bg-paper font-sans text-ink">
      {children}
    </div>
  );
}
