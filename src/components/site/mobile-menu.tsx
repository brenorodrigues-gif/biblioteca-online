'use client';

import { useState } from 'react';
import { Icon } from '@/components/ui/icons';
import { Modal } from '@/components/ui/modal';
import { NavLinks } from './nav-links';
import { SearchForm } from './search-form';

/**
 * Menu para telas pequenas (celular e tablet).
 * O botão abre uma janela com a busca e os itens do menu.
 */
export function MobileMenu() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Abrir o menu"
        aria-haspopup="dialog"
        className="grid size-11 place-items-center rounded-full border border-ink/30 text-ink transition-colors hover:border-brand hover:text-brand lg:hidden"
      >
        <Icon name="menu" size={22} />
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title="Menu" size="sm">
        <SearchForm id="busca-menu" onSubmit={() => setOpen(false)} className="mb-5 md:hidden" />
        <nav aria-label="Principal">
          <NavLinks orientation="vertical" onNavigate={() => setOpen(false)} />
        </nav>
      </Modal>
    </>
  );
}
