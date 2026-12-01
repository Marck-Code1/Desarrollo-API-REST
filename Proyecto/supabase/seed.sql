-- Datos iniciales (seed) para marcas y sodas en Supabase
-- Ejecutar después de schema.sql en el SQL Editor de Supabase.

-- 1. Insertar marcas
insert into public.marcas (nombre, pais_origen) values
  ('The Coca-Cola Company', 'Estados Unidos'),
  ('PepsiCo', 'Estados Unidos'),
  ('Keurig Dr Pepper', 'Estados Unidos'),
  ('Novamex (Jarritos)', 'México'),
  ('Grupo Peñafiel', 'México'),
  ('Del Valle / Jugos del Valle', 'México'),
  ('AJE Group', 'Perú'),
  ('Arca Continental', 'México'),
  ('Corporación Lindley', 'Perú'),
  ('AmBev', 'Brasil'),
  ('A.G. Barr', 'Reino Unido'),
  ('Kimura Drink', 'Japón'),
  ('Bundaberg Brewed Drinks', 'Australia'),
  ('Sanpellegrino', 'Italia'),
  ('Jones Soda Co.', 'Estados Unidos'),
  ('Faygo', 'Estados Unidos')
on conflict (nombre) do nothing;

-- 2. Insertar sodas variadas (normales y de sabor, nacionales e internacionales)
with m as (
  select id, nombre from public.marcas
)
insert into public.sodas (nombre, tipo, marca_id, sabor, presentacion_ml, sin_azucar, descripcion)
values
  -- Normales / Cola / Clásicas
  ('Coca Cola', 'normal', (select id from m where nombre = 'The Coca-Cola Company'), 'Cola', 355, false, 'Refresco de cola clásico original.'),
  ('Coca Cola Zero Azúcar', 'normal', (select id from m where nombre = 'The Coca-Cola Company'), 'Cola', 355, true, 'Refresco de cola sin azúcar ni calorías.'),
  ('Pepsi', 'normal', (select id from m where nombre = 'PepsiCo'), 'Cola', 355, false, 'Refresco de cola dulce y refrescante.'),
  ('Pepsi Black', 'normal', (select id from m where nombre = 'PepsiCo'), 'Cola', 355, true, 'Versión sin azúcar de Pepsi con sabor intenso.'),
  ('Big Cola', 'normal', (select id from m where nombre = 'AJE Group'), 'Cola', 500, false, 'Refresco de cola latinoamericano de presentación grande.'),
  ('RC Cola', 'normal', (select id from m where nombre = 'Keurig Dr Pepper'), 'Cola', 355, false, 'Royal Crown Cola, receta clásica estadounidense.'),

  -- De sabor: Clásicas / Especiadas / Root Beer / Ginger
  ('Doctor Pepper', 'de-sabor', (select id from m where nombre = 'Keurig Dr Pepper'), '23 sabores', 355, false, 'Mezcla icónica de 23 sabores frutales y especiados.'),
  ('Dr Pepper Cream Soda', 'de-sabor', (select id from m where nombre = 'Keurig Dr Pepper'), 'Vainilla y 23 sabores', 355, false, 'Fusión de Dr Pepper con crema de vainilla.'),
  ('A&W Root Beer', 'de-sabor', (select id from m where nombre = 'Keurig Dr Pepper'), 'Cerveza de raíz', 355, false, 'Root beer cremosa con notas de vainilla y sasafrás.'),
  ('Mug Root Beer', 'de-sabor', (select id from m where nombre = 'PepsiCo'), 'Cerveza de raíz', 355, false, 'Root beer sin cafeína de sabor dulce y espumoso.'),
  ('Canada Dry Ginger Ale', 'de-sabor', (select id from m where nombre = 'Keurig Dr Pepper'), 'Jengibre', 355, false, 'Refresco suave elaborado con extracto de jengibre.'),
  ('Schweppes Agua Tónica', 'de-sabor', (select id from m where nombre = 'The Coca-Cola Company'), 'Quinina cítrica', 355, false, 'Agua tónica carbonatada con notas amargas de quinina.'),

  -- De sabor: Cítricas y Lima-Limón
  ('Sprite', 'de-sabor', (select id from m where nombre = 'The Coca-Cola Company'), 'Lima-Limón', 355, false, 'Refresco transparente de lima-limón sin cafeína.'),
  ('7Up', 'de-sabor', (select id from m where nombre = 'Keurig Dr Pepper'), 'Lima-Limón', 355, false, 'Refresco burbujeante con sabor natural a lima-limón.'),
  ('Fresca', 'de-sabor', (select id from m where nombre = 'The Coca-Cola Company'), 'Toronja', 355, false, 'Refresco cítrico sabor toronja muy refrescante.'),
  ('Squirt', 'de-sabor', (select id from m where nombre = 'Keurig Dr Pepper'), 'Toronja', 355, false, 'Refresco de toronja con toque ácido y dulce.'),
  ('Mountain Dew', 'de-sabor', (select id from m where nombre = 'PepsiCo'), 'Cítricos', 355, false, 'Refresco cítrico con cafeína de color neón.'),
  ('Mountain Dew Baja Blast', 'de-sabor', (select id from m where nombre = 'PepsiCo'), 'Lima tropical', 355, false, 'Variante tropical de lima muy popular.'),

  -- De sabor: Manzana, Naranja, Uva, Fresa
  ('Manzanita Sol', 'de-sabor', (select id from m where nombre = 'PepsiCo'), 'Manzana', 355, false, 'Refresco mexicano clásico sabor manzana roja.'),
  ('Sidral Mundet', 'de-sabor', (select id from m where nombre = 'The Coca-Cola Company'), 'Manzana', 355, false, 'Refresco de manzana pasteurizada tradicional en México.'),
  ('Sidral Mundet Verde', 'de-sabor', (select id from m where nombre = 'The Coca-Cola Company'), 'Manzana verde', 355, false, 'Sabor manzana verde con toque ácido.'),
  ('Mirinda', 'de-sabor', (select id from m where nombre = 'PepsiCo'), 'Naranja', 355, false, 'Refresco frutal clásico sabor naranja.'),
  ('Fanta Naranja', 'de-sabor', (select id from m where nombre = 'The Coca-Cola Company'), 'Naranja', 355, false, 'Refresco burbujeante sabor naranja dulce.'),
  ('Fanta Fresa', 'de-sabor', (select id from m where nombre = 'The Coca-Cola Company'), 'Fresa', 355, false, 'Refresco dulce sabor fresa.'),
  ('Fanta Uva', 'de-sabor', (select id from m where nombre = 'The Coca-Cola Company'), 'Uva', 355, false, 'Refresco frutal sabor uva.'),
  ('Crush Naranja', 'de-sabor', (select id from m where nombre = 'Keurig Dr Pepper'), 'Naranja', 355, false, 'Soda americana clásica sabor naranja.'),
  ('Sangría Señorial', 'de-sabor', (select id from m where nombre = 'Grupo Peñafiel'), 'Sangría / Uva', 355, false, 'Refresco mexicano sin alcohol con sabor a sangría.'),

  -- De sabor: Jarritos y Peñafiel (sabores mexicanos)
  ('Jarritos Mandarina', 'de-sabor', (select id from m where nombre = 'Novamex (Jarritos)'), 'Mandarina', 370, false, 'Soda mexicana endulzada con azúcar de caña sabor mandarina.'),
  ('Jarritos Tamarindo', 'de-sabor', (select id from m where nombre = 'Novamex (Jarritos)'), 'Tamarindo', 370, false, 'Refresco artesanal mexicano sabor tamarindo.'),
  ('Jarritos Piña', 'de-sabor', (select id from m where nombre = 'Novamex (Jarritos)'), 'Piña', 370, false, 'Soda tropical sabor piña natural.'),
  ('Jarritos Guayaba', 'de-sabor', (select id from m where nombre = 'Novamex (Jarritos)'), 'Guayaba', 370, false, 'Soda exótica mexicana sabor guayaba rosa.'),
  ('Jarritos Jamaica', 'de-sabor', (select id from m where nombre = 'Novamex (Jarritos)'), 'Flor de jamaica', 370, false, 'Refresco sabor flor de jamaica ligeramente ácido.'),
  ('Peñafiel Naranjada', 'de-sabor', (select id from m where nombre = 'Grupo Peñafiel'), 'Naranja mineral', 355, false, 'Agua mineral de manantial con jugo de naranja.'),
  ('Peñafiel Limonada', 'de-sabor', (select id from m where nombre = 'Grupo Peñafiel'), 'Limón mineral', 355, false, 'Agua mineral con sabor natural a limón.'),
  ('Topo Chico Twist Limón', 'de-sabor', (select id from m where nombre = 'Arca Continental'), 'Limón mineral', 355, true, 'Agua mineral gasificada con esencia de limón sin calorías.'),

  -- De sabor: Internacionales y diferentes
  ('Inca Kola', 'de-sabor', (select id from m where nombre = 'Corporación Lindley'), 'Hierba luisa', 355, false, 'La bebida dorada del Perú con sabor dulce a hierba luisa.'),
  ('Guaraná Antarctica', 'de-sabor', (select id from m where nombre = 'AmBev'), 'Guaraná', 350, false, 'Refresco brasileño elaborado con fruto amazónico de guaraná.'),
  ('Irn-Bru', 'de-sabor', (select id from m where nombre = 'A.G. Barr'), 'Cítrico especiado', 330, false, 'Icónico refresco escocés de color naranja brillante.'),
  ('Ramune Original', 'de-sabor', (select id from m where nombre = 'Kimura Drink'), 'Lima-Limón dulce', 200, false, 'Soda japonesa en botella Codd con canica de vidrio.'),
  ('Ramune Melón', 'de-sabor', (select id from m where nombre = 'Kimura Drink'), 'Melón verde', 200, false, 'Soda japonesa sabor melón dulce.'),
  ('Bundaberg Ginger Beer', 'de-sabor', (select id from m where nombre = 'Bundaberg Brewed Drinks'), 'Jengibre fermentado', 375, false, 'Cerveza de jengibre australiana fermentada artesanalmente.'),
  ('Sanpellegrino Chinotto', 'de-sabor', (select id from m where nombre = 'Sanpellegrino'), 'Naranja amarga chinotto', 330, false, 'Refresco italiano agridulce de extracto de chinotto.'),
  ('Jones Soda Berry Lemonade', 'de-sabor', (select id from m where nombre = 'Jones Soda Co.'), 'Moras y limón', 355, false, 'Soda artesanal estadounidense con sabor a moras y limonada.'),
  ('Faygo Rock & Rye', 'de-sabor', (select id from m where nombre = 'Faygo'), 'Cereza y crema', 355, false, 'Soda clásica de Detroit con mezcla de cereza y vainilla.')
on conflict (nombre, presentacion_ml) do nothing;
