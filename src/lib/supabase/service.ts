import { createClient } from '@supabase/supabase-js';
import { getSupabaseUrl } from '@/lib/env';

/**
 * Cliente privilegiado, exclusivo do servidor.
 * Nunca importe este arquivo de componentes com 'use client'.
 * A chave secreta ignora as regras de segurança (RLS); use somente para criar
 * um link assinado e temporário para o PDF de um livro que já foi confirmado
 * como publicado.
 */
function getSecretKey(): string {
  return (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
}

/** Diz se a chave secreta do servidor foi configurada, sem revelar seu valor. */
export function isSupabaseServiceConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSecretKey());
}

export function createSupabaseServiceClient() {
  const url = getSupabaseUrl();
  const key = getSecretKey();
  if (!url || !key) {
    throw new Error(
      'Configure SUPABASE_SECRET_KEY no .env.local e nas variáveis do servidor para habilitar os PDFs privados.',
    );
  }

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
