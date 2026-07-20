-- RPC atomica para crear un reporte de uniforme (tabla base + detalle) en una sola llamada.
-- security invoker (por defecto): corre con los privilegios del usuario que llama, por lo que
-- las politicas RLS de reports/uniforme_reportes se siguen aplicando normalmente.
-- Esta misma funcion podra ser invocada mas adelante por el futuro bot de WhatsApp (Fase 5).
create or replace function fn_crear_reporte_uniforme(
  p_alumno_id uuid,
  p_alumno_nombre_libre text,
  p_motivo_ids uuid[],
  p_severidad text,
  p_descripcion text,
  p_fecha_incidente date default current_date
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
  values ('uniforme', auth.uid(), v_role, p_severidad, nullif(p_descripcion, ''))
  returning id into v_report_id;

  insert into uniforme_reportes (report_id, alumno_id, alumno_nombre_libre, motivo_ids, fecha_incidente)
  values (v_report_id, p_alumno_id, nullif(p_alumno_nombre_libre, ''), coalesce(p_motivo_ids, '{}'), coalesce(p_fecha_incidente, current_date));

  return v_report_id;
end;
$$;
