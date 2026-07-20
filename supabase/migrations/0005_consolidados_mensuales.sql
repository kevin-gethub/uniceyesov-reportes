-- Consolidado mensual: snapshot congelado, generado por Edge Function (service role)
create table consolidados_mensuales (
  id uuid primary key default gen_random_uuid(),
  periodo date not null,
  generado_por uuid references profiles(id),
  generado_en timestamptz not null default now(),
  resumen jsonb not null default '{}'::jsonb,
  pdf_storage_path text,
  estado text not null default 'generado' check (estado in ('generado', 'exportado')),
  version int not null default 1,
  unique (periodo, version)
);

create index consolidados_mensuales_periodo_idx on consolidados_mensuales(periodo);

-- Trazabilidad exacta de que reportes quedaron incluidos en cada consolidado
create table consolidados_mensuales_reportes (
  consolidado_id uuid not null references consolidados_mensuales(id) on delete cascade,
  report_id uuid not null references reports(id),
  primary key (consolidado_id, report_id)
);

-- Funcion de agregacion: cuenta reportes del periodo por tipo/especialidad/severidad/estatus
-- y arma el snapshot en resumen. security definer porque solo se invoca desde la Edge Function
-- con service role, nunca directamente por clientes.
create or replace function fn_generar_consolidado_mensual(p_periodo date)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_periodo date := date_trunc('month', p_periodo)::date;
  v_next_version int;
  v_consolidado_id uuid;
  v_resumen jsonb;
begin
  select coalesce(max(version), 0) + 1 into v_next_version
  from consolidados_mensuales
  where periodo = v_periodo;

  select jsonb_build_object(
    'por_tipo', (
      select coalesce(jsonb_object_agg(report_type, cnt), '{}'::jsonb)
      from (
        select report_type, count(*) as cnt
        from reports
        where period_month = v_periodo
        group by report_type
      ) t
    ),
    'por_especialidad', (
      select coalesce(jsonb_object_agg(e.nombre, cnt), '{}'::jsonb)
      from (
        select especialidad_id, count(*) as cnt
        from reports
        where period_month = v_periodo and especialidad_id is not null
        group by especialidad_id
      ) t
      join especialidades e on e.id = t.especialidad_id
    ),
    'por_severidad', (
      select coalesce(jsonb_object_agg(severidad, cnt), '{}'::jsonb)
      from (
        select severidad, count(*) as cnt
        from reports
        where period_month = v_periodo and severidad is not null
        group by severidad
      ) t
    ),
    'casos_clinicos_por_estado', (
      select coalesce(jsonb_object_agg(cc.estado_aprobacion, cnt), '{}'::jsonb)
      from (
        select cc.estado_aprobacion, count(*) as cnt
        from casos_clinicos cc
        join reports r on r.id = cc.report_id
        where r.period_month = v_periodo
        group by cc.estado_aprobacion
      ) cc
    ),
    'total_reportes', (
      select count(*) from reports where period_month = v_periodo
    )
  ) into v_resumen;

  insert into consolidados_mensuales (periodo, generado_por, resumen, version)
  values (v_periodo, auth.uid(), v_resumen, v_next_version)
  returning id into v_consolidado_id;

  insert into consolidados_mensuales_reportes (consolidado_id, report_id)
  select v_consolidado_id, id from reports where period_month = v_periodo;

  return v_consolidado_id;
end;
$$;
