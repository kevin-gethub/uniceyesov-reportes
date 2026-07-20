-- Carritos rojos (ubicaciones fisicas) y catalogo de insumos requeridos
-- (configurable por administracion, para ajustarse a requisitos COFEPRIS cambiantes sin tocar codigo)
create table carritos_rojos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  ubicacion text,
  activo boolean not null default true,
  created_at timestamptz not null default now()
);

create table carrito_rojo_catalogo_insumos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  categoria text,
  unidad_medida text,
  orden int not null default 0,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_carrito_rojo_catalogo_touch_updated_at
  before update on carrito_rojo_catalogo_insumos
  for each row
  execute function fn_touch_updated_at();

-- Detalle: encabezado de revision de carrito rojo (1:1 con reports)
create table carrito_rojo_revisiones (
  report_id uuid primary key references reports(id) on delete cascade,
  carrito_id uuid not null references carritos_rojos(id),
  fecha_revision date not null default current_date,
  responsable_id uuid not null references profiles(id),
  observaciones_generales text
);

-- Renglones por insumo revisado
create table carrito_rojo_items_revisados (
  id uuid primary key default gen_random_uuid(),
  revision_id uuid not null references carrito_rojo_revisiones(report_id) on delete cascade,
  insumo_id uuid not null references carrito_rojo_catalogo_insumos(id),
  estatus text not null check (estatus in ('presente', 'faltante', 'caducado')),
  fecha_caducidad date,
  cantidad int,
  notas text,
  unique (revision_id, insumo_id)
);

create index carrito_rojo_items_revision_idx on carrito_rojo_items_revisados(revision_id);
