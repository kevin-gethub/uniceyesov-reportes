import { z } from 'zod';
import { CARRITO_ROJO_ESTATUS, SEVERIDADES } from '@uniceyesov/shared-types';

// Validacion del formulario de reporte de uniforme antes de llamar al RPC.
// Requiere alumno_id (seleccionado de la lista) O alumno_nombre_libre (si el alumno
// aun no esta dado de alta en el sistema) — nunca texto libre para lo demas.
export const uniformeReportSchema = z
  .object({
    alumnoId: z.string().uuid().optional(),
    alumnoNombreLibre: z.string().trim().min(1).max(200).optional(),
    motivoIds: z.array(z.string().uuid()).min(1, 'Selecciona al menos un motivo'),
    severidad: z.enum(SEVERIDADES),
    descripcion: z.string().trim().max(2000).optional(),
    fechaIncidente: z.string().optional(),
  })
  .refine((data) => Boolean(data.alumnoId) || Boolean(data.alumnoNombreLibre), {
    message: 'Selecciona un alumno o escribe su nombre',
    path: ['alumnoId'],
  });

export type UniformeReportInput = z.infer<typeof uniformeReportSchema>;

export const bioseguridadReportSchema = z.object({
  area: z.string().trim().max(200).optional(),
  motivoIds: z.array(z.string().uuid()).min(1, 'Selecciona al menos un motivo'),
  severidad: z.enum(SEVERIDADES),
  descripcion: z.string().trim().max(2000).optional(),
});

export type BioseguridadReportInput = z.infer<typeof bioseguridadReportSchema>;

export const especialidadReportSchema = z.object({
  especialidadId: z.string().uuid(),
  alumnoId: z.string().uuid(),
  motivoIds: z.array(z.string().uuid()).min(1, 'Selecciona al menos un motivo'),
  severidad: z.enum(SEVERIDADES),
  descripcion: z.string().trim().max(2000).optional(),
});

export type EspecialidadReportInput = z.infer<typeof especialidadReportSchema>;

export const carritoRojoItemSchema = z.object({
  insumoId: z.string().uuid(),
  estatus: z.enum(CARRITO_ROJO_ESTATUS),
  fechaCaducidad: z.string().optional(),
  cantidad: z.number().int().nonnegative().optional(),
  notas: z.string().trim().max(500).optional(),
});

export const carritoRojoReportSchema = z.object({
  carritoId: z.string().uuid(),
  items: z.array(carritoRojoItemSchema).min(1, 'Revisa al menos un insumo'),
  observacionesGenerales: z.string().trim().max(2000).optional(),
});

export type CarritoRojoReportInput = z.infer<typeof carritoRojoReportSchema>;
