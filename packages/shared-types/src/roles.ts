export const ROLES = ['alumno', 'catedratico', 'administracion'] as const;
export type Role = (typeof ROLES)[number];

export const REPORT_TYPES = [
  'uniforme',
  'bioseguridad',
  'especialidad',
  'carrito_rojo',
  'caso_clinico',
] as const;
export type ReportType = (typeof REPORT_TYPES)[number];

export const SEVERIDADES = ['baja', 'media', 'alta', 'critica'] as const;
export type Severidad = (typeof SEVERIDADES)[number];

export const REPORT_STATUSES = ['abierto', 'en_revision', 'cerrado', 'cancelado'] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const CARRITO_ROJO_ESTATUS = ['presente', 'faltante', 'caducado'] as const;
export type CarritoRojoEstatus = (typeof CARRITO_ROJO_ESTATUS)[number];

export const ESTADO_APROBACION = ['pendiente', 'aprobado', 'rechazado'] as const;
export type EstadoAprobacion = (typeof ESTADO_APROBACION)[number];
