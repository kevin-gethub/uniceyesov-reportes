-- RPC atomica: revision de carrito rojo (encabezado + N renglones de insumos revisados)
-- p_items: jsonb array de {"insumo_id": uuid, "estatus": "presente"|"faltante"|"caducado",
--          "fecha_caducidad": date|null, "cantidad": int|null, "notas": text|null}
create or replace function fn_crear_reporte_carrito_rojo(
  p_carrito_id uuid,
  p_items jsonb,
  p_observaciones_generales text
)
returns uuid
language plpgsql
as $$
declare
  v_report_id uuid;
  v_role text;
  v_severidad text;
begin
  select role into v_role from profiles where id = auth.uid();

  -- severidad automatica segun cumplimiento: si algun insumo falta o caduco, se marca
  -- alta/media para que el reporte resalte en el historial sin requerir un paso extra al usuario
  select case
    when bool_or(item->>'estatus' = 'faltante') then 'alta'
    when bool_or(item->>'estatus' = 'caducado') then 'media'
    else 'baja'
  end
  into v_severidad
  from jsonb_array_elements(p_items) as item;

  insert into reports (report_type, created_by, created_by_role, severidad, descripcion)
  values ('carrito_rojo', auth.uid(), v_role, coalesce(v_severidad, 'baja'), nullif(p_observaciones_generales, ''))
  returning id into v_report_id;

  insert into carrito_rojo_revisiones (report_id, carrito_id, responsable_id, observaciones_generales)
  values (v_report_id, p_carrito_id, auth.uid(), nullif(p_observaciones_generales, ''));

  insert into carrito_rojo_items_revisados (revision_id, insumo_id, estatus, fecha_caducidad, cantidad, notas)
  select
    v_report_id,
    (item->>'insumo_id')::uuid,
    item->>'estatus',
    nullif(item->>'fecha_caducidad', '')::date,
    nullif(item->>'cantidad', '')::int,
    nullif(item->>'notas', '')
  from jsonb_array_elements(p_items) as item;

  return v_report_id;
end;
$$;
