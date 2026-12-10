'use client';

import { EditorContent, useEditor, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { FieldError } from '@/components/ui/field';
import { Icon } from '@/components/ui/icons';
import { Input } from '@/components/ui/input';
import { Modal } from '@/components/ui/modal';
import { isRichTextEmpty, safeLinkHref, sanitizeRichText, type RichTextDoc } from '@/lib/rich-text';
import { cn } from '@/lib/utils/cn';

type ToolbarButtonProps = {
  label: string;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  children: ReactNode;
};

/** Botão da barra de formatação. */
function ToolbarButton({ label, onClick, active, disabled, children }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      // Evita que o clique tire o cursor de dentro do texto.
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={cn(
        'grid h-9 min-w-9 place-items-center rounded-md px-2 text-[0.875rem] font-medium transition-colors',
        'disabled:cursor-not-allowed disabled:opacity-40',
        active ? 'bg-brand-soft text-brand' : 'text-muted hover:bg-brand-soft hover:text-ink',
      )}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span aria-hidden="true" className="mx-1 h-5 w-px bg-line" />;
}

type ToolbarProps = {
  editor: Editor;
  onLink: () => void;
};

/** Barra com os botões de formatação. */
function Toolbar({ editor, onLink }: ToolbarProps) {
  const chain = () => editor.chain().focus();

  return (
    <div
      role="toolbar"
      aria-label="Formatação do texto"
      className="flex flex-wrap items-center gap-0.5 border-b border-line bg-surface px-2 py-1.5"
    >
      <ToolbarButton
        label="Negrito"
        active={editor.isActive('bold')}
        onClick={() => chain().toggleBold().run()}
      >
        <Icon name="bold" size={17} />
      </ToolbarButton>
      <ToolbarButton
        label="Itálico"
        active={editor.isActive('italic')}
        onClick={() => chain().toggleItalic().run()}
      >
        <Icon name="italic" size={17} />
      </ToolbarButton>
      <ToolbarButton
        label="Sublinhado"
        active={editor.isActive('underline')}
        onClick={() => chain().toggleUnderline().run()}
      >
        <Icon name="underline" size={17} />
      </ToolbarButton>

      <Divider />

      <ToolbarButton
        label="Título"
        active={editor.isActive('heading', { level: 2 })}
        onClick={() => chain().toggleHeading({ level: 2 }).run()}
      >
        Título
      </ToolbarButton>
      <ToolbarButton
        label="Subtítulo"
        active={editor.isActive('heading', { level: 3 })}
        onClick={() => chain().toggleHeading({ level: 3 }).run()}
      >
        Subtítulo
      </ToolbarButton>

      <Divider />

      <ToolbarButton
        label="Lista com marcadores"
        active={editor.isActive('bulletList')}
        onClick={() => chain().toggleBulletList().run()}
      >
        <Icon name="list" size={17} />
      </ToolbarButton>
      <ToolbarButton
        label="Lista numerada"
        active={editor.isActive('orderedList')}
        onClick={() => chain().toggleOrderedList().run()}
      >
        <Icon name="list-ordered" size={17} />
      </ToolbarButton>
      <ToolbarButton
        label="Citação"
        active={editor.isActive('blockquote')}
        onClick={() => chain().toggleBlockquote().run()}
      >
        <Icon name="quote" size={17} />
      </ToolbarButton>
      <ToolbarButton label="Link" active={editor.isActive('link')} onClick={onLink}>
        <Icon name="link" size={17} />
      </ToolbarButton>

      <Divider />

      <ToolbarButton
        label="Desfazer"
        disabled={!editor.can().undo()}
        onClick={() => chain().undo().run()}
      >
        <Icon name="undo" size={17} />
      </ToolbarButton>
      <ToolbarButton
        label="Refazer"
        disabled={!editor.can().redo()}
        onClick={() => chain().redo().run()}
      >
        <Icon name="redo" size={17} />
      </ToolbarButton>
    </div>
  );
}

type RichTextEditorProps = {
  /** Nome do campo enviado com o formulário. Exemplo: description */
  name: string;
  label: string;
  hint?: string;
  /** Texto já salvo. Para um texto novo, use emptyRichText(). */
  initialValue: RichTextDoc;
  error?: string;
};

/**
 * Editor de texto formatado do painel.
 *
 * O texto é guardado como uma estrutura de blocos (não como HTML) e enviado
 * junto com o formulário no campo escondido "name". O servidor confere
 * essa estrutura de novo antes de gravar (veja src/lib/rich-text.ts), por isso
 * só existem aqui os recursos que o site sabe mostrar.
 */
export function RichTextEditor({ name, label, hint, initialValue, error }: RichTextEditorProps) {
  const labelId = useId();
  const linkInputId = useId();
  const [json, setJson] = useState(() => JSON.stringify(sanitizeRichText(initialValue)));
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkValue, setLinkValue] = useState('');
  const [linkError, setLinkError] = useState('');

  const editor = useEditor({
    // Necessário no Next.js: evita diferença entre o servidor e o navegador.
    immediatelyRender: false,
    // Necessário para os botões mostrarem se a formatação está ativa.
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        // O site não mostra estes recursos, então eles ficam desligados.
        code: false,
        codeBlock: false,
        horizontalRule: false,
        strike: false,
        link: { openOnClick: false, autolink: false, linkOnPaste: false },
      }),
    ],
    content: isRichTextEmpty(initialValue) ? '' : sanitizeRichText(initialValue),
    editorProps: {
      attributes: {
        class: 'editor-area texto-rico text-[1.1875rem] focus:outline-none',
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-labelledby': labelId,
      },
    },
    onUpdate: ({ editor: current }) => {
      setJson(JSON.stringify(current.getJSON()));
    },
  });

  function openLinkDialog() {
    if (!editor) return;
    const current = editor.getAttributes('link').href;
    setLinkValue(typeof current === 'string' ? current : '');
    setLinkError('');
    setLinkOpen(true);
  }

  function applyLink() {
    if (!editor) return;
    let address = linkValue.trim();

    // Campo vazio remove o link.
    if (address === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      setLinkOpen(false);
      return;
    }

    if (/^www\./i.test(address)) address = `https://${address}`;

    const href = safeLinkHref(address);
    if (!href) {
      setLinkError(
        'Use um endereço completo, começando com https://, ou uma página do site, como /livros.',
      );
      return;
    }

    if (editor.state.selection.empty && !editor.isActive('link')) {
      setLinkError('Selecione primeiro o trecho do texto que vai virar link.');
      return;
    }

    editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
    setLinkOpen(false);
  }

  function handleLinkKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // O Enter aplica o link. Sem isto, ele enviaria o formulário do livro inteiro.
    if (event.key === 'Enter') {
      event.preventDefault();
      applyLink();
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span id={labelId} className="text-sm font-medium text-ink">
        {label}
      </span>

      <input type="hidden" name={name} value={json} />

      <div
        className={cn(
          'overflow-hidden rounded-md border bg-paper transition-colors focus-within:border-brand',
          error ? 'border-danger' : 'border-line-strong',
        )}
      >
        {editor ? (
          <Toolbar editor={editor} onLink={openLinkDialog} />
        ) : (
          <div aria-hidden="true" className="h-[3.0625rem] border-b border-line bg-surface" />
        )}
        <EditorContent editor={editor} />
      </div>

      {hint && !error ? (
        <p className="text-[0.8125rem] leading-snug text-muted">{hint}</p>
      ) : null}
      {error ? <FieldError message={error} /> : null}

      <Modal
        open={linkOpen}
        onClose={() => setLinkOpen(false)}
        title="Adicionar link"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setLinkOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={applyLink}>Aplicar</Button>
          </>
        }
      >
        <div className="flex flex-col gap-1.5">
          <label htmlFor={linkInputId} className="text-sm font-medium text-ink">
            Endereço do link
          </label>
          <Input
            id={linkInputId}
            value={linkValue}
            onChange={(event) => {
              setLinkValue(event.currentTarget.value);
              setLinkError('');
            }}
            onKeyDown={handleLinkKeyDown}
            placeholder="https://"
            inputMode="url"
            autoComplete="off"
            invalid={Boolean(linkError)}
          />
          <p className="text-[0.8125rem] leading-snug text-muted">
            Selecione o texto antes de abrir esta janela. Deixe o campo em branco para remover um
            link existente.
          </p>
          {linkError ? <FieldError message={linkError} /> : null}
        </div>
      </Modal>
    </div>
  );
}
