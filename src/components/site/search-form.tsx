import Form from 'next/form';
import { Icon } from '@/components/ui/icons';
import { cn } from '@/lib/utils/cn';

type SearchFormProps = {
  /** Identificador do campo. Precisa ser diferente quando há duas buscas na página. */
  id?: string;
  defaultValue?: string;
  className?: string;
  /** md: cabeçalho e menu. lg: abertura do catálogo. */
  size?: 'md' | 'lg';
  /** Chamado ao enviar. Usado para fechar o menu do celular. */
  onSubmit?: () => void;
};

/**
 * Campo de busca em formato de pílula, com a lupa à esquerda.
 * Ao enviar, abre o catálogo já filtrado: /livros?q=texto
 */
export function SearchForm({
  id = 'busca',
  defaultValue = '',
  className,
  size = 'md',
  onSubmit,
}: SearchFormProps) {
  return (
    <Form action="/livros" role="search" onSubmit={onSubmit} className={cn('relative', className)}>
      <label htmlFor={id} className="sr-only">
        Buscar livros por título ou autor
      </label>

      <input
        id={id}
        type="search"
        name="q"
        defaultValue={defaultValue}
        placeholder="Buscar livros..."
        autoComplete="off"
        className={cn(
          'peer w-full rounded-full border border-ink/40 bg-transparent pr-4 pl-12 text-ink',
          size === 'lg' ? 'h-[3.25rem] text-[1.0625rem]' : 'h-11 text-[1rem]',
          'transition-colors placeholder:text-ink/45 hover:border-ink/65',
          'focus:border-brand focus:ring-2 focus:ring-brand/30 focus:outline-none',
        )}
      />

      {/* A lupa vem depois do campo para ficar sempre por cima dele. */}
      <Icon
        name="search"
        size={19}
        className="pointer-events-none absolute top-1/2 left-4 z-10 -translate-y-1/2 text-ink/90 transition-colors peer-focus:text-brand"
      />
    </Form>
  );
}
