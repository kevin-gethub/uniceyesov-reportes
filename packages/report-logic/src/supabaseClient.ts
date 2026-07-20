import { createClient, type SupabaseClientOptions } from '@supabase/supabase-js';

// Fabrica de cliente de Supabase independiente de React Native, para que la app movil
// y (en el futuro) el bot de WhatsApp puedan crear su propio cliente pasando su propio
// adaptador de storage/persistencia de sesion.
export function createSupabaseClient(
  url: string,
  anonKey: string,
  options?: SupabaseClientOptions<'public'>
) {
  if (!url || !anonKey) {
    throw new Error('Faltan las variables de entorno de Supabase (url/anonKey).');
  }
  return createClient(url, anonKey, options);
}

export type SupabaseClient = ReturnType<typeof createSupabaseClient>;
