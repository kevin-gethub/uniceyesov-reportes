-- Helper: rol del usuario actual
create or replace function fn_current_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from profiles where id = auth.uid();
$$;

-- Helper: especialidades que coordina el usuario actual
create or replace function fn_is_coordinador_de(p_especialidad_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from coordinadores_especialidad
    where user_id = auth.uid() and especialidad_id = p_especialidad_id
  );
$$;

alter table profiles enable row level security;
alter table especialidades enable row level security;
alter table coordinadores_especialidad enable row level security;
alter table reports enable row level security;
alter table motivos_catalogo enable row level security;
alter table uniforme_reportes enable row level security;
alter table bioseguridad_reportes enable row level security;
alter table especialidad_reportes enable row level security;
alter table reporte_adjuntos enable row level security;
alter table carritos_rojos enable row level security;
alter table carrito_rojo_catalogo_insumos enable row level security;
alter table carrito_rojo_revisiones enable row level security;
alter table carrito_rojo_items_revisados enable row level security;
alter table casos_clinicos enable row level security;
alter table reportes_auditoria enable row level security;
alter table consolidados_mensuales enable row level security;
alter table consolidados_mensuales_reportes enable row level security;

-- profiles: todos los autenticados pueden ver nombres (se necesitan para "reportado por"/selectores de alumno);
-- cada quien edita su propia fila (excepto el campo role, protegido por trigger); el insert lo hace
-- el flujo de aprovisionamiento (Edge Function con service role), no clientes directos.
create policy profiles_select_all on profiles for select to authenticated using (true);
create policy profiles_update_own on profiles for update to authenticated using (id = auth.uid());

-- especialidades: catalogo de lectura para todos, solo administracion administra
create policy especialidades_select_all on especialidades for select to authenticated using (true);
create policy especialidades_admin_write on especialidades for all to authenticated
  using (fn_current_role() = 'administracion')
  with check (fn_current_role() = 'administracion');

-- coordinadores_especialidad: visible para todos (se usa para gating en la app), solo admin lo asigna
create policy coordinadores_especialidad_select_all on coordinadores_especialidad for select to authenticated using (true);
create policy coordinadores_especialidad_admin_write on coordinadores_especialidad for all to authenticated
  using (fn_current_role() = 'administracion')
  with check (fn_current_role() = 'administracion');

-- reports: reglas por tipo de reporte
create policy reports_select on reports for select to authenticated using (
  fn_current_role() = 'administracion'
  or created_by = auth.uid()
  or (report_type = 'especialidad' and especialidad_id is not null and fn_is_coordinador_de(especialidad_id))
  or report_type in ('uniforme', 'bioseguridad', 'carrito_rojo')
);

create policy reports_insert on reports for insert to authenticated with check (
  created_by = auth.uid()
  and (
    report_type in ('uniforme', 'bioseguridad', 'carrito_rojo', 'caso_clinico')
    or (report_type = 'especialidad' and (fn_current_role() = 'administracion' or fn_is_coordinador_de(especialidad_id)))
  )
);

create policy reports_update_status_admin on reports for update to authenticated
  using (fn_current_role() = 'administracion')
  with check (fn_current_role() = 'administracion');

-- motivos_catalogo: lectura para todos, solo admin administra
create policy motivos_catalogo_select_all on motivos_catalogo for select to authenticated using (true);
create policy motivos_catalogo_admin_write on motivos_catalogo for all to authenticated
  using (fn_current_role() = 'administracion')
  with check (fn_current_role() = 'administracion');

-- detalle de reportes: heredan visibilidad de su reports vinculado
create policy uniforme_reportes_select on uniforme_reportes for select to authenticated using (
  exists (select 1 from reports r where r.id = report_id)
);
create policy uniforme_reportes_insert on uniforme_reportes for insert to authenticated with check (
  exists (select 1 from reports r where r.id = report_id and r.created_by = auth.uid())
);

create policy bioseguridad_reportes_select on bioseguridad_reportes for select to authenticated using (
  exists (select 1 from reports r where r.id = report_id)
);
create policy bioseguridad_reportes_insert on bioseguridad_reportes for insert to authenticated with check (
  exists (select 1 from reports r where r.id = report_id and r.created_by = auth.uid())
);

