'use client';

type GlobalErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

/**
 * Último recurso: aparece quando o erro acontece na própria moldura do site.
 * Não depende das fontes nem dos estilos do projeto, por isso os estilos
 * ficam escritos aqui mesmo.
 */
export default function GlobalError({ reset }: GlobalErrorProps) {
  return (
    <html lang="pt-BR">
      <body
        style={{
          margin: 0,
          fontFamily: 'Georgia, "Times New Roman", serif',
          background: '#0b0a11',
          color: '#f1eadf',
        }}
      >
        <main style={{ maxWidth: '36rem', margin: '0 auto', padding: '5rem 1.5rem' }}>
          <h1 style={{ fontSize: '2rem', lineHeight: 1.2, margin: 0, fontWeight: 500 }}>
            O site encontrou um problema.
          </h1>

          <p style={{ marginTop: '1rem', fontSize: '1.125rem', lineHeight: 1.6, color: '#a7a0ab' }}>
            Tente de novo em instantes. Se o problema continuar, volte mais tarde.
          </p>

          <button
            type="button"
            onClick={() => reset()}
            style={{
              marginTop: '2rem',
              height: '2.75rem',
              padding: '0 1.5rem',
              border: '1px solid #c9a66b',
              borderRadius: '999px',
              background: 'transparent',
              color: '#f1eadf',
              fontFamily: 'inherit',
              fontSize: '1.0625rem',
              cursor: 'pointer',
            }}
          >
            Tentar de novo
          </button>
        </main>
      </body>
    </html>
  );
}
