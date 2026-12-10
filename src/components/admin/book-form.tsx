'use client';

import Image from 'next/image';
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { useRouter } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icons';
import { Input, TextField } from '@/components/ui/input';
import { SelectField } from '@/components/ui/select';
import { TextAreaField } from '@/components/ui/textarea';
import {
  BOOK_IMAGE_KIND_LABELS,
  BUCKETS,
  GALLERY_MAX_IMAGES,
  IMAGE_RULES,
  SINGLE_IMAGE_KINDS,
  type BookImageKind,
} from '@/lib/constants';
import { bookImageUrl } from '@/lib/storage-url';
import { emptyRichText } from '@/lib/rich-text';
import { quickCreateAuthorAction } from '@/modules/authors/actions';
import type { AuthorOption } from '@/modules/authors/types';
import type { CategoryOption } from '@/modules/categories/types';
import { saveBookAction } from '@/modules/books/actions';
import type { Book } from '@/modules/books/types';
import { removeUploadedImages, uploadImage } from '@/modules/media/upload';
import { bookImagePath } from '@/modules/media/validation';
import { Spinner } from '@/components/ui/spinner';
import { BookPdfManager } from '@/components/admin/book-pdf-manager';
import { RichTextEditor } from '@/components/admin/rich-text-editor';
import type { BookPdfInfo } from '@/modules/books/digital-queries';

type EditableImage = {
  kind: BookImageKind;
  storagePath: string;
  url: string;
  altText: string;
  width: number | null;
  height: number | null;
};

type BookFormProps = {
  bookId: string;
  book: Book | null;
  authors: AuthorOption[];
  categories: CategoryOption[];
  digitalFile: BookPdfInfo | null;
  readerConfigured: boolean;
};

const SINGLE_IMAGE_LABELS = SINGLE_IMAGE_KINDS.map((kind) => ({
  kind,
  label: BOOK_IMAGE_KIND_LABELS[kind],
}));

