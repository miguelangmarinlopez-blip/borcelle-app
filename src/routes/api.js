const express = require('express');
const router = express.Router();
const apiController = require('../controllers/apiController');

// GET /api/items?q=:query
router.get('/items', apiController.getItems);

// GET /api/items/:id
router.get('/items/:id', apiController.getItemById);

module.exports = router;
