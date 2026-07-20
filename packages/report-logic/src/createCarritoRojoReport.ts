import type { SupabaseClient } from './supabaseClient';
import { carritoRojoReportSchema, type CarritoRojoReportInput } from './schemas';

export async function createCarritoRojoReport(
  supabase: SupabaseClient,
  input: CarritoRojoReportInput
): Promise<string> {
  const parsed = carritoRojoReportSchema.parse(input);

  const { data, error } = await supabase.rpc('fn_crear_reporte_carrito_rojo', {
    p_carrito_id: parsed.carritoId,
    p_items: parsed.items.map((item) => ({
      insumo_id: item.insumoId,
      estatus: item.estatus,
      fecha_caducidad: item.fechaCaducidad ?? null,
      cantidad: item.cantidad ?? null,
      notas: item.notas ?? null,
    })),
    p_observaciones_generales: parsed.observacionesGenerales ?? null,
  });

  if (error) {
    throw new Error(`No se pudo crear la revisión de carrito rojo: ${error.message}`);
  }

  return data as string;
}
