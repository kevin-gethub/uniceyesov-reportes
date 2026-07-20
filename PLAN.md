# Sistema de Reportes — Escuela de Odontología (App Móvil + Supabase)

## Contexto

La escuela necesita digitalizar y centralizar varios tipos de reportes que hoy probablemente se llevan en papel o de forma dispersa: incidencias de uniforme, violaciones a protocolos de bioseguridad, reportes de los coordinadores de cada especialidad clínica (Cirugía Bucal, Implantología Oral, Ortodoncia y Ortopedia Maxilofacial, Endodoncia, Rehabilitación Integral y Estética Avanzada), revisiones de insumos del carrito rojo (con relevancia normativa ante COFEPRIS), y reportes de casos clínicos con su cadena de autorización (alumno → especialidad → catedrático que autoriza). Al final de cada mes se necesita poder consolidar todos los reportes pequeños en uno solo para entregar a dirección/COFEPRIS. Todo debe poder llenarse por dictado de voz para agilizar la captura en el entorno clínico.

Se decidió explícitamente:
- **Plataforma:** app móvil (Android + iOS desde el inicio) con Expo/React Native.
- **Voz:** reconocimiento de voz nativo del dispositivo (gratis, sin servicio externo).
- **Datos:** Supabase (Postgres administrado, con Auth, Storage y Edge Functions).
- **WhatsApp:** fuera de alcance por ahora. La arquitectura se deja preparada (columna `source`, lógica de reportes desacoplada en un paquete propio) para añadir un bot más adelante sin rehacer el sistema — decisión pendiente entre API oficial de Meta vs. librería no oficial cuando llegue esa fase.
- **Visibilidad por defecto:** alumnos ven solo sus reportes, coordinadores ven los de su especialidad, administración ve todo — con posibilidad de ajustar por tabla más adelante.
- **UX de captura — "mínimo toque":** el equipo (coordinadores/catedráticos/alumnos) debe poder generar la mayoría de los reportes prácticamente solo apretando íconos/botones, sin teclear. Todo campo categórico (alumno, especialidad, área, severidad, estatus de insumo) se selecciona por botón/lista, nunca escribiendo texto libre; el dictado de voz queda reservado únicamente para el campo narrativo/descripción cuando el tipo de reporte lo requiere, y ese campo es opcional en los reportes más simples.

## Patrón de UI de "mínimo toque"

- **Uniforme / Bioseguridad:** pantalla de inicio con íconos grandes. Al tocar: selector de alumno por lista/búsqueda rápida, chips de motivo predefinidos, botón de severidad, y "Generar reporte". Descripción libre (con dictado) opcional.
- **Especialidad (coordinadores):** mismo patrón, con especialidad fija según el coordinador logueado.
- **Carrito rojo:** checklist con 3 botones por insumo (Presente/Faltante/Caducado).
- **Casos clínicos:** más extenso, el dictado de voz es central aquí; alumno/especialidad/catedrático se seleccionan por lista, nunca tecleados.
- Los motivos predefinidos son un catálogo editable por administración (`motivos_catalogo`), igual que el catálogo del carrito rojo.

## Cuentas que el usuario debe crear

- Supabase (gratis) → proyecto nuevo.
- Expo/EAS (gratis) → para compilar con dev client (necesario cuando se agregue voz).
- Apple Developer Program ($99 USD/año) → para instalar builds de prueba en iPhones.
- Google Play Console (~$25 USD, pago único) → solo al publicar en Play Store.

## Estructura del proyecto

```
uniceyesov-reportes/
├── apps/mobile/                      # Expo (React Native), expo-router
├── packages/
│   ├── shared-types/                 # tipos, catálogos y esquemas zod compartidos
│   └── report-logic/                 # lógica de validación/creación de reportes, sin UI
├── supabase/
│   ├── migrations/                   # esquema SQL, en orden
│   └── seed.sql                      # especialidades + motivos + catálogo carrito rojo
└── future-whatsapp-bot/              # placeholder, no se construye aún
```

`packages/report-logic` es la pieza clave para que, en el futuro, un bot de WhatsApp reutilice exactamente la misma lógica de creación de reportes que usa la app móvil.

## Modelo de datos (tabla base + detalle por tipo)

Tabla `reports` con campos comunes + una tabla de detalle por tipo (FKs reales, no todo JSONB), porque los 5 tipos de reporte son fijos y conocidos. Tablas principales: `profiles`, `especialidades`, `coordinadores_especialidad`, `reports`, `uniforme_reportes` / `bioseguridad_reportes` / `especialidad_reportes`, `motivos_catalogo`, `carritos_rojos` / `carrito_rojo_catalogo_insumos` / `carrito_rojo_revisiones` / `carrito_rojo_items_revisados`, `casos_clinicos`, `reporte_adjuntos`, `consolidados_mensuales` / `consolidados_mensuales_reportes`, `reportes_auditoria`.

RLS: alumno ve/inserta lo propio; coordinador ve/gestiona lo de su especialidad; administración ve y gestiona todo; catálogos y consolidados solo los administra/genera administración.

## Captura por voz

`expo-speech-recognition` (nativo, gratis). Requiere EAS Build con dev client (no corre en Expo Go). Componente `VoiceDictationField`: dicta, muestra transcripción parcial, texto final editable antes de enviar. Si no está disponible, cae a texto plano — la voz nunca bloquea el flujo.

## Consolidado mensual y exportación

Función Postgres `fn_generar_consolidado_mensual(periodo)` agrega conteos y guarda un snapshot congelado. Se invoca por cron mensual y por botón manual de administración (misma lógica). Exportación a PDF vía Edge Function (`pdf-lib`), guardado en Storage, compartible desde la app.

## Fases de construcción

0. **Fundación** — monorepo, Supabase + migraciones base, Auth, navegación + login. ✅ **Hecho**
1. **Uniforme end-to-end** — formulario, guardado, historial. ✅ **Hecho**
1b. **Voz** — `expo-speech-recognition` + `VoiceDictationField`, build con EAS dev client. ⏳ Pendiente
2. **Bioseguridad, Especialidad, Carrito Rojo** — mismo patrón que Uniforme. ⏳ Pendiente
3. **Casos clínicos** — formulario extendido + aprobación + auditoría. ⏳ Pendiente
4. **Consolidado mensual** — agregación, Edge Functions, exportación PDF. ⏳ Pendiente
5. **(futuro) Bot de WhatsApp** — servicio separado reutilizando `report-logic`. Fuera de alcance por ahora.

## Verificación

- Cada fase se prueba corriendo la app contra el proyecto Supabase real (no mocks), con un usuario de prueba por rol.
- Antes de cerrar cada fase: crear un reporte end-to-end desde la app, confirmar que aparece en el historial correctamente, y que otro rol no puede verlo/editarlo si no debería.
- Fase 4 se verifica generando un consolidado con datos de prueba y confirmando que el PDF refleja los conteos correctos.
