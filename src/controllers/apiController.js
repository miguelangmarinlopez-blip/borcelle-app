const { searchItems, getItemDetail } = require('../services/catalog');

// GET /api/items?q=
async function getItems(req, res) {
  const q = req.query.q;
  if (!q || !q.trim()) {
    return res.status(400).json({ error: 'Falta el parametro "q" en la query string.' });
  }

  try {
    const data = await searchItems(q);
    res.json(data);
  } catch (err) {
    console.error('[api] Error en /api/items:', err.message);
    res.status(500).json({ error: 'server_error', message: 'No se pudo completar la busqueda.' });
  }
}

// GET /api/items/:id
async function getItemById(req, res) {
  try {
    const data = await getItemDetail(req.params.id);
    res.json(data);
  } catch (err) {
    if (err.notFound) {
      return res.status(404).json({ error: 'not_found', message: err.message });
    }
    console.error('[api] Error en /api/items/:id:', err.message);
    res.status(500).json({ error: 'server_error', message: 'No se pudo obtener el detalle.' });
  }
}

module.exports = { getItems, getItemById };
