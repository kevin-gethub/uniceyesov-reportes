import type { SupabaseClient } from './supabaseClient';
import { uniformeReportSchema, type UniformeReportInput } from './schemas';

// Punto unico de creacion de un reporte de uniforme: valida y llama al RPC de Postgres
// (fn_crear_reporte_uniforme), que inserta atomicamente en reports + uniforme_reportes
// respetando RLS. La app movil y, mas adelante, el bot de WhatsApp usan esta misma funcion.
export async function createUniformeReport(
  supabase: SupabaseClient,
  input: UniformeReportInput
): Promise<string> {
  const parsed = uniformeReportSchema.parse(input);

  const { data, error } = await supabase.rpc('fn_crear_reporte_uniforme', {
    p_alumno_id: parsed.alumnoId ?? null,
    p_alumno_nombre_libre: parsed.alumnoNombreLibre ?? null,
    p_motivo_ids: parsed.motivoIds,
    p_severidad: parsed.severidad,
    p_descripcion: parsed.descripcion ?? null,
    p_fecha_incidente: parsed.fechaIncidente ?? null,
  });

  if (error) {
    throw new Error(`No se pudo crear el reporte de uniforme: ${error.message}`);
  }

  return data as string;
}
