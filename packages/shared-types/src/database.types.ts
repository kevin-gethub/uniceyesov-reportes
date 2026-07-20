// Tipos escritos a mano para reflejar las migraciones en supabase/migrations.
// Cuando el proyecto de Supabase ya exista, reemplazar este archivo generando los tipos reales con:
//   supabase gen types typescript --project-id <id> > packages/shared-types/src/database.types.ts

import type {
  CarritoRojoEstatus,
  EstadoAprobacion,
  ReportStatus,
  ReportType,
  Role,
  Severidad,
} from './roles';

export interface ProfileRow {
  id: string;
  full_name: string;
  role: Role;
  matricula: string | null;
  created_at: string;
  updated_at: string;
}

export interface EspecialidadRow {
  id: string;
  nombre: string;
  activo: boolean;
  created_at: string;
}

export interface CoordinadorEspecialidadRow {
  user_id: string;
  especialidad_id: string;
  created_at: string;
}

export interface ReportRow {
  id: string;
  report_type: ReportType;
  created_by: string;
  created_by_role: Role;
  especialidad_id: string | null;
  titulo: string | null;
  descripcion: string | null;
  severidad: Severidad | null;
  status: ReportStatus;
  source: 'app' | 'whatsapp';
  period_month: string;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface MotivoCatalogoRow {
  id: string;
  report_type: 'uniforme' | 'bioseguridad' | 'especialidad';
  especialidad_id: string | null;
  etiqueta: string;
  orden: number;
  activo: boolean;
  created_at: string;
}

export interface UniformeReporteRow {
  report_id: string;
  alumno_id: string | null;
  alumno_nombre_libre: string | null;
  motivo_ids: string[];
  fecha_incidente: string;
}

export interface BioseguridadReporteRow {
  report_id: string;
  area: string | null;
  motivo_ids: string[];
}

export interface EspecialidadReporteRow {
  report_id: string;
  alumno_id: string | null;
  motivo_ids: string[];
}

export interface CarritoRojoRow {
  id: string;
  nombre: string;
  ubicacion: string | null;
  activo: boolean;
  created_at: string;
}

export interface CarritoRojoCatalogoInsumoRow {
  id: string;
  nombre: string;
  categoria: string | null;
  unidad_medida: string | null;
  orden: number;
  activo: boolean;
  created_at: string;
  updated_at: string;
}

export interface CarritoRojoRevisionRow {
  report_id: string;
  carrito_id: string;
  fecha_revision: string;
  responsable_id: string;
  observaciones_generales: string | null;
}

export interface CarritoRojoItemRevisadoRow {
  id: string;
  revision_id: string;
  insumo_id: string;
  estatus: CarritoRojoEstatus;
  fecha_caducidad: string | null;
  cantidad: number | null;
  notas: string | null;
}

export interface CasoClinicoRow {
  report_id: string;
  alumno_id: string;
  catedratico_autoriza_id: string | null;
  descripcion_caso: string | null;
  diagnostico: string | null;
  plan_tratamiento: string | null;
  estado_aprobacion: EstadoAprobacion;
  fecha_aprobacion: string | null;
  comentarios_aprobacion: string | null;
  firma_metadata: Record<string, unknown> | null;
}

export interface ReporteAdjuntoRow {
  id: string;
  report_id: string;
  storage_path: string;
  tipo: string | null;
  uploaded_by: string;
  uploaded_at: string;
}

export interface ConsolidadoMensualRow {
  id: string;
  periodo: string;
  generado_por: string | null;
  generado_en: string;
  resumen: Record<string, unknown>;
  pdf_storage_path: string | null;
  estado: 'generado' | 'exportado';
  version: number;
}
