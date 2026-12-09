/**
 * Leitura dos campos enviados pelos formulários do painel.
 */

/** Texto de um campo, sem espaços nas pontas. Campo ausente vira texto vazio. */
export function getString(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === 'string' ? value.trim() : '';
}

/** Texto exatamente como foi digitado. Usado em senhas e em textos longos. */
export function getRawString(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === 'string' ? value : '';
}

/** Caixa de seleção ou chave de ligar e desligar. */
export function getBoolean(formData: FormData, name: string): boolean {
  const value = formData.get(name);
  return value === 'on' || value === 'true' || value === '1';
}

/** Campo que carrega uma lista ou um objeto em formato JSON. */
export function getJson(formData: FormData, name: string): unknown {
  const value = formData.get(name);
  if (typeof value !== 'string' || value.trim() === '') return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

/** Texto vazio vira "sem valor" no banco. */
export function emptyToNull(value: string): string | null {
  return value.length > 0 ? value : null;
}
