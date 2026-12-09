import { revalidatePath } from 'next/cache';

/**
 * Renova todas as páginas públicas do site.
 *
 * As páginas públicas ficam em cache para abrir rápido. Sempre que o painel
 * grava alguma coisa (livro, categoria, autor, página ou configuração), esta
 * função é chamada e a próxima visita já recebe o conteúdo novo.
 * Nenhuma nova publicação na Vercel é necessária.
 */
export function revalidatePublicSite(): void {
  revalidatePath('/', 'layout');
}
