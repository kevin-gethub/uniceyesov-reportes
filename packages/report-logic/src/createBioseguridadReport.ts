import type { SupabaseClient } from './supabaseClient';
import { bioseguridadReportSchema, type BioseguridadReportInput } from './schemas';

export async function createBioseguridadReport(
  supabase: SupabaseClient,
  input: BioseguridadReportInput
): Promise<string> {
  const parsed = bioseguridadReportSchema.parse(input);

  const { data, error } = await supabase.rpc('fn_crear_reporte_bioseguridad', {
    p_area: parsed.area ?? null,
    p_motivo_ids: parsed.motivoIds,
    p_severidad: parsed.severidad,
    p_descripcion: parsed.descripcion ?? null,
  });

  if (error) {
    throw new Error(`No se pudo crear el reporte de bioseguridad: ${error.message}`);
  }

  return data as string;
}
