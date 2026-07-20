import type { ReportStatus, ReportType, Severidad } from '@uniceyesov/shared-types';

export const REPORT_TYPE_LABELS: Record<ReportType, string> = {
  uniforme: 'Uniforme',
  bioseguridad: 'Bioseguridad',
  especialidad: 'Especialidad',
  carrito_rojo: 'Carrito rojo',
  caso_clinico: 'Caso clínico',
};

export const STATUS_LABELS: Record<ReportStatus, string> = {
  abierto: 'Abierto',
  en_revision: 'En revisión',
  cerrado: 'Cerrado',
  cancelado: 'Cancelado',
};

export const SEVERIDAD_COLORS: Record<Severidad, string> = {
  baja: '#2E7D32',
  media: '#F9A825',
  alta: '#EF6C00',
  critica: '#C62828',
};
