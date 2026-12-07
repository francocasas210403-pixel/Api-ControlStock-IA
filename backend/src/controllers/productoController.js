const mongoose = require('mongoose');
const productoService = require('../services/productoService');
const AppError = require('../utils/AppError');

const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

function validarIdProducto(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(400, 'ID de producto inválido');
  }
}

function validarCantidad(cantidad) {
  if (!Number.isInteger(cantidad) || cantidad <= 0) {
    throw new AppError(400, 'La cantidad debe ser un número entero positivo');
  }
}

const crearProducto = asyncHandler(async (req, res) => {
  const producto = await productoService.crearProducto(req.body);
  res.status(201).json({ ok: true, data: producto });
});

const listarProductos = asyncHandler(async (req, res) => {
  const productos = await productoService.listarProductos();
  res.status(200).json({ ok: true, data: productos });
});

const venderProducto = asyncHandler(async (req, res) => {
  validarIdProducto(req.params.id);
  validarCantidad(req.body.cantidad);
  const producto = await productoService.venderProducto(
    req.params.id,
    req.body.cantidad
  );
  res.status(200).json({ ok: true, data: producto });
});

const reponerProducto = asyncHandler(async (req, res) => {
  validarIdProducto(req.params.id);
  validarCantidad(req.body.cantidad);
  const producto = await productoService.reponerProducto(
    req.params.id,
    req.body.cantidad
  );
  res.status(200).json({ ok: true, data: producto });
});

const listarProductosBajoStock = asyncHandler(async (req, res) => {
  const productos = await productoService.listarProductosBajoStock();
  res.status(200).json({ ok: true, data: productos });
});

module.exports = {
  crearProducto,
  listarProductos,
  venderProducto,
  reponerProducto,
  listarProductosBajoStock
};
