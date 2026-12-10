/**
 * Cores do site: validação e cálculo de contraste.
 * Usado quando o administrador escolhe as cores no painel, para garantir
 * que o texto continue legível sobre a cor escolhida.
 */

const HEX_PATTERN = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

/** Texto claro (marfim) e texto escuro usados sobre as cores do site. */
export const LIGHT_TEXT = '#f1eadf';
export const DARK_TEXT = '#14111b';

/** Contraste mínimo recomendado para texto comum (norma WCAG, nível AA). */
export const MIN_TEXT_CONTRAST = 4.5;

/** Confere se o valor é uma cor no formato #rgb ou #rrggbb. */
export function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && HEX_PATTERN.test(value.trim());
}

/** Padroniza a cor para o formato #rrggbb em minúsculas. */
export function normalizeHex(value: string): string {
  const hex = value.trim().toLowerCase();
  if (hex.length === 4) {
    return (
      '#' +
      hex
        .slice(1)
        .split('')
        .map((character) => character + character)
        .join('')
    );
  }
  return hex;
}

/** Devolve a cor informada, se for válida, ou a cor reserva. */
export function hexOrDefault(value: unknown, fallback: string): string {
  return isHexColor(value) ? normalizeHex(value) : fallback;
}

function channelLuminance(channel: number): number {
  const value = channel / 255;
  return value <= 0.03928 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
}

/** Luminosidade de uma cor, de 0 (preto) a 1 (branco). */
export function relativeLuminance(hex: string): number {
  const normalized = normalizeHex(hex);
  const red = parseInt(normalized.slice(1, 3), 16);
  const green = parseInt(normalized.slice(3, 5), 16);
  const blue = parseInt(normalized.slice(5, 7), 16);

  return (
    0.2126 * channelLuminance(red) +
    0.7152 * channelLuminance(green) +
    0.0722 * channelLuminance(blue)
  );
}

/** Contraste entre duas cores, de 1 (iguais) a 21 (preto sobre branco). */
export function contrastRatio(first: string, second: string): number {
  const a = relativeLuminance(first);
  const b = relativeLuminance(second);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Escolhe texto claro ou escuro, o que for mais legível sobre o fundo dado. */
export function readableTextColor(background: string): string {
  return contrastRatio(background, LIGHT_TEXT) >= contrastRatio(background, DARK_TEXT)
    ? LIGHT_TEXT
    : DARK_TEXT;
}

/** Diz se o fundo é escuro. Usado para ajustar barras de rolagem e campos do navegador. */
export function isDarkColor(background: string): boolean {
  return relativeLuminance(background) < 0.35;
}

/** Diz se o texto fica legível sobre o fundo. */
export function hasGoodContrast(foreground: string, background: string): boolean {
  return contrastRatio(foreground, background) >= MIN_TEXT_CONTRAST;
}