create policy especialidad_reportes_select on especialidad_reportes for select to authenticated using (
  exists (
    select 1 from reports r where r.id = report_id
    and (fn_current_role() = 'administracion' or fn_is_coordinador_de(r.especialidad_id))
  )
);
create policy especialidad_reportes_insert on especialidad_reportes for insert to authenticated with check (
  exists (select 1 from reports r where r.id = report_id and r.created_by = auth.uid())
);

-- adjuntos: visibles/insertables si el reporte vinculado es visible/propio
create policy reporte_adjuntos_select on reporte_adjuntos for select to authenticated using (
  exists (select 1 from reports r where r.id = report_id)
);
create policy reporte_adjuntos_insert on reporte_adjuntos for insert to authenticated with check (
  uploaded_by = auth.uid()
  and exists (select 1 from reports r where r.id = report_id and r.created_by = auth.uid())
);

-- carrito rojo: catalogo y carritos solo los administra administracion; revisiones las crea
-- cualquier catedratico/coordinador/administracion, visibles para todos los autenticados
create policy carritos_rojos_select_all on carritos_rojos for select to authenticated using (true);
create policy carritos_rojos_admin_write on carritos_rojos for all to authenticated
  using (fn_current_role() = 'administracion')
  with check (fn_current_role() = 'administracion');

create policy carrito_rojo_catalogo_select_all on carrito_rojo_catalogo_insumos for select to authenticated using (true);
create policy carrito_rojo_catalogo_admin_write on carrito_rojo_catalogo_insumos for all to authenticated
  using (fn_current_role() = 'administracion')
  with check (fn_current_role() = 'administracion');

create policy carrito_rojo_revisiones_select_all on carrito_rojo_revisiones for select to authenticated using (true);
create policy carrito_rojo_revisiones_insert on carrito_rojo_revisiones for insert to authenticated with check (
  fn_current_role() in ('catedratico', 'administracion')
  and exists (select 1 from reports r where r.id = report_id and r.created_by = auth.uid())
);

create policy carrito_rojo_items_select_all on carrito_rojo_items_revisados for select to authenticated using (true);
create policy carrito_rojo_items_insert on carrito_rojo_items_revisados for insert to authenticated with check (
  exists (
    select 1 from carrito_rojo_revisiones cr
    join reports r on r.id = cr.report_id
    where cr.report_id = revision_id and r.created_by = auth.uid()
  )
);

-- casos clinicos: el alumno ve/crea el propio; el catedratico coordinador de esa especialidad
-- (o el asignado a autorizar) lo ve/aprueba; administracion ve todo
create policy casos_clinicos_select on casos_clinicos for select to authenticated using (
  fn_current_role() = 'administracion'
  or alumno_id = auth.uid()
  or catedratico_autoriza_id = auth.uid()
  or exists (
    select 1 from reports r where r.id = report_id and fn_is_coordinador_de(r.especialidad_id)
  )
);
create policy casos_clinicos_insert on casos_clinicos for insert to authenticated with check (
  exists (select 1 from reports r where r.id = report_id and r.created_by = auth.uid())
);
create policy casos_clinicos_update_aprobacion on casos_clinicos for update to authenticated using (
  fn_current_role() = 'administracion'
  or catedratico_autoriza_id = auth.uid()
  or exists (
    select 1 from reports r where r.id = report_id and fn_is_coordinador_de(r.especialidad_id)
  )
);

-- auditoria: solo lectura (se escribe via triggers con security definer)
create policy reportes_auditoria_select on reportes_auditoria for select to authenticated using (
  fn_current_role() = 'administracion'
  or exists (select 1 from reports r where r.id = report_id and r.created_by = auth.uid())
);

-- consolidados mensuales: solo administracion; el insert real ocurre via Edge Function con service role
create policy consolidados_mensuales_select_admin on consolidados_mensuales for select to authenticated using (
  fn_current_role() = 'administracion'
);
create policy consolidados_mensuales_reportes_select_admin on consolidados_mensuales_reportes for select to authenticated using (
  fn_current_role() = 'administracion'
);
