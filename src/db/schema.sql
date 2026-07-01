-- ============================================================
-- Base de datos del proyecto Borcelle (barberia)
-- Se ejecuta directamente contra MySQL, sin phpMyAdmin.
-- Como correrlo:
--   mysql -u root -p < src/db/schema.sql
--   (o) npm run db:init
-- ============================================================

CREATE DATABASE IF NOT EXISTS borcelle
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE borcelle;

-- Categorias de servicios (Cortes, Barba, Color, etc.)
CREATE TABLE IF NOT EXISTS categories (
  id    INT PRIMARY KEY AUTO_INCREMENT,
  name  VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB;

-- Servicios que ofrece la barberia. Hace las veces de "productos"
-- en el formato que pide la guia de SENA (id, title, price, picture, etc).
CREATE TABLE IF NOT EXISTS services (
  id             VARCHAR(30) PRIMARY KEY,
  title          VARCHAR(255) NOT NULL,
  category_id    INT NOT NULL,
  price_currency VARCHAR(10) DEFAULT 'COP',
  price_amount   INT NOT NULL,
  price_decimals INT DEFAULT 0,
  picture        VARCHAR(500),
  `condition`    VARCHAR(30) DEFAULT 'new',
  free_shipping  TINYINT(1) DEFAULT 0,
  sold_quantity  INT DEFAULT 0,
  description    TEXT,
  FOREIGN KEY (category_id) REFERENCES categories(id)
) ENGINE=InnoDB;

-- Log simple de busquedas, para poder ver actividad real en la base de datos.
CREATE TABLE IF NOT EXISTS search_log (
  id            INT PRIMARY KEY AUTO_INCREMENT,
  query         VARCHAR(255) NOT NULL,
  results_count INT DEFAULT 0,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Reservas hechas desde el formulario "Reservar cita" de la app.
CREATE TABLE IF NOT EXISTS bookings (
  id            INT PRIMARY KEY AUTO_INCREMENT,
  nombre        VARCHAR(150) NOT NULL,
  correo        VARCHAR(150) NOT NULL,
  telefono      VARCHAR(30) NOT NULL,
  sede          VARCHAR(150) NOT NULL,
  servicio_id   VARCHAR(30) NOT NULL,
  fecha         DATE NOT NULL,
  hora          TIME NULL,
  comentarios   TEXT NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (servicio_id) REFERENCES services(id)
) ENGINE=InnoDB;

-- ============================================================
-- Datos de ejemplo (servicios reales de una barberia)
-- ============================================================

INSERT INTO categories (name) VALUES
  ('Cortes'), ('Barba'), ('Color'), ('Combos'), ('Cuidado facial')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- NOTA SOBRE IMAGENES:
-- Cada servicio apunta a una ruta dentro de /public/img/servicios/.
-- Esa carpeta esta vacia a proposito: solo pon ahi el archivo con el
-- MISMO NOMBRE que aparece en la columna "picture" (quitando /img/...)
-- y la imagen va a aparecer sola, sin tocar nada de codigo.
-- Ejemplo: para BCL001 pon tu foto en public/img/servicios/corte-clasico.jpg

INSERT INTO services
  (id, title, category_id, price_currency, price_amount, price_decimals, picture, `condition`, free_shipping, sold_quantity, description)
VALUES
  -- ---------------- CORTES ----------------
  ('BCL001', 'Corte clasico a tijera y maquina', 1, 'COP', 35000, 0,
   '/img/servicios/corte-clasico.jpg', 'new', 0, 214,
   'Corte tradicional realizado a tijera y maquina, incluye lavado y peinado final. Ideal para mantener un look prolijo y profesional.'),

  ('BCL007', 'Corte fade bajo (low fade)', 1, 'COP', 38000, 0,
   '/img/servicios/fade-bajo.jpg', 'new', 0, 301,
   'Degradado suave que arranca cerca de las orejas, ideal para un cambio sutil manteniendo largo en la parte superior.'),

  ('BCL008', 'Corte fade medio (mid fade)', 1, 'COP', 40000, 0,
   '/img/servicios/fade-medio.jpg', 'new', 0, 258,
   'Degradado que comienza a la altura de las sienes, el punto medio entre un cambio notorio y un estilo versatil para el dia a dia.'),

  ('BCL009', 'Corte fade alto (high fade)', 1, 'COP', 42000, 0,
   '/img/servicios/fade-alto.jpg', 'new', 0, 276,
   'Degradado marcado que sube hasta la parte alta de la cabeza, look moderno y de alto contraste, muy popular entre los jovenes.'),

  ('BCL010', 'Corte skin fade (a piel)', 1, 'COP', 45000, 0,
   '/img/servicios/skin-fade.jpg', 'new', 0, 189,
   'Degradado extremo que llega hasta la piel en los laterales, para un acabado limpio y de alto impacto visual.'),

  ('BCL011', 'Corte undercut', 1, 'COP', 42000, 0,
   '/img/servicios/undercut.jpg', 'new', 0, 132,
   'Laterales muy cortos con contraste marcado frente a la parte superior larga, ideal para peinar hacia atras o de lado.'),

  ('BCL012', 'Corte pompadour', 1, 'COP', 45000, 0,
   '/img/servicios/pompadour.jpg', 'new', 0, 98,
   'Estilo clasico con volumen hacia arriba y atras en la zona frontal, laterales cortos, incluye peinado con producto.'),

  ('BCL013', 'Corte texturizado con tijera', 1, 'COP', 40000, 0,
   '/img/servicios/texturizado.jpg', 'new', 0, 121,
   'Corte a tijera que le da movimiento y textura natural al cabello, perfecto para looks desordenados con estilo.'),

  ('BCL014', 'Corte infantil (niños)', 1, 'COP', 28000, 0,
   '/img/servicios/corte-infantil.jpg', 'new', 0, 167,
   'Corte pensado para los mas pequeños de la casa, en un ambiente comodo y con paciencia de nuestros barberos.'),

  -- ---------------- BARBA ----------------
  ('BCL003', 'Afeitado clasico con navaja', 2, 'COP', 28000, 0,
   '/img/servicios/afeitado-clasico.jpg', 'new', 0, 97,
   'Afeitado tradicional con navaja, toalla caliente y crema pre-afeitado, finalizado con locion calmante.'),

  ('BCL015', 'Perfilado y diseño de barba', 2, 'COP', 25000, 0,
   '/img/servicios/perfilado-barba.jpg', 'new', 0, 203,
   'Delineado preciso del contorno de la barba con navaja y maquina, define el estilo y le da un acabado nitido.'),

  ('BCL016', 'Arreglo de barba con tijera', 2, 'COP', 22000, 0,
   '/img/servicios/arreglo-barba-tijera.jpg', 'new', 0, 145,
   'Recorte a tijera para mantener el largo y la forma de la barba sin perder densidad, ideal para barbas largas.'),

  -- ---------------- COLOR ----------------
  ('BCL004', 'Coloracion y mechas', 3, 'COP', 90000, 0,
   '/img/servicios/color-mechas.jpg', 'new', 0, 42,
   'Servicio de coloracion completa o mechas, incluye asesoria de tono, aplicacion y tratamiento post-color.'),

  ('BCL018', 'Cobertura de canas', 3, 'COP', 55000, 0,
   '/img/servicios/cobertura-canas.jpg', 'new', 0, 76,
   'Tinte especializado para cubrir canas de forma natural, manteniendo un aspecto uniforme y de larga duracion.'),

  ('BCL019', 'Diseño de barba con color', 3, 'COP', 48000, 0,
   '/img/servicios/color-barba.jpg', 'new', 0, 34,
   'Coloracion enfocada en la barba para disimular canas o intensificar el tono, con productos especificos para vello facial.'),

  -- ---------------- COMBOS ----------------
  ('BCL002', 'Corte + diseño de barba', 4, 'COP', 55000, 0,
   '/img/servicios/corte-barba.jpg', 'new', 0, 189,
   'Combo de corte de cabello y perfilado de barba con navaja, incluye toalla caliente y aceite hidratante.'),

  ('BCL005', 'Combo ejecutivo (corte + barba + cejas)', 4, 'COP', 85000, 0,
   '/img/servicios/combo-ejecutivo.jpg', 'new', 1, 156,
   'El combo mas completo: corte, arreglo de barba y perfilado de cejas. Envio de recordatorio de cita sin costo.'),

  ('BCL020', 'Combo fade + barba + cejas', 4, 'COP', 65000, 0,
   '/img/servicios/combo-fade-barba-cejas.jpg', 'new', 1, 112,
   'Corte fade a eleccion, perfilado de barba y diseño de cejas, el pack completo para un look renovado.'),

  ('BCL021', 'Combo padre e hijo', 4, 'COP', 58000, 0,
   '/img/servicios/combo-padre-hijo.jpg', 'new', 1, 64,
   'Dos cortes clasicos, uno para el papa y otro para el niño, en el mismo turno y con precio especial.'),

  -- ---------------- CUIDADO FACIAL ----------------
  ('BCL022', 'Diseño y perfilado de cejas', 5, 'COP', 18000, 0,
   '/img/servicios/perfilado-cejas.jpg', 'new', 0, 187,
   'Perfilado de cejas con navaja o pinza para enmarcar el rostro sin perder naturalidad.')
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  category_id = VALUES(category_id),
  price_amount = VALUES(price_amount),
  picture = VALUES(picture),
  description = VALUES(description);

-- Elimina servicios descontinuados si ya existian de una version anterior
-- de la base de datos (barba hidratante, limpieza facial, exfoliacion).
DELETE FROM services WHERE id IN ('BCL017', 'BCL006', 'BCL023');
