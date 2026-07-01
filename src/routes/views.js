const express = require('express');
const router = express.Router();
const viewsController = require('../controllers/viewsController');

// 1. Caja de busqueda
router.get('/', viewsController.renderSearch);

// 2. Resultados de la busqueda -> /items?search=
router.get('/items', viewsController.renderResults);

// 3. Detalle del servicio -> /items/:id
router.get('/items/:id', viewsController.renderDetail);

// 4. Servicios & Precios -> catalogo completo agrupado por categoria, sin buscar nada
router.get('/servicios', viewsController.renderServicios);

// 5. Reservar cita -> formulario propio de la app (antes vivia en el sitio estatico viejo)
router.get('/reservar', viewsController.renderReservar);
router.post('/reservar', viewsController.submitReservar);

module.exports = router;
