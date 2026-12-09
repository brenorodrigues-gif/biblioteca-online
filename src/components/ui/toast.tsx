'use client';

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/utils/cn';
import { Icon, type IconName } from './icons';

/**
 * Avisos rápidos no rodapé da tela: "Livro salvo.", "Não foi possível salvar."
 *
 * Uso, dentro de um componente do painel:
 *   const toast = useToast();
 *   toast.success('Livro salvo.');
 */

type ToastTone = 'success' | 'error' | 'info';

type ToastItem = {
  id: number;
  tone: ToastTone;
  message: string;
};

type ToastApi = {
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
};

const TONES: Record<ToastTone, { classes: string; icon: IconName }> = {
  success: { classes: 'border-success/30 bg-success-soft text-success', icon: 'check' },
  error: { classes: 'border-danger/30 bg-danger-soft text-danger', icon: 'alert' },
  info: { classes: 'border-line-strong bg-surface text-ink', icon: 'info' },
};

const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const push = useCallback(
    (tone: ToastTone, message: string) => {
      const id = nextId.current;
      nextId.current += 1;

      // Mantém no máximo quatro avisos na tela.
      setItems((current) => [...current.slice(-3), { id, tone, message }]);

      // Erros ficam mais tempo, para dar tempo de ler.
      window.setTimeout(() => dismiss(id), tone === 'error' ? 8000 : 5000);
    },
    [dismiss],
  );

  const api = useMemo<ToastApi>(
    () => ({
      success: (message) => push('success', message),
      error: (message) => push('error', message),
      info: (message) => push('info', message),
    }),
    [push],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}

      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4"
      >
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              'pointer-events-auto flex w-full max-w-md items-start gap-2.5 rounded-md border px-4 py-3 text-sm shadow-lg',
              TONES[item.tone].classes,
            )}
          >
            <Icon name={TONES[item.tone].icon} size={18} className="mt-px shrink-0" />
            <p className="flex-1 leading-snug">{item.message}</p>
            <button
              type="button"
              onClick={() => dismiss(item.id)}
              aria-label="Fechar aviso"
              className="-mr-1 rounded p-0.5 opacity-70 transition-opacity hover:opacity-100"
            >
              <Icon name="close" size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) {
    throw new Error('useToast só funciona dentro de <ToastProvider>.');
  }
  return api;
}
