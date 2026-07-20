-- Detalle: casos clinicos (formulario extendido + flujo de aprobacion)
create table casos_clinicos (
  report_id uuid primary key references reports(id) on delete cascade,
  alumno_id uuid not null references profiles(id),
  catedratico_autoriza_id uuid references profiles(id),
  descripcion_caso text,
  diagnostico text,
  plan_tratamiento text,
  estado_aprobacion text not null default 'pendiente' check (estado_aprobacion in
    ('pendiente', 'aprobado', 'rechazado')),
  fecha_aprobacion timestamptz,
  comentarios_aprobacion text,
  firma_metadata jsonb
);

create index casos_clinicos_alumno_idx on casos_clinicos(alumno_id);
create index casos_clinicos_catedratico_idx on casos_clinicos(catedratico_autoriza_id);

-- Bitacora de auditoria (append-only) para cambios de estatus/aprobacion,
-- relevante para trazabilidad ante COFEPRIS
create table reportes_auditoria (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references reports(id) on delete cascade,
  campo_modificado text not null,
  valor_anterior text,
  valor_nuevo text,
  modificado_por uuid references profiles(id),
  modificado_en timestamptz not null default now()
);

create index reportes_auditoria_report_idx on reportes_auditoria(report_id);

create or replace function fn_audit_report_status_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status is distinct from old.status then
    insert into reportes_auditoria (report_id, campo_modificado, valor_anterior, valor_nuevo, modificado_por)
    values (new.id, 'status', old.status, new.status, auth.uid());
  end if;
  return new;
end;
$$;

create trigger trg_audit_report_status_change
  after update on reports
  for each row
  execute function fn_audit_report_status_change();

create or replace function fn_audit_caso_clinico_aprobacion_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.estado_aprobacion is distinct from old.estado_aprobacion then
    insert into reportes_auditoria (report_id, campo_modificado, valor_anterior, valor_nuevo, modificado_por)
    values (new.report_id, 'estado_aprobacion', old.estado_aprobacion, new.estado_aprobacion, auth.uid());
  end if;
  return new;
end;
$$;

create trigger trg_audit_caso_clinico_aprobacion_change
  after update on casos_clinicos
  for each row
  execute function fn_audit_caso_clinico_aprobacion_change();
