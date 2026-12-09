import { Fragment, type ReactNode } from 'react';
import {
  isRichTextEmpty,
  safeLinkHref,
  type RichTextDoc,
  type RichTextMark,
  type RichTextNode,
} from '@/lib/rich-text';
import { cn } from '@/lib/utils/cn';

/**
 * Mostra um texto formatado (descrição de livro ou página institucional).
 *
 * O texto vem do banco como uma estrutura de blocos, não como HTML.
 * Aqui cada bloco conhecido vira um elemento da página; o que não for
 * conhecido é ignorado. Por isso nenhum código malicioso consegue aparecer.
 */

function applyMarks(text: string, marks: RichTextMark[] | undefined): ReactNode {
  let node: ReactNode = text;

  for (const mark of marks ?? []) {
    if (mark.type === 'bold') {
      node = <strong>{node}</strong>;
    } else if (mark.type === 'italic') {
      node = <em>{node}</em>;
    } else if (mark.type === 'underline') {
      node = <u>{node}</u>;
    } else if (mark.type === 'link') {
      const href = safeLinkHref(mark.attrs?.href);
      if (href) {
        node = /^https?:/i.test(href) ? (
          <a href={href} target="_blank" rel="noopener noreferrer">
            {node}
          </a>
        ) : (
          <a href={href}>{node}</a>
        );
      }
    }
  }

  return node;
}

function renderNode(node: RichTextNode, key: string): ReactNode {
  if (node.type === 'text') {
    return <Fragment key={key}>{applyMarks(node.text ?? '', node.marks)}</Fragment>;
  }

  if (node.type === 'hardBreak') return <br key={key} />;

  const children = (node.content ?? []).map((child, index) => renderNode(child, `${key}-${index}`));

  switch (node.type) {
    case 'paragraph':
      return <p key={key}>{children}</p>;
    case 'heading':
      return node.attrs?.level === 3 ? <h3 key={key}>{children}</h3> : <h2 key={key}>{children}</h2>;
    case 'bulletList':
      return <ul key={key}>{children}</ul>;
    case 'orderedList':
      return <ol key={key}>{children}</ol>;
    case 'listItem':
      return <li key={key}>{children}</li>;
    case 'blockquote':
      return <blockquote key={key}>{children}</blockquote>;
    default:
      return null;
  }
}

type RichTextViewProps = {
  doc: RichTextDoc;
  className?: string;
};

export function RichTextView({ doc, className }: RichTextViewProps) {
  if (isRichTextEmpty(doc)) return null;

  return (
    <div className={cn('texto-rico', className)}>
      {doc.content.map((node, index) => renderNode(node, `bloco-${index}`))}
    </div>
  );
}
