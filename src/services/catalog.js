const { pool } = require('../config/db');

const AUTHOR = {
  name: process.env.AUTHOR_NAME || 'Miguel Angel Marin Lopez, Sebastian Muñoz Zapata, Juan Camilo Valencia Sanchez',
  ficha: process.env.AUTHOR_FICHA || '3483972',
};

function formatItem(row) {
  return {
    id: row.id,
    title: row.title,
    price: {
      currency: row.price_currency,
      amount: row.price_amount,
      decimals: row.price_decimals,
    },
    picture: row.picture,
    condition: row.condition,
    free_shipping: Boolean(row.free_shipping),
  };
}

// Busca servicios por texto (en el titulo) y arma el breadcrumb con la
// categoria que mas resultados obtuvo, tal como pide la guia.
async function searchItems(query) {
  const like = `%${query}%`;

  const [rows] = await pool.query(
    `SELECT s.*, c.name AS category_name
     FROM services s
     JOIN categories c ON c.id = s.category_id
     WHERE s.title LIKE ? OR c.name LIKE ?
     LIMIT 4`,
    [like, like]
  );

  await pool.query(
    'INSERT INTO search_log (query, results_count) VALUES (?, ?)',
    [query, rows.length]
  );

  let topCategory = null;
  if (rows.length) {
    const counts = {};
    rows.forEach((r) => {
      counts[r.category_name] = (counts[r.category_name] || 0) + 1;
    });
    topCategory = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
  }

  return {
    author: AUTHOR,
    categories: topCategory ? ['Barberia Borcelle', 'Servicios', topCategory] : [],
    items: rows.map(formatItem),
  };
}

// Detalle de un servicio por id, con su propia categoria en el breadcrumb.
async function getItemDetail(id) {
  const [rows] = await pool.query(
    `SELECT s.*, c.name AS category_name
     FROM services s
     JOIN categories c ON c.id = s.category_id
     WHERE s.id = ?`,
    [id]
  );

  if (!rows.length) {
    const err = new Error(`Servicio ${id} no encontrado`);
    err.notFound = true;
    throw err;
  }

  const row = rows[0];

  return {
    author: AUTHOR,
    categories: ['Barberia Borcelle', 'Servicios', row.category_name],
    item: {
      ...formatItem(row),
      sold_quantity: row.sold_quantity,
      descripcion: row.description,
    },
  };
}

// Lista completa de servicios (id + titulo) para poblar el <select> del
// formulario de "Reservar cita".
async function getAllServicesBasic() {
  const [rows] = await pool.query(
    `SELECT s.id, s.title, c.name AS category_name
     FROM services s
     JOIN categories c ON c.id = s.category_id
     ORDER BY c.name, s.title`
  );
  return rows.map((r) => ({ id: r.id, title: r.title, category: r.category_name }));
}

// Catalogo completo, SIN limite, agrupado por categoria. Se usa en
// "Servicios & Precios" para que el usuario vea todo lo que hay sin
// tener que adivinar que buscar (la busqueda por texto si mantiene el
// tope de 4 resultados).
async function getFullCatalog() {
  const [rows] = await pool.query(
    `SELECT s.*, c.name AS category_name
     FROM services s
     JOIN categories c ON c.id = s.category_id
     ORDER BY c.name, s.title`
  );

  const groups = {};
  rows.forEach((row) => {
    if (!groups[row.category_name]) groups[row.category_name] = [];
    groups[row.category_name].push(formatItem(row));
  });

  return Object.entries(groups).map(([name, items]) => ({ name, items }));
}

module.exports = { searchItems, getItemDetail, getAllServicesBasic, getFullCatalog };
