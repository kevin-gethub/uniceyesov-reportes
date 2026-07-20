# Bot de WhatsApp (Fase 5 — futuro, no construido aún)

Este directorio es un placeholder. Cuando se decida agregar la integración de WhatsApp:

- Reutilizará la lógica de `packages/report-logic` (las mismas funciones de validación/creación de reportes que usa la app móvil), en lugar de reimplementarla.
- Insertará reportes vía una nueva Edge Function de Supabase (`ingest-whatsapp-report`, con service role), etiquetando `reports.source = 'whatsapp'`.
- Requiere una tabla `contactos_whatsapp` (teléfono → `profile_id`) para resolver quién envió el mensaje.
- Decisión pendiente: API oficial de Meta (Cloud API) vs. librería no oficial (Baileys) — ver conversación con el usuario para el análisis de costos/riesgos de cada opción.
