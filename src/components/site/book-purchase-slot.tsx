/**
 * PONTO DE EXTENSÃO: botões de compra.
 *
 * Esta primeira versão da biblioteca NÃO vende livros, então este espaço é
 * invisível. Ele já está colocado no lugar certo da página do livro (logo
 * abaixo do botão de leitura), para que a venda possa ser acrescentada
 * depois sem refazer a página.
 *
 * Quando for incluir pagamentos, o caminho é:
 *  1. criar um módulo novo, por exemplo src/modules/payments/, com a
 *     integração (Mercado Pago ou outra);
 *  2. fazer este componente receber o livro, consultar o módulo e mostrar
 *     os botões de compra;
 *  3. nada mais na página do livro precisa mudar.
 *
 * Não existe checkout nem pagamento simulado nesta versão.
 */
export function BookPurchaseSlot() {
  return null;
}
