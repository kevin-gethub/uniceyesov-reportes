import type { SupabaseClient } from './supabaseClient';
import { especialidadReportSchema, type EspecialidadReportInput } from './schemas';

export async function createEspecialidadReport(
  supabase: SupabaseClient,
  input: EspecialidadReportInput
): Promise<string> {
  const parsed = especialidadReportSchema.parse(input);

  const { data, error } = await supabase.rpc('fn_crear_reporte_especialidad', {
    p_especialidad_id: parsed.especialidadId,
    p_alumno_id: parsed.alumnoId,
    p_motivo_ids: parsed.motivoIds,
    p_severidad: parsed.severidad,
    p_descripcion: parsed.descripcion ?? null,
  });

  if (error) {
    throw new Error(`No se pudo crear el reporte de especialidad: ${error.message}`);
  }

  return data as string;
}
