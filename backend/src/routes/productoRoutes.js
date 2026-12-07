const express = require('express');
const productoController = require('../controllers/productoController');

const router = express.Router();

router.post('/', productoController.crearProducto);
router.get('/', productoController.listarProductos);
router.get('/bajo-stock', productoController.listarProductosBajoStock);
router.post('/:id/vender', productoController.venderProducto);
router.post('/:id/reponer', productoController.reponerProducto);

module.exports = router;
