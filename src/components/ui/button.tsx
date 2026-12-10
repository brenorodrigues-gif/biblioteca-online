import Link from 'next/link';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils/cn';

/**
 * Botões do site e do painel, em formato de pílula.
 *  - Button: um botão comum.
 *  - ButtonLink: um link com aparência de botão.
 *
 * Variações:
 *  - outline: contorno dourado, fundo transparente (o botão do banner);
 *  - primary: fundo dourado, para a ação principal de uma tela do painel;
 *  - secondary: contorno discreto;
 *  - ghost: sem contorno;
 *  - danger: vermelho, para excluir.
 */

export type ButtonVariant = 'primary' | 'outline' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap ' +
  'transition-colors disabled:cursor-not-allowed disabled:opacity-55';

const VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-brand-fg hover:bg-brand-strong',
  outline: 'border border-brand text-ink hover:bg-brand hover:text-brand-fg',
  secondary: 'border border-line-strong text-ink hover:border-brand hover:text-brand',
  ghost: 'text-ink hover:bg-brand-soft',
  danger: 'bg-danger-strong text-white hover:bg-danger-strong/85',
};

const SIZES: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-[0.9375em]',
  md: 'h-11 px-5 text-[1em]',
  lg: 'h-12 px-8 text-[1.0625em]',
};

export function buttonClasses(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
  className?: string,
): string {
  return cn(BASE, VARIANTS[variant], SIZES[size], className);
}

type ButtonProps = ComponentProps<'button'> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className,
  ...props
}: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, size, className)} {...props} />;
}

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: ButtonLinkProps) {
  return <Link className={buttonClasses(variant, size, className)} {...props} />;
}
