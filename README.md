# Borcelle — Practica SENA (SEMI-PRACTICA-FRONTEND)

**Ficha:** 3483972
**Autores:** Miguel Angel Marin Lopez · Sebastian Muñoz Zapata · Juan Camilo Valencia Sanchez

Proyecto de la barbería Borcelle con:
- Caja de búsqueda (`/`)
- Resultados de búsqueda, máx. 4 (`/items?search=`)
- Detalle del servicio (`/items/:id`)
- Catálogo completo agrupado por categoría, sin límite (`/servicios`) — para cuando el usuario no sabe qué buscar.
- Formulario de reserva de cita, integrado a la misma app (`/reservar`), guarda la reserva en MySQL.
- API propia (`/api/items?q=`) inspirada en el formato de MercadoLibre, pero con datos propios de la barbería, guardados en MySQL.

Todo el sitio es una sola app Node/Express con vistas EJS (navbar y buscador siempre visibles en cualquier página). Ya no existe una carpeta de sitio estático aparte: eso era lo que causaba que al entrar a "Reservar Cita" se perdiera la caja de búsqueda y no se pudiera volver. Ahora "Reservar Cita" es una vista más de la misma app.

No usa PHP, no genera PDFs, y no llama a la API real de MercadoLibre (evita el login OAuth que exige desde 2025). Es una API propia con esa misma forma de datos.

## 1. Requisitos previos

Instala esto una sola vez en tu computador:

1. **Node.js** (versión 18 o superior): https://nodejs.org — descarga la versión LTS e instálala como cualquier programa.
   Verifica en una terminal:
   ```
   node -v
   npm -v
   ```
2. **MySQL**: la forma más simple para empezar desde cero es instalar **XAMPP** (https://www.apachefriends.org) que trae MySQL listo, o instalar **MySQL Community Server** directo (https://dev.mysql.com/downloads/mysql/).
   - Si usas XAMPP: abre el panel de XAMPP y dale "Start" solo al módulo **MySQL** (no hace falta Apache ni PHP).
   - Anota el usuario (por defecto `root`) y la contraseña (por defecto vacía en XAMPP).

No necesitas phpMyAdmin para que el proyecto funcione: Node se conecta a MySQL directamente con la librería `mysql2`. Si quieres mirar las tablas de forma visual, phpMyAdmin (que viene con XAMPP) es opcional.

## 2. Descomprimir y entrar al proyecto

```bash
cd ruta/donde/descomprimiste/borcelle-app
```

## 3. Instalar las dependencias de Node

```bash
npm install
```

Esto lee el `package.json` e instala Express, EJS, dotenv y mysql2.

## 4. Configurar las variables de entorno

Copia el archivo de ejemplo:

```bash
cp .env.example .env
```

Abre `.env` y ajusta si hace falta:
- `DB_USER` / `DB_PASSWORD`: los mismos que uses para entrar a MySQL (en XAMPP por defecto es `root` sin contraseña).
- `PORT`: puerto donde correrá la app (3000 por defecto).

## 5. Crear la base de datos

Con MySQL corriendo, ejecuta:

```bash
npm run db:init
```

Esto crea la base de datos `borcelle` y sus tablas (`categories`, `services`, `search_log`, `bookings`), y carga 20 servicios de ejemplo repartidos en cortes (incluye varios tipos de fade, undercut, pompadour, etc.), barba, color, combos y cuidado facial.

Si prefieres hacerlo manualmente en vez del script:
```bash
mysql -u root -p < src/db/schema.sql
```

## 6. Levantar el servidor

```bash
npm start
```

o en modo desarrollo (se reinicia solo al guardar cambios):
```bash
npm run dev
```

Deberías ver en consola:
```
Borcelle corriendo en http://localhost:3000
  -> Conexion a MySQL OK.
  -> App: http://localhost:3000
```

## 7. Probar todo

- Caja de búsqueda: http://localhost:3000/
- Busca por ejemplo "corte", "fade" o "barba"
- Resultados: http://localhost:3000/items?search=corte
- Detalle: http://localhost:3000/items/BCL001
- Catálogo completo: http://localhost:3000/servicios
- Reservar cita: http://localhost:3000/reservar
- API: http://localhost:3000/api/items?q=corte
- API detalle: http://localhost:3000/api/items/BCL001

Prueba especialmente el flujo completo: entra por `/`, dale a "Reservar Cita" en el menú, llena el formulario y confírmalo. Luego usa el navbar para volver a buscar — la caja de búsqueda sigue ahí siempre, porque el navbar es el mismo en todas las páginas.

## 8. Estructura del proyecto

```
borcelle-app/
├── server.js                  # arranque de Express
├── package.json
├── .env.example
├── src/
│   ├── config/db.js           # conexión mysql2 (pool)
│   ├── db/
│   │   ├── schema.sql         # CREATE DATABASE + datos de ejemplo (20 servicios)
│   │   └── init.js            # script "npm run db:init"
│   ├── services/catalog.js    # consultas a MySQL, arma el JSON tipo MercadoLibre
│   ├── controllers/           # apiController.js, viewsController.js
│   └── routes/                # api.js, views.js
├── views/                     # EJS: search, results, detail, servicios, reservar, error + partials
├── public/
│   ├── css/style.css          # estilos de todas las vistas
│   └── img/
│       ├── (fotos generales: logo, banner, iconos)
│       └── servicios/         # AQUI van las fotos de cada servicio (ver LEEME.txt adentro)
```

## 9. Imágenes de los servicios

Las 20 fotos de los servicios ya están puestas en `public/img/servicios/`, con el nombre exacto que espera cada servicio en `src/db/schema.sql`. No hay que hacer nada más — si en el futuro agregas un servicio nuevo, solo copia la foto ahí con el mismo nombre que uses en la columna `picture`.

## 10. Agregar o editar servicios

Los servicios viven en la tabla `services` de MySQL. Puedes:
- Editarlos directo con una consulta SQL (`UPDATE services SET ... WHERE id = 'BCL001';`)
- O agregar filas nuevas siguiendo el mismo formato que en `src/db/schema.sql`.

## 11. Reservas de cita

Cada envío del formulario `/reservar` se guarda en la tabla `bookings` (nombre, correo, teléfono, sede, servicio, fecha, hora, comentarios). Puedes consultarlas con:
```sql
SELECT b.*, s.title AS servicio_nombre
FROM bookings b
JOIN services s ON s.id = b.servicio_id
ORDER BY b.created_at DESC;
```

## 12. Subir a GitHub (como pide el entregable)

```bash
git init
git add .
git commit -m "Practica SENA - Borcelle: buscador de servicios y reserva de citas con Node, Express y MySQL"
git branch -M main
git remote add origin https://github.com/tu-usuario/borcelle.git
git push -u origin main
```
(Recuerda no subir el archivo `.env` — ya está en `.gitignore`.)

## 13. Autores

- Miguel Angel Marin Lopez
- Sebastian Muñoz Zapata
- Juan Camilo Valencia Sanchez

Ficha: 3483972 — Centro de Textil y Gestión Industrial, SENA.
