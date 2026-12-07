const Producto = require('../models/Producto');
const AppError = require('../utils/AppError');

async function crearProducto(datos) {
  return Producto.create(datos);
}

async function listarProductos() {
  return Producto.find();
}

async function venderProducto(id, cantidad) {
  const productoActualizado = await Producto.findOneAndUpdate(
    { _id: id, stock: { $gte: cantidad } },
    { $inc: { stock: -cantidad } },
    { new: true, runValidators: true }
  );

  if (productoActualizado) {
    return productoActualizado;
  }

  const producto = await Producto.findById(id);
  if (!producto) {
    throw new AppError(404, 'Producto no encontrado');
  }

  throw new AppError(400, 'Stock insuficiente', {
    stockDisponible: producto.stock
  });
}

async function reponerProducto(id, cantidad) {
  const producto = await Producto.findOneAndUpdate(
    { _id: id },
    { $inc: { stock: cantidad } },
    { new: true, runValidators: true }
  );

  if (!producto) {
    throw new AppError(404, 'Producto no encontrado');
  }

  return producto;
}

async function listarProductosBajoStock() {
  return Producto.aggregate([
    { $match: { $expr: { $lt: ['$stock', '$stockMinimo'] } } },
    {
      $addFields: {
        deficitStock: { $subtract: ['$stockMinimo', '$stock'] }
      }
    },
    { $sort: { deficitStock: -1 } },
    { $project: { deficitStock: 0 } }
  ]);
}

module.exports = {
  crearProducto,
  listarProductos,
  venderProducto,
  reponerProducto,
  listarProductosBajoStock
};
