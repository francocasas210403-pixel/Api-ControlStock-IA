const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const frontendOrigin =
  process.env.FRONTEND_ORIGIN || 'http://localhost:5173';
const app = require('../../src/app');
const Producto = require('../../src/models/Producto');

let mongoServer;

const productoValido = (sobrescrituras = {}) => ({
  nombre: 'Producto de prueba',
  precio: 12.5,
  stock: 10,
  stockMinimo: 3,
  ...sobrescrituras
});

async function crearProducto(datos = {}) {
  const respuesta = await request(app)
    .post('/api/productos')
    .send(productoValido(datos));
  expect(respuesta.status).toBe(201);
  return respuesta.body.data;
}

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
});

beforeEach(async () => {
  await Producto.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('productos base', () => {
  test('crea y lista productos con el formato común', async () => {
    const creado = await crearProducto();
    const respuesta = await request(app).get('/api/productos');

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toEqual({
      ok: true,
      data: [expect.objectContaining({ _id: creado._id, nombre: creado.nombre })]
    });
  });

  test('rechaza un producto con valores fuera de las reglas del modelo', async () => {
    const respuesta = await request(app)
      .post('/api/productos')
      .send(productoValido({ precio: -1 }));

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toMatchObject({
      ok: false,
      error: 'Datos de producto inválidos'
    });
  });
});

describe('CORS', () => {
  test('permite al frontend configurado realizar solicitudes', async () => {
    const respuesta = await request(app)
      .options('/api/productos')
      .set('Origin', frontendOrigin)
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'content-type');

    expect(respuesta.status).toBe(204);
    expect(respuesta.headers['access-control-allow-origin']).toBe(frontendOrigin);
    expect(respuesta.headers['access-control-allow-methods']).toContain('POST');
  });

  test('no habilita un origen distinto al configurado', async () => {
    const respuesta = await request(app)
      .get('/api/productos')
      .set('Origin', 'http://sitio-no-autorizado.example');

    expect(respuesta.status).toBe(200);
    expect(respuesta.headers['access-control-allow-origin']).toBeUndefined();
  });
});

describe('POST /api/productos/:id/vender', () => {
  test('registra una venta normal', async () => {
    const producto = await crearProducto({ stock: 8 });
    const respuesta = await request(app)
      .post(`/api/productos/${producto._id}/vender`)
      .send({ cantidad: 3 });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toMatchObject({
      ok: true,
      data: { _id: producto._id, stock: 5 }
    });
  });

  test('permite vender el stock exacto y deja el stock en cero', async () => {
    const producto = await crearProducto({ stock: 4 });
    const respuesta = await request(app)
      .post(`/api/productos/${producto._id}/vender`)
      .send({ cantidad: 4 });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.data.stock).toBe(0);
  });

  test('rechaza una venta superior al stock e informa el disponible', async () => {
    const producto = await crearProducto({ stock: 2 });
    const respuesta = await request(app)
      .post(`/api/productos/${producto._id}/vender`)
      .send({ cantidad: 3 });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toMatchObject({
      ok: false,
      error: 'Stock insuficiente',
      details: { stockDisponible: 2 }
    });
    expect((await Producto.findById(producto._id)).stock).toBe(2);
  });

  test.each([0, -1, 1.5])('rechaza cantidad inválida: %s', async (cantidad) => {
    const producto = await crearProducto({ stock: 5 });
    const respuesta = await request(app)
      .post(`/api/productos/${producto._id}/vender`)
      .send({ cantidad });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.ok).toBe(false);
    expect((await Producto.findById(producto._id)).stock).toBe(5);
  });

  test('responde 404 si el producto no existe', async () => {
    const id = new mongoose.Types.ObjectId().toString();
    const respuesta = await request(app)
      .post(`/api/productos/${id}/vender`)
      .send({ cantidad: 1 });

    expect(respuesta.status).toBe(404);
    expect(respuesta.body).toMatchObject({
      ok: false,
      error: 'Producto no encontrado'
    });
  });

  test('responde 400 si el ID no tiene formato ObjectId', async () => {
    const respuesta = await request(app)
      .post('/api/productos/id-invalido/vender')
      .send({ cantidad: 1 });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toMatchObject({
      ok: false,
      error: 'ID de producto inválido'
    });
  });
});

describe('POST /api/productos/:id/reponer', () => {
  test('reponen unidades y devuelve el stock actualizado', async () => {
    const producto = await crearProducto({ stock: 2 });
    const respuesta = await request(app)
      .post(`/api/productos/${producto._id}/reponer`)
      .send({ cantidad: 4 });

    expect(respuesta.status).toBe(200);
    expect(respuesta.body).toMatchObject({
      ok: true,
      data: { _id: producto._id, stock: 6 }
    });
  });

  test.each([0, -1, 1.5])('rechaza cantidad inválida: %s', async (cantidad) => {
    const producto = await crearProducto({ stock: 5 });
    const respuesta = await request(app)
      .post(`/api/productos/${producto._id}/reponer`)
      .send({ cantidad });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body.ok).toBe(false);
    expect((await Producto.findById(producto._id)).stock).toBe(5);
  });

  test('responde 404 si el producto no existe', async () => {
    const id = new mongoose.Types.ObjectId().toString();
    const respuesta = await request(app)
      .post(`/api/productos/${id}/reponer`)
      .send({ cantidad: 1 });

    expect(respuesta.status).toBe(404);
    expect(respuesta.body).toMatchObject({
      ok: false,
      error: 'Producto no encontrado'
    });
  });

  test('responde 400 si el ID no tiene formato ObjectId', async () => {
    const respuesta = await request(app)
      .post('/api/productos/id-invalido/reponer')
      .send({ cantidad: 1 });

    expect(respuesta.status).toBe(400);
    expect(respuesta.body).toMatchObject({
      ok: false,
      error: 'ID de producto inválido'
    });
  });
});

describe('GET /api/productos/bajo-stock', () => {
  test('devuelve solo productos bajo el mínimo, ordenados por déficit', async () => {
    const deficitMayor = await crearProducto({
      nombre: 'Déficit mayor',
      stock: 1,
      stockMinimo: 10
    });
    const deficitMenor = await crearProducto({
      nombre: 'Déficit menor',
      stock: 2,
      stockMinimo: 5
    });
    await crearProducto({ nombre: 'En el mínimo', stock: 5, stockMinimo: 5 });
    await crearProducto({ nombre: 'Sobre el mínimo', stock: 8, stockMinimo: 5 });

    const respuesta = await request(app).get('/api/productos/bajo-stock');

    expect(respuesta.status).toBe(200);
    expect(respuesta.body.ok).toBe(true);
    expect(respuesta.body.data.map((producto) => producto._id)).toEqual([
      deficitMayor._id,
      deficitMenor._id
    ]);
  });
});
