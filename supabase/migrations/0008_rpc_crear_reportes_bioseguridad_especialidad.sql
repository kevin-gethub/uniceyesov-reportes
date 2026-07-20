-- RPC atomica: reporte de bioseguridad
create or replace function fn_crear_reporte_bioseguridad(
  p_area text,
  p_motivo_ids uuid[],
  p_severidad text,
  p_descripcion text
)
returns uuid
language plpgsql
as $$
declare
  v_report_id uuid;
  v_role text;
begin
  select role into v_role from profiles where id = auth.uid();

  insert into reports (report_type, created_by, created_by_role, severidad, descripcion)
  values ('bioseguridad', auth.uid(), v_role, p_severidad, nullif(p_descripcion, ''))
  returning id into v_report_id;

  insert into bioseguridad_reportes (report_id, area, motivo_ids)
  values (v_report_id, nullif(p_area, ''), coalesce(p_motivo_ids, '{}'));

  return v_report_id;
end;
$$;

-- RPC atomica: reporte de especialidad (coordinador). especialidad_id se guarda
-- en la tabla base reports para que las politicas RLS (fn_is_coordinador_de) apliquen.
create or replace function fn_crear_reporte_especialidad(
  p_especialidad_id uuid,
  p_alumno_id uuid,
  p_motivo_ids uuid[],
  p_severidad text,
  p_descripcion text
)
returns uuid
language plpgsql
as $$
declare
  v_report_id uuid;
  v_role text;
begin
  select role into v_role from profiles where id = auth.uid();

  insert into reports (report_type, created_by, created_by_role, especialidad_id, severidad, descripcion)
  values ('especialidad', auth.uid(), v_role, p_especialidad_id, p_severidad, nullif(p_descripcion, ''))
  returning id into v_report_id;

  insert into especialidad_reportes (report_id, alumno_id, motivo_ids)
  values (v_report_id, p_alumno_id, coalesce(p_motivo_ids, '{}'));

  return v_report_id;
end;
$$;
