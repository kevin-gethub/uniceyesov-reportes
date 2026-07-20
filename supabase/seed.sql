-- Datos semilla: especialidades clinicas
insert into especialidades (nombre) values
  ('Cirugía Bucal'),
  ('Implantología Oral'),
  ('Ortodoncia y Ortopedia Maxilofacial'),
  ('Endodoncia'),
  ('Rehabilitación Integral y Estética Avanzada')
on conflict (nombre) do nothing;

-- Motivos predefinidos (chips) para reportes de uniforme
insert into motivos_catalogo (report_type, etiqueta, orden) values
  ('uniforme', 'Sin bata', 1),
  ('uniforme', 'Sin cofia', 2),
  ('uniforme', 'Sin cubrebocas', 3),
  ('uniforme', 'Calzado inadecuado', 4),
  ('uniforme', 'Uniforme sucio/dañado', 5),
  ('uniforme', 'Uñas largas/esmalte', 6),
  ('uniforme', 'Sin gafete', 7);

-- Motivos predefinidos (chips) para reportes de bioseguridad
insert into motivos_catalogo (report_type, etiqueta, orden) values
  ('bioseguridad', 'No lavado de manos', 1),
  ('bioseguridad', 'Sin guantes', 2),
  ('bioseguridad', 'Manejo inadecuado de residuos', 3),
  ('bioseguridad', 'Instrumental sin esterilizar', 4),
  ('bioseguridad', 'Superficie sin desinfectar', 5),
  ('bioseguridad', 'Sin lentes/careta de protección', 6),
  ('bioseguridad', 'Reutilización de material desechable', 7);

-- Catalogo base de insumos del carrito rojo (ajustable por administracion despues, sin tocar codigo)
insert into carrito_rojo_catalogo_insumos (nombre, categoria, unidad_medida, orden) values
  ('Epinefrina (adrenalina) ampolleta', 'Medicamento', 'ampolleta', 1),
  ('Difenhidramina ampolleta', 'Medicamento', 'ampolleta', 2),
  ('Hidrocortisona ampolleta', 'Medicamento', 'ampolleta', 3),
  ('Salbutamol en aerosol', 'Medicamento', 'pieza', 4),
  ('Nitroglicerina sublingual', 'Medicamento', 'tableta', 5),
  ('Glucosa al 50%', 'Medicamento', 'ampolleta', 6),
  ('Solución salina 0.9% 250ml', 'Soluciones', 'bolsa', 7),
  ('Guantes de látex', 'Material de barrera', 'caja', 8),
  ('Cánulas de Guedel (juego)', 'Vía aérea', 'juego', 9),
  ('Bolsa válvula mascarilla (ambú)', 'Vía aérea', 'pieza', 10),
  ('Tanque de oxígeno portátil', 'Vía aérea', 'pieza', 11),
  ('Jeringas desechables 5-10ml', 'Material', 'pieza', 12),
  ('Torundas alcoholadas', 'Material', 'paquete', 13),
  ('Baumanómetro', 'Equipo', 'pieza', 14),
  ('Estetoscopio', 'Equipo', 'pieza', 15),
  ('Oxímetro de pulso', 'Equipo', 'pieza', 16),
  ('Desfibrilador (DEA)', 'Equipo', 'pieza', 17)
on conflict do nothing;

-- Carrito rojo por defecto (ajustar nombre/ubicacion segun clinicas reales de la escuela)
insert into carritos_rojos (nombre, ubicacion) values
  ('Carrito Rojo Principal', 'Clínica General')
on conflict do nothing;
