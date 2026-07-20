-- Tabla base de reportes: campos comunes a los 5 tipos de reporte
create table reports (
  id uuid primary key default gen_random_uuid(),
  report_type text not null check (report_type in
    ('uniforme', 'bioseguridad', 'especialidad', 'carrito_rojo', 'caso_clinico')),
  created_by uuid not null references profiles(id),
  created_by_role text not null,
  especialidad_id uuid references especialidades(id),
  titulo text,
  descripcion text,
  severidad text check (severidad in ('baja', 'media', 'alta', 'critica')),
  status text not null default 'abierto' check (status in
    ('abierto', 'en_revision', 'cerrado', 'cancelado')),
  source text not null default 'app' check (source in ('app', 'whatsapp')),
  period_month date,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index reports_type_period_idx on reports(report_type, period_month);
create index reports_especialidad_idx on reports(especialidad_id);
create index reports_created_by_idx on reports(created_by);

create or replace function fn_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger trg_reports_touch_updated_at
  before update on reports
  for each row
  execute function fn_touch_updated_at();

-- period_month no puede ser una columna "generated" porque date_trunc(text, timestamptz)
-- depende del timezone de la sesion (no es immutable); se calcula por trigger en su lugar.
create or replace function fn_set_period_month()
returns trigger
language plpgsql
as $$
begin
  new.period_month := date_trunc('month', new.created_at)::date;
  return new;
end;
$$;

create trigger trg_reports_set_period_month
  before insert or update of created_at on reports
  for each row
  execute function fn_set_period_month();

-- Catalogo de "motivos" (chips de boton) por tipo de reporte / especialidad,
-- editable por administracion sin tocar codigo (patron de UI de minimo toque)
create table motivos_catalogo (
  id uuid primary key default gen_random_uuid(),
  report_type text not null check (report_type in ('uniforme', 'bioseguridad', 'especialidad')),
  especialidad_id uuid references especialidades(id),
  etiqueta text not null,
  orden int not null default 0,
  activo boolean not null default true,
  created_at timestamptz not null default now()
);

create index motivos_catalogo_type_idx on motivos_catalogo(report_type, especialidad_id);

-- Detalle: uniforme
create table uniforme_reportes (
  report_id uuid primary key references reports(id) on delete cascade,
  alumno_id uuid references profiles(id),
  alumno_nombre_libre text,
  motivo_ids uuid[] not null default '{}',
  fecha_incidente date not null default current_date
);

-- Detalle: bioseguridad
create table bioseguridad_reportes (
  report_id uuid primary key references reports(id) on delete cascade,
  area text,
  motivo_ids uuid[] not null default '{}'
);

-- Detalle: reportes de coordinador por especialidad
create table especialidad_reportes (
  report_id uuid primary key references reports(id) on delete cascade,
  alumno_id uuid references profiles(id),
  motivo_ids uuid[] not null default '{}'
);

-- Adjuntos (fotos/evidencia), genericos para cualquier tipo de reporte
create table reporte_adjuntos (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references reports(id) on delete cascade,
  storage_path text not null,
  tipo text,
  uploaded_by uuid not null references profiles(id),
  uploaded_at timestamptz not null default now()
);

create index reporte_adjuntos_report_idx on reporte_adjuntos(report_id);
