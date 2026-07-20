-- Roles y perfiles (extiende auth.users)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null check (role in ('alumno', 'catedratico', 'administracion')),
  matricula text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index profiles_role_idx on profiles(role);

-- Especialidades clinicas (datos semilla en seed.sql)
create table especialidades (
  id uuid primary key default gen_random_uuid(),
  nombre text not null unique,
  activo boolean not null default true,
  created_at timestamptz not null default now()
);

-- Relacion catedratico <-> especialidad que coordina
create table coordinadores_especialidad (
  user_id uuid not null references profiles(id) on delete cascade,
  especialidad_id uuid not null references especialidades(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, especialidad_id)
);

create index coordinadores_especialidad_especialidad_idx on coordinadores_especialidad(especialidad_id);

-- Trigger: solo administracion puede cambiar el rol de un perfil ya existente
create or replace function fn_guard_profile_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if not exists (
      select 1 from profiles
      where id = auth.uid() and role = 'administracion'
    ) then
      raise exception 'Solo administracion puede cambiar el rol de un perfil';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

create trigger trg_guard_profile_role_change
  before update on profiles
  for each row
  execute function fn_guard_profile_role_change();
