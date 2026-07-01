const { searchItems, getItemDetail, getAllServicesBasic, getFullCatalog } = require('../services/catalog');
const { pool } = require('../config/db');

const SEDES = ['El Poblado — Medellín', 'Laureles — Medellín', 'Centro — Itagüí'];

// "/" -> Caja de busqueda
async function renderSearch(req, res) {
  res.render('search', {
    title: 'Barberia Borcelle — Nunca dejes de buscar',
  });
}

// "/items?search=" -> Resultados de la busqueda (maximo 4 servicios)
async function renderResults(req, res) {
  const query = req.query.search || req.query.q || '';

  if (!query.trim()) {
    return res.redirect('/');
  }

  try {
    const data = await searchItems(query);
    res.render('results', {
      title: `"${query}" — Resultados | Borcelle`,
      query,
      categories: data.categories,
      items: data.items,
    });
  } catch (err) {
    console.error('[views] Error buscando servicios:', err.message);
    res.status(500).render('error', {
      title: 'No se pudo completar la busqueda',
      message: 'Ocurrio un error consultando la base de datos. Intenta de nuevo en unos segundos.',
    });
  }
}

// "/items/:id" -> Detalle del servicio
async function renderDetail(req, res) {
  const { id } = req.params;

  try {
    const data = await getItemDetail(id);
    res.render('detail', {
      title: `${data.item.title} | Borcelle`,
      categories: data.categories,
      item: data.item,
    });
  } catch (err) {
    if (err.notFound) {
      return res.status(404).render('error', {
        title: 'Servicio no encontrado',
        message: `No encontramos el servicio "${id}".`,
      });
    }
    console.error('[views] Error obteniendo detalle:', err.message);
    res.status(500).render('error', {
      title: 'Error del servidor',
      message: 'Ocurrio un error consultando la base de datos.',
    });
  }
}

// "/servicios" -> Catalogo completo agrupado por categoria (sin buscar nada)
async function renderServicios(req, res) {
  try {
    const groups = await getFullCatalog();
    res.render('servicios', {
      title: 'Servicios & Precios | Borcelle',
      groups,
    });
  } catch (err) {
    console.error('[views] Error cargando el catalogo de servicios:', err.message);
    res.status(500).render('error', {
      title: 'No se pudo cargar el catalogo',
      message: 'Ocurrio un error consultando la base de datos. Intenta de nuevo en unos segundos.',
    });
  }
}

// "/reservar" (GET) -> Formulario propio de reserva de cita
async function renderReservar(req, res) {
  try {
    const services = await getAllServicesBasic();
    res.render('reservar', {
      title: 'Reservar Cita | Borcelle',
      services,
      sedes: SEDES,
      preselect: req.query.servicio || '',
      sent: false,
      errorMsg: null,
      values: {},
    });
  } catch (err) {
    console.error('[views] Error cargando formulario de reserva:', err.message);
    res.status(500).render('error', {
      title: 'No se pudo cargar el formulario',
      message: 'Ocurrio un error consultando la base de datos. Intenta de nuevo en unos segundos.',
    });
  }
}

// "/reservar" (POST) -> Procesa el formulario y guarda la cita en MySQL
async function submitReservar(req, res) {
  const { nombre, correo, telefono, sede, servicio, fecha, hora, comentarios } = req.body;
  const services = await getAllServicesBasic().catch(() => []);

  if (!nombre || !correo || !telefono || !sede || !servicio || !fecha) {
    return res.status(400).render('reservar', {
      title: 'Reservar Cita | Borcelle',
      services,
      sedes: SEDES,
      preselect: servicio || '',
      sent: false,
      errorMsg: 'Por favor completa todos los campos obligatorios.',
      values: req.body,
    });
  }

  try {
    await pool.query(
      `INSERT INTO bookings (nombre, correo, telefono, sede, servicio_id, fecha, hora, comentarios)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [nombre, correo, telefono, sede, servicio, fecha, hora || null, comentarios || null]
    );

    res.render('reservar', {
      title: 'Reservar Cita | Borcelle',
      services,
      sedes: SEDES,
      preselect: '',
      sent: true,
      errorMsg: null,
      values: {},
    });
  } catch (err) {
    console.error('[views] Error guardando la reserva:', err.message);
    res.status(500).render('reservar', {
      title: 'Reservar Cita | Borcelle',
      services,
      sedes: SEDES,
      preselect: servicio || '',
      sent: false,
      errorMsg: 'Ocurrio un error guardando tu reserva. Intenta de nuevo en unos segundos.',
      values: req.body,
    });
  }
}

module.exports = { renderSearch, renderResults, renderDetail, renderServicios, renderReservar, submitReservar };
