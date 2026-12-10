'use client';

import { useId } from 'react';
import { controlClasses, FieldError } from '@/components/ui/field';
import { hexOrDefault, isHexColor, readableTextColor } from '@/lib/utils/color';

type ColorFieldProps = {
  /** Nome do campo enviado com o formulário. Exemplo: colorBrand */
  name: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  /** Cor usada na amostra enquanto o texto digitado não for uma cor válida. */
  fallback: string;
  error?: string;
};

/** Escolha de cor: amostra clicável (paleta do navegador) e o código da cor. */
export function ColorField({ name, label, hint, value, onChange, fallback, error }: ColorFieldProps) {
  const id = useId();
  const valid = isHexColor(value);
  const swatch = hexOrDefault(value, fallback);
  const message = !valid ? 'Use o formato #rrggbb. Exemplo: #c9a66b' : error;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>

      <div className="flex items-center gap-3">
        <input
          type="color"
          aria-label={`Escolher na paleta: ${label}`}
          value={swatch}
          onChange={(event) => onChange(event.currentTarget.value)}
          className="h-11 w-14 shrink-0 cursor-pointer rounded-md border border-line-strong bg-transparent p-1"
        />
        <input
          id={id}
          name={name}
          value={value}
          onChange={(event) => onChange(event.currentTarget.value)}
          maxLength={7}
          spellCheck={false}
          autoComplete="off"
          aria-invalid={!valid || undefined}
          className={controlClasses(!valid || Boolean(error), 'h-11 font-mono uppercase')}
        />
      </div>

      {hint && !message ? <p className="text-[0.8125rem] leading-snug text-muted">{hint}</p> : null}
      {message ? <FieldError message={message} /> : null}
    </div>
  );
}

type ThemePreviewProps = {
  brand: string;
  accent: string;
  paper: string;
};

/** Amostra de como o site fica com as cores escolhidas. Atualiza enquanto você escolhe. */
export function ThemePreview({ brand, accent, paper }: ThemePreviewProps) {
  const safeBrand = hexOrDefault(brand, '#c9a66b');
  const safeAccent = hexOrDefault(accent, '#7d62a8');
  const safePaper = hexOrDefault(paper, '#0b0a11');
  const ink = readableTextColor(safePaper);

  return (
    <div
      aria-hidden="true"
      className="rounded-md border border-line p-5 sm:p-6"
      style={{ backgroundColor: safePaper, color: ink }}
    >
      <p className="text-xs uppercase" style={{ color: safeBrand, letterSpacing: '0.3em' }}>
        Bem-vindo à
      </p>
      <p className="mt-1 font-serif text-3xl leading-tight font-semibold">Título de exemplo</p>
      <p className="mt-2 max-w-md text-sm" style={{ opacity: 0.75 }}>
        Assim ficam o texto comum, os destaques e os botões do site com estas cores.
      </p>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <span
          className="rounded-full px-5 py-2 text-sm font-medium"
          style={{ backgroundColor: safeBrand, color: readableTextColor(safeBrand) }}
        >
          Botão
        </span>
        <span className="rounded-full border px-5 py-2 text-sm" style={{ borderColor: safeBrand }}>
          Contorno
        </span>
        <span
          className="rounded-sm px-2 py-0.5 text-xs font-medium"
          style={{ backgroundColor: safeAccent, color: readableTextColor(safeAccent) }}
        >
          Lançamento
        </span>
        <span className="text-sm" style={{ color: safeBrand }}>
          Ver todos →
        </span>
      </div>
    </div>
  );
}
