export const ESPECIALIDADES = [
  'Cirugía Bucal',
  'Implantología Oral',
  'Ortodoncia y Ortopedia Maxilofacial',
  'Endodoncia',
  'Rehabilitación Integral y Estética Avanzada',
] as const;

export type EspecialidadNombre = (typeof ESPECIALIDADES)[number];