/** Formulário completo de livro: conteúdo editorial, classificação, imagens e publicação. */
export function BookForm({ bookId, book, authors: initialAuthors, categories, digitalFile, readerConfigured }: BookFormProps) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(saveBookAction, null);
  const [authors, setAuthors] = useState(initialAuthors);
  const [selectedAuthorIds, setSelectedAuthorIds] = useState(book?.authors.map((author) => author.id) ?? []);
  const [newAuthorName, setNewAuthorName] = useState('');
  const [creatingAuthor, setCreatingAuthor] = useState(false);
  const [authorMessage, setAuthorMessage] = useState('');
  const [images, setImages] = useState<EditableImage[]>(
    book?.images.map((image) => ({
      kind: image.kind,
      storagePath: image.storagePath,
      url: image.url,
      altText: image.altText,
      width: image.width,
      height: image.height,
    })) ?? [],
  );
  const imagesRef = useRef(images);
  const uploadedPathsRef = useRef<string[]>([]);
  const [uploadingKind, setUploadingKind] = useState<BookImageKind | null>(null);
  const [uploadMessage, setUploadMessage] = useState('');

  const fieldErrors = state && !state.ok ? state.fieldErrors ?? {} : {};

  function replaceImages(next: EditableImage[]) {
    imagesRef.current = next;
    setImages(next);
  }

  useEffect(() => {
    return () => {
      if (uploadedPathsRef.current.length > 0) {
        void removeUploadedImages(BUCKETS.books, uploadedPathsRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!state?.ok || !state.data) return;

    // Os arquivos enviados nesta sessão agora pertencem ao registro salvo.
    uploadedPathsRef.current = [];

    if (state.data.id !== bookId) {
      router.replace(`/admin/livros/${state.data.id}`);
    } else {
      router.refresh();
    }
  }, [state, bookId, router]);

  // O envio é feito por aqui (e não por <form action>) para o formulário não
  // apagar o que foi digitado quando há um erro de validação.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => {
      formAction(formData);
    });
  }

  async function uploadFiles(kind: BookImageKind, files: File[]) {
    if (files.length === 0) return;

    if (kind === 'gallery' && imagesRef.current.filter((image) => image.kind === 'gallery').length + files.length > GALLERY_MAX_IMAGES) {
      setUploadMessage(`A galeria aceita até ${GALLERY_MAX_IMAGES} imagens.`);
      return;
    }

    setUploadMessage('');
    setUploadingKind(kind);

    for (const file of files) {
      const result = await uploadImage({
        bucket: BUCKETS.books,
        file,
        buildPath: (extension) => bookImagePath(bookId, kind, extension),
      });

      if (!result.ok) {
        setUploadMessage(result.message);
        continue;
      }

      const nextImage: EditableImage = {
        kind,
        storagePath: result.path,
        url: bookImageUrl(result.path) ?? '',
        altText: `${BOOK_IMAGE_KIND_LABELS[kind]} de ${book?.title || 'livro'}`,
        width: result.width,
        height: result.height,
      };

      if (kind === 'gallery') {
        replaceImages([...imagesRef.current, nextImage]);
      } else {
        const replaced = imagesRef.current.filter((image) => image.kind === kind);
        const replacedTemporary = replaced
          .map((image) => image.storagePath)
          .filter((path) => uploadedPathsRef.current.includes(path));

        if (replacedTemporary.length > 0) {
          uploadedPathsRef.current = uploadedPathsRef.current.filter(
            (path) => !replacedTemporary.includes(path),
          );
          void removeUploadedImages(BUCKETS.books, replacedTemporary);
        }

        replaceImages([
          ...imagesRef.current.filter((image) => image.kind !== kind),
          nextImage,
        ]);
      }

      uploadedPathsRef.current.push(result.path);
    }

    setUploadingKind(null);
  }

  function handleFileSelection(kind: BookImageKind, event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = '';
    void uploadFiles(kind, files);
  }

  function removeImage(path: string) {
    const wasUploadedNow = uploadedPathsRef.current.includes(path);
    if (wasUploadedNow) {
      uploadedPathsRef.current = uploadedPathsRef.current.filter((item) => item !== path);
      void removeUploadedImages(BUCKETS.books, [path]);
    }
    replaceImages(imagesRef.current.filter((image) => image.storagePath !== path));
  }

  function updateAltText(path: string, altText: string) {
    replaceImages(
      imagesRef.current.map((image) =>
        image.storagePath === path ? { ...image, altText } : image,
      ),
    );
  }

  async function createAuthor() {
    const name = newAuthorName.trim();
    if (!name) return;

    setCreatingAuthor(true);
    setAuthorMessage('');
    const result = await quickCreateAuthorAction(name);
    setCreatingAuthor(false);

    if (!result.ok || !result.data) {
      setAuthorMessage(result.ok ? 'Não foi possível selecionar o autor.' : result.message);
      return;
    }

    setAuthors((current) =>
      current.some((author) => author.id === result.data?.id)
        ? current
        : [...current, result.data as AuthorOption].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
    );
    setSelectedAuthorIds((current) =>
      current.includes(result.data!.id) ? current : [...current, result.data!.id],
    );
    setNewAuthorName('');
    setAuthorMessage(result.message ?? 'Autor adicionado ao livro.');
  }

  function toggleAuthor(authorId: string) {
    setSelectedAuthorIds((current) =>
      current.includes(authorId)
        ? current.filter((id) => id !== authorId)
        : [...current, authorId],
    );
  }

  const galleryImages = images.filter((image) => image.kind === 'gallery');

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <input type="hidden" name="id" value={bookId} />
      <input type="hidden" name="authorIds" value={JSON.stringify(selectedAuthorIds)} />
      <input
        type="hidden"
        name="images"
        value={JSON.stringify(
          images.map(({ kind, storagePath, altText, width, height }) => ({
            kind,
            storagePath,
            altText,
            width,
            height,
          })),
        )}
      />
      <input type="hidden" name="extraInfo" value={JSON.stringify(book?.extraInfo ?? [])} />

      {state && !state.ok ? (
        <div role="alert" className="rounded-md border border-danger/35 bg-danger-soft p-4 text-sm text-danger">
          <p className="font-semibold">{state.message}</p>
          {Object.keys(fieldErrors).length > 0 ? (
            <ul className="mt-2 list-inside list-disc space-y-1">
              {Object.entries(fieldErrors).map(([field, message]) => (
                <li key={field}>{message}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {state?.ok && state.message ? (
        <div role="status" className="rounded-md border border-success/35 bg-success-soft p-3 text-sm text-success">
          {state.message}
        </div>
      ) : null}

      <section className="rounded-lg border border-line bg-surface p-4 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-semibold text-ink">Informações principais</h2>
            <p className="mt-1 text-sm text-muted">Os campos com asterisco são obrigatórios.</p>
          </div>
          <Badge tone={book?.status === 'published' ? 'success' : 'warning'}>
            {book?.status === 'published' ? 'Publicado' : 'Rascunho'}
          </Badge>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <TextField
            name="title"
            label="Título"
            required
            autoComplete="off"
            defaultValue={book?.title ?? ''}
            placeholder="Nome do livro"
            error={fieldErrors.title}
            fieldClassName="md:col-span-2"
          />
          <TextField
            name="subtitle"
            label="Subtítulo"
            defaultValue={book?.subtitle ?? ''}
            placeholder="Subtítulo, se houver"
            error={fieldErrors.subtitle}
          />
          <TextField
            name="slug"
            label="Endereço do livro (slug)"
            defaultValue={book?.slug ?? ''}
            placeholder="Gerado automaticamente pelo título"
            hint="Pode deixar em branco para gerar automaticamente."
            error={fieldErrors.slug}
          />
          <TextAreaField
            name="synopsis"
            label="Sinopse"
            rows={4}
            defaultValue={book?.synopsis ?? ''}
            placeholder="Uma apresentação curta do livro..."
            error={fieldErrors.synopsis}
            fieldClassName="md:col-span-2"
          />
          <SelectField
            name="categoryId"
            label="Categoria"
            options={categories.map((category) => ({ value: category.id, label: category.name }))}
            placeholder="Sem categoria"
            defaultValue={book?.category?.id ?? ''}
            error={fieldErrors.categoryId}
          />
          <TextField
            name="genre"
            label="Gênero literário"
            defaultValue={book?.genre ?? ''}
            placeholder="Ex.: Fantasia, romance, mistério"
            error={fieldErrors.genre}
          />
        </div>
      </section>

      <section className="rounded-lg border border-line bg-surface p-4 sm:p-6">
        <div className="mb-5">
          <h2 className="font-serif text-xl font-semibold text-ink">Autores</h2>
          <p className="mt-1 text-sm text-muted">Selecione um ou mais autores relacionados ao livro.</p>
        </div>
        {authors.length > 0 ? (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {authors.map((author) => (
              <label key={author.id} className="flex cursor-pointer items-center gap-2 rounded-md border border-line px-3 py-2.5 text-sm transition-colors hover:border-brand">
                <input
                  type="checkbox"
                  checked={selectedAuthorIds.includes(author.id)}
                  onChange={() => toggleAuthor(author.id)}
                  className="size-4 accent-[var(--brand)]"
                />
                <span className="min-w-0 truncate text-ink">{author.name}</span>
              </label>
            ))}
          </div>
        ) : (
          <p className="rounded-md border border-dashed border-line-strong p-4 text-sm text-muted">
            Ainda não há autores cadastrados. Você pode criar o primeiro logo abaixo.
          </p>
        )}
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Input
            value={newAuthorName}
            onChange={(event) => setNewAuthorName(event.currentTarget.value)}
            onKeyDown={(event) => {
              // O Enter cria o autor. Sem isto, ele enviaria o formulário do livro inteiro.
              if (event.key === 'Enter') {
                event.preventDefault();
                void createAuthor();
              }
            }}
            placeholder="Nome de um novo autor"
            aria-label="Nome de um novo autor"
            maxLength={160}
          />
          <Button type="button" variant="secondary" disabled={creatingAuthor || !newAuthorName.trim()} onClick={createAuthor}>
            {creatingAuthor ? <Spinner size={16} /> : <Icon name="plus" size={16} />}
            Adicionar autor
          </Button>
        </div>
        {authorMessage ? <p role="status" className="mt-2 text-xs text-muted">{authorMessage}</p> : null}
        {fieldErrors.authorIds ? <p className="mt-2 text-xs text-danger">{fieldErrors.authorIds}</p> : null}
      </section>

      <section className="rounded-lg border border-line bg-surface p-4 sm:p-6">
        <div className="mb-5">
          <h2 className="font-serif text-xl font-semibold text-ink">Dados editoriais</h2>
          <p className="mt-1 text-sm text-muted">Informações que ajudam a identificar e apresentar a edição.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <TextField name="publisher" label="Editora" defaultValue={book?.publisher ?? ''} error={fieldErrors.publisher} />
          <TextField name="publicationYear" label="Ano de publicação" type="number" min={1000} max={2200} defaultValue={book?.publicationYear?.toString() ?? ''} error={fieldErrors.publicationYear} />
          <TextField name="pageCount" label="Número de páginas" type="number" min={1} max={100000} defaultValue={book?.pageCount?.toString() ?? ''} error={fieldErrors.pageCount} />
          <TextField name="language" label="Idioma" defaultValue={book?.language ?? ''} placeholder="Ex.: Português" error={fieldErrors.language} />
          <TextField name="format" label="Formato" defaultValue={book?.format ?? ''} placeholder="Ex.: Brochura, capa dura" error={fieldErrors.format} />
          <TextField name="isbn" label="ISBN" defaultValue={book?.isbn ?? ''} error={fieldErrors.isbn} />
          <TextField name="edition" label="Edição" defaultValue={book?.edition ?? ''} placeholder="Ex.: 1ª edição" error={fieldErrors.edition} />
          <TextField name="dimensions" label="Dimensões" defaultValue={book?.dimensions ?? ''} placeholder="Ex.: 16 × 23 cm" error={fieldErrors.dimensions} />
        </div>
      </section>

      <section className="rounded-lg border border-line bg-surface p-4 sm:p-6">
        <div className="mb-5">
          <h2 className="font-serif text-xl font-semibold text-ink">Descrição completa</h2>
          <p className="mt-1 text-sm text-muted">
            Aparece na página individual do livro. Selecione um trecho e use os botões para
            formatar: negrito, título, lista, link.
          </p>
        </div>
        <RichTextEditor
          name="description"
          label="Descrição"
          initialValue={book?.description ?? emptyRichText()}
          error={fieldErrors.description}
        />
      </section>

      <section className="rounded-lg border border-line bg-surface p-4 sm:p-6">
        <div className="mb-5 flex flex-col gap-1">
          <h2 className="font-serif text-xl font-semibold text-ink">Imagens do livro</h2>
          <p className="text-sm text-muted">Envie JPG, PNG ou WebP de até 25 MB. O sistema reduz e otimiza as imagens antes de enviá-las ao Supabase.</p>
        </div>

        {uploadMessage ? (
          <p role="alert" className="mb-4 rounded-md border border-danger/35 bg-danger-soft p-3 text-sm text-danger">{uploadMessage}</p>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SINGLE_IMAGE_LABELS.map(({ kind, label }) => {
            const image = images.find((item) => item.kind === kind);
            const inputId = `imagem-${kind}`;
            return (
              <div key={kind} className="rounded-md border border-line p-3">
                <p className="mb-3 text-sm font-medium text-ink">{label}</p>
                {image ? (
                  <div className="mb-3 flex items-start gap-3">
                    <div className="relative h-32 w-24 shrink-0 overflow-hidden rounded border border-line bg-paper">
                      {image.url ? <Image src={image.url} alt={image.altText} fill sizes="96px" className="object-cover" /> : null}
                    </div>
                    <div className="min-w-0 flex-1 space-y-2">
                      <label className="block text-xs text-muted" htmlFor={`${inputId}-alt`}>Texto alternativo</label>
                      <input
                        id={`${inputId}-alt`}
                        value={image.altText}
                        onChange={(event) => updateAltText(image.storagePath, event.currentTarget.value)}
                        maxLength={200}
                        className="h-9 w-full rounded-md border border-line-strong bg-paper px-2 text-xs text-ink focus:border-brand focus:outline-none"
                      />
                      <button type="button" onClick={() => removeImage(image.storagePath)} className="inline-flex items-center gap-1 text-xs text-danger hover:underline">
                        <Icon name="trash" size={13} /> Remover imagem
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="mb-3 grid h-32 place-items-center rounded border border-dashed border-line-strong bg-paper text-muted">
                    <div className="text-center">
                      <Icon name="image" size={24} className="mx-auto mb-1" />
                      <span className="text-xs">Nenhuma imagem</span>
                    </div>
                  </div>
                )}
                <label htmlFor={inputId} className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-line-strong px-3 text-sm text-ink transition-colors hover:border-brand hover:text-brand">
                  {uploadingKind === kind ? <Spinner size={15} /> : <Icon name="upload" size={15} />}
                  {image ? 'Trocar imagem' : 'Enviar imagem'}
                  <input id={inputId} type="file" accept={IMAGE_RULES.acceptAttribute} className="sr-only" disabled={uploadingKind !== null || pending} onChange={(event) => handleFileSelection(kind, event)} />
                </label>
              </div>
            );
          })}
        </div>

        <div className="mt-6 border-t border-line pt-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-medium text-ink">Galeria adicional</h3>
              <p className="mt-1 text-xs text-muted">Imagens internas, detalhes ou outras fotos do exemplar.</p>
            </div>
            <Badge tone="neutral">{galleryImages.length}/{GALLERY_MAX_IMAGES}</Badge>
          </div>
          {galleryImages.length > 0 ? (
            <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {galleryImages.map((image) => (
                <div key={image.storagePath} className="rounded-md border border-line p-2">
                  <div className="relative aspect-[4/3] overflow-hidden rounded bg-paper">
                    {image.url ? <Image src={image.url} alt={image.altText} fill sizes="220px" className="object-cover" /> : null}
                  </div>
                  <input
                    aria-label="Texto alternativo da imagem da galeria"
                    value={image.altText}
                    onChange={(event) => updateAltText(image.storagePath, event.currentTarget.value)}
                    maxLength={200}
                    className="mt-2 h-9 w-full rounded-md border border-line-strong bg-paper px-2 text-xs text-ink focus:border-brand focus:outline-none"
                  />
                  <button type="button" onClick={() => removeImage(image.storagePath)} className="mt-2 inline-flex items-center gap-1 text-xs text-danger hover:underline">
                    <Icon name="trash" size={13} /> Remover
                  </button>
                </div>
              ))}
            </div>
          ) : null}
          <label htmlFor="imagem-galeria" className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-full border border-line-strong px-5 text-sm text-ink transition-colors hover:border-brand hover:text-brand">
            {uploadingKind === 'gallery' ? <Spinner size={16} /> : <Icon name="plus" size={16} />}
            Adicionar imagens à galeria
            <input
              id="imagem-galeria"
              type="file"
              multiple
              accept={IMAGE_RULES.acceptAttribute}
              className="sr-only"
              disabled={uploadingKind !== null || pending || galleryImages.length >= GALLERY_MAX_IMAGES}
              onChange={(event) => handleFileSelection('gallery', event)}
            />
          </label>
        </div>
      </section>

      <BookPdfManager
        bookId={bookId}
        bookSlug={book?.slug ?? ''}
        initialFile={digitalFile}
        readerConfigured={readerConfigured}
        bookPublished={book?.status === 'published'}
        enabled={Boolean(book)}
        disabled={pending}
      />

      <section className="rounded-lg border border-line bg-surface p-4 sm:p-6">
        <div className="mb-5">
          <h2 className="font-serif text-xl font-semibold text-ink">Publicação e organização</h2>
          <p className="mt-1 text-sm text-muted">Defina a situação e a posição do livro nas vitrines.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <SelectField
            name="status"
            label="Situação do livro"
            options={[
              { value: 'draft', label: 'Rascunho — não aparece no catálogo' },
              { value: 'published', label: 'Publicado — visível no catálogo' },
            ]}
            defaultValue={book?.status ?? 'draft'}
            error={fieldErrors.status}
          />
          <div className="flex flex-col gap-3 rounded-md border border-line px-4 py-3">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
              <input type="checkbox" name="isFeatured" defaultChecked={book?.isFeatured ?? false} className="size-4 accent-[var(--brand)]" />
              <Icon name="star" size={16} className="text-brand" /> Exibir como destaque na página inicial
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-ink">
              <input type="checkbox" name="isNewRelease" defaultChecked={book?.isNewRelease ?? false} className="size-4 accent-[var(--brand)]" />
              <Icon name="book" size={16} className="text-brand" /> Marcar como lançamento
            </label>
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-line bg-surface p-4 sm:p-6">
        <div className="mb-5">
          <h2 className="font-serif text-xl font-semibold text-ink">Mecanismos de busca (SEO)</h2>
          <p className="mt-1 text-sm text-muted">Opcional. Quando vazio, o site usa o título e a sinopse do livro.</p>
        </div>
        <div className="grid gap-4">
          <TextField name="seoTitle" label="Título para buscadores" defaultValue={book?.seoTitle ?? ''} maxLength={70} error={fieldErrors.seoTitle} />
          <TextAreaField name="seoDescription" label="Descrição para buscadores" defaultValue={book?.seoDescription ?? ''} rows={3} maxLength={200} error={fieldErrors.seoDescription} />
        </div>
      </section>

      <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line-strong bg-paper/95 p-3 shadow-xl backdrop-blur">
        <p className="hidden text-xs text-muted sm:block">{book ? 'As alterações só aparecem no site depois de salvar.' : 'O livro será criado com o status selecionado.'}</p>
        <div className="ml-auto flex flex-wrap justify-end gap-2">
          <Button type="button" variant="secondary" disabled={pending || uploadingKind !== null} onClick={() => router.push('/admin/livros')}>
            Cancelar
          </Button>
          <Button type="submit" disabled={pending || uploadingKind !== null}>
            {pending ? <Spinner size={16} /> : <Icon name="check" size={16} />}
            {pending ? 'Salvando...' : 'Salvar livro'}
          </Button>
        </div>
      </div>
      {uploadingKind ? (
        <p role="status" className="text-right text-xs text-muted">Enviando: {BOOK_IMAGE_KIND_LABELS[uploadingKind]}...</p>
      ) : null}
    </form>
  );
}
