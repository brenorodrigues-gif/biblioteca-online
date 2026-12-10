/**
 * Texto formatado: descrição completa dos livros e páginas institucionais.
 *
 * O editor do painel NÃO guarda HTML. Ele guarda uma estrutura de blocos
 * (parágrafo, título, lista, citação) em formato JSON. O site desenha apenas
 * os tipos de bloco conhecidos, então nenhum código malicioso consegue
 * entrar por um campo de texto.
 */

export type RichTextMark = {
  type: string;
  attrs?: Record<string, unknown>;
};

export type RichTextNode = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: RichTextNode[];
  text?: string;
  marks?: RichTextMark[];
};

export type RichTextDoc = {
  type: 'doc';
  content: RichTextNode[];
};

/** Blocos aceitos no primeiro nível do texto. */
const TOP_LEVEL_TYPES = new Set(['paragraph', 'heading', 'bulletList', 'orderedList', 'blockquote']);

/** Blocos que podem conter outros blocos ou texto. */
const CONTAINER_TYPES = new Set([
  'paragraph',
  'heading',
  'bulletList',
  'orderedList',
  'listItem',
  'blockquote',
]);

/** Blocos que apenas guardam outros blocos (não têm texto próprio). */
const WRAPPER_TYPES = new Set(['bulletList', 'orderedList', 'listItem', 'blockquote']);

/** Formatações simples aceitas dentro do texto. */
const SIMPLE_MARK_TYPES = new Set(['bold', 'italic', 'underline']);

const MAX_DEPTH = 10;
const MAX_NODES = 6000;
const MAX_CHARACTERS = 200000;

type Budget = { nodes: number; characters: number };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Texto vazio, no formato que o editor entende. */
export function emptyRichText(): RichTextDoc {
  return { type: 'doc', content: [] };
}

/**
 * Aceita apenas links seguros: páginas do próprio site, endereços http(s),
 * e-mail e telefone. Qualquer outra coisa é descartada.
 */
export function safeLinkHref(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const href = value.trim();
  if (href.length === 0 || href.length > 2000) return null;
  if (href.startsWith('/') && !href.startsWith('//')) return href;
  if (/^(https?:|mailto:|tel:)/i.test(href)) return href;
  return null;
}

function sanitizeMarks(raw: unknown): RichTextMark[] {
  if (!Array.isArray(raw)) return [];
  const marks: RichTextMark[] = [];

  for (const mark of raw) {
    if (!isRecord(mark) || typeof mark.type !== 'string') continue;

    if (SIMPLE_MARK_TYPES.has(mark.type)) {
      marks.push({ type: mark.type });
      continue;
    }

    if (mark.type === 'link') {
      const href = isRecord(mark.attrs) ? safeLinkHref(mark.attrs.href) : null;
      if (href) marks.push({ type: 'link', attrs: { href } });
    }
  }

  return marks;
}

function sanitizeNode(raw: unknown, depth: number, budget: Budget): RichTextNode | null {
  if (!isRecord(raw) || typeof raw.type !== 'string') return null;
  if (depth > MAX_DEPTH || budget.nodes >= MAX_NODES) return null;
  budget.nodes += 1;

  if (raw.type === 'text') {
    if (typeof raw.text !== 'string' || raw.text.length === 0) return null;
    const remaining = MAX_CHARACTERS - budget.characters;
    if (remaining <= 0) return null;
    const text = raw.text.slice(0, remaining);
    budget.characters += text.length;
    const marks = sanitizeMarks(raw.marks);
    return marks.length > 0 ? { type: 'text', text, marks } : { type: 'text', text };
  }

  if (raw.type === 'hardBreak') return { type: 'hardBreak' };

  if (!CONTAINER_TYPES.has(raw.type)) return null;

  const content = sanitizeChildren(raw.content, depth + 1, budget);

  if (raw.type === 'heading') {
    const level = isRecord(raw.attrs) && raw.attrs.level === 3 ? 3 : 2;
    return { type: 'heading', attrs: { level }, content };
  }

  return { type: raw.type, content };
}

function sanitizeChildren(raw: unknown, depth: number, budget: Budget): RichTextNode[] {
  if (!Array.isArray(raw)) return [];
  const nodes: RichTextNode[] = [];
  for (const child of raw) {
    const node = sanitizeNode(child, depth, budget);
    if (node) nodes.push(node);
  }
  return nodes;
}

/** Transforma texto simples em parágrafos. Uma linha em branco separa parágrafos. */
export function plainTextToRichText(text: string): RichTextDoc {
  const paragraphs = text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.replace(/\s*\n\s*/g, ' ').trim())
    .filter((paragraph) => paragraph.length > 0);

  return {
    type: 'doc',
    content: paragraphs.map((paragraph) => ({
      type: 'paragraph',
      content: [{ type: 'text', text: paragraph }],
    })),
  };
}

/**
 * Limpa um texto formatado: mantém só os blocos e as formatações permitidos.
 * Roda no servidor antes de gravar e de novo antes de exibir.
 */
export function sanitizeRichText(input: unknown): RichTextDoc {
  if (typeof input === 'string') return plainTextToRichText(input);
  if (!isRecord(input) || input.type !== 'doc') return emptyRichText();

  const budget: Budget = { nodes: 0, characters: 0 };
  const content = sanitizeChildren(input.content, 1, budget).filter((node) =>
    TOP_LEVEL_TYPES.has(node.type),
  );

  return { type: 'doc', content };
}

/**
 * Lê o valor enviado por um formulário.
 * O editor envia JSON em forma de texto; um campo comum envia texto simples.
 */
export function parseRichTextInput(value: unknown): RichTextDoc {
  if (typeof value !== 'string') return sanitizeRichText(value);

  const trimmed = value.trim();
  if (trimmed.startsWith('{')) {
    try {
      return sanitizeRichText(JSON.parse(trimmed));
    } catch {
      // Não era JSON: segue como texto simples.
    }
  }
  return plainTextToRichText(value);
}

/**
 * Extrai o texto sem formatação.
 *
 * Cada bloco (parágrafo, título, item de lista, citação) vira um parágrafo,
 * separado do seguinte por uma linha em branco. É o formato que o campo de
 * descrição do painel mostra e que plainTextToRichText lê de volta, então
 * editar e salvar um livro não junta mais os parágrafos.
 */
export function richTextToPlainText(doc: RichTextDoc | null | undefined): string {
  if (!doc || !Array.isArray(doc.content)) return '';

  const blocks: string[] = [];

  const inlineText = (node: RichTextNode): string => {
    if (node.type === 'text') return node.text ?? '';
    if (node.type === 'hardBreak') return ' ';
    return (node.content ?? []).map((child) => inlineText(child)).join('');
  };

  const visit = (node: RichTextNode): void => {
    if (WRAPPER_TYPES.has(node.type)) {
      (node.content ?? []).forEach(visit);
      return;
    }

    const text = inlineText(node).replace(/\s+/g, ' ').trim();
    if (text.length > 0) blocks.push(text);
  };

  doc.content.forEach(visit);
  return blocks.join('\n\n');
}

/** Texto em uma linha só, sem quebras. Use em resumos e descrições de buscadores. */
export function richTextToSingleLine(doc: RichTextDoc | null | undefined): string {
  return richTextToPlainText(doc).replace(/\s+/g, ' ').trim();
}

export function isRichTextEmpty(doc: RichTextDoc | null | undefined): boolean {
  return richTextToPlainText(doc).length === 0;
}
