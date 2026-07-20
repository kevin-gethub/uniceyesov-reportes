# Reportes Uniceyesov

App móvil (Expo/React Native) para digitalizar los reportes de la escuela de odontología: uniforme, bioseguridad, reportes de especialidad, carrito rojo y casos clínicos. Ver el plan completo en `PLAN.md` (copiado de la sesión de diseño).

## Estado actual (lo que ya funciona)

- Login con Supabase Auth.
- Home y navegación con accesos rápidos ("mínimo toque") según el rol del usuario (alumno / catedrático-coordinador / administración).
- **Reporte de uniforme end-to-end**: seleccionar alumno, tocar motivo(s), elegir severidad, botón "Generar reporte" → se guarda en Supabase y aparece en el historial.
- Historial de reportes (respetando quién puede ver qué, vía RLS).

## Lo que falta (próximas fases, ver tareas pendientes)

- Dictado de voz (requiere compilar con EAS dev client — no corre en Expo Go).
- Reportes de bioseguridad, especialidad y carrito rojo (siguen el mismo patrón que uniforme).
- Casos clínicos + flujo de aprobación.
- Consolidado mensual + exportación a PDF.
- Bot de WhatsApp (fase futura, fuera de alcance por ahora).

## Puesta en marcha

### 1. Crear el proyecto de Supabase

1. Crea una cuenta gratuita en [supabase.com](https://supabase.com) y un proyecto nuevo.
2. En el panel del proyecto, ve a **SQL Editor** y ejecuta, **en este orden**, el contenido de cada archivo de `supabase/migrations/`:
   - `0001_profiles_especialidades.sql`
   - `0002_reports_base.sql`
   - `0003_carrito_rojo.sql`
   - `0004_casos_clinicos.sql`
   - `0005_consolidados_mensuales.sql`
   - `0006_rls_policies.sql`
   - `0007_rpc_crear_reporte_uniforme.sql`
3. Ejecuta también `supabase/seed.sql` (especialidades, motivos predefinidos, catálogo del carrito rojo).
4. En **Project Settings → API**, copia la "Project URL" y la "anon public key".

### 2. Configurar la app móvil

En `apps/mobile/`, copia `.env.example` a `.env` y pega ahí la URL y la anon key:

```
EXPO_PUBLIC_SUPABASE_URL=...
EXPO_PUBLIC_SUPABASE_ANON_KEY=...
```

### 3. Crear usuarios de prueba (uno por rol)

Por ahora el alta de usuarios es manual (el auto-registro está deshabilitado a propósito, para que nadie se asigne un rol elevado):

1. En Supabase, **Authentication → Users → Add user**, crea 2-3 usuarios (ej. un alumno, un catedrático, un administrador) con correo/contraseña.
2. En **Table Editor → profiles**, inserta una fila por cada usuario creado, usando el mismo `id` (UUID) que le asignó Supabase Auth, su `full_name` y su `role` (`alumno`, `catedratico` o `administracion`).

### 4. Instalar dependencias y correr la app

Desde la raíz del repo:

```
pnpm install
pnpm mobile
```

Esto abre Expo Dev Tools; escanea el código QR con la app **Expo Go** (Android/iOS) en tu teléfono. Todo lo construido hasta ahora (login, home, reporte de uniforme, historial) funciona en Expo Go — el dictado de voz, cuando se agregue, sí requerirá compilar un dev client con EAS.

## Estructura

```
apps/mobile/            App Expo (expo-router)
packages/shared-types/  Tipos y catálogos compartidos (roles, especialidades, tipos de tabla)
packages/report-logic/  Lógica de validación/creación de reportes, sin UI — reutilizable por un futuro bot
supabase/migrations/    Esquema SQL, en orden
supabase/seed.sql       Datos semilla (especialidades, motivos, catálogo carrito rojo)
future-whatsapp-bot/    Placeholder para la integración de WhatsApp (no construida aún)
```
