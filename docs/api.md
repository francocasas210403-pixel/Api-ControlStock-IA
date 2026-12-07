# API de control de stock

Base URL local: `http://localhost:3000/api`

La API devuelve JSON con un formato común:

```json
{ "ok": true, "data": {} }
```

Los errores usan `ok: false` y pueden incluir detalles:

```json
{
  "ok": false,
  "error": "Descripción del error",
  "details": {}
}
```

## Producto

Un producto contiene `nombre` (texto requerido), `precio` (número >= 0),
`stock` (número >= 0) y `stockMinimo` (número >= 0).

## Endpoints

### Crear producto

`POST /productos`

Request:

```json
{
  "nombre": "Yerba",
  "precio": 2500,
  "stock": 20,
  "stockMinimo": 5
}
```

Respuesta `201 Created`:

```json
{
  "ok": true,
  "data": {
    "_id": "665f1a2b3c4d5e6f7890abcd",
    "nombre": "Yerba",
    "precio": 2500,
    "stock": 20,
    "stockMinimo": 5,
    "createdAt": "2026-12-06T12:00:00.000Z",
    "updatedAt": "2026-12-06T12:00:00.000Z"
  }
}
```

Devuelve `400 Bad Request` si faltan campos requeridos o los valores no
respetan el modelo.

### Listar productos

`GET /productos`

Respuesta `200 OK`:

```json
{
  "ok": true,
  "data": [
    {
      "_id": "665f1a2b3c4d5e6f7890abcd",
      "nombre": "Yerba",
      "precio": 2500,
      "stock": 20,
      "stockMinimo": 5,
      "createdAt": "2026-12-06T12:00:00.000Z",
      "updatedAt": "2026-12-06T12:00:00.000Z"
    }
  ]
}
```

### Registrar venta

`POST /productos/:id/vender`

Parámetro de ruta: `id`, ObjectId de MongoDB del producto.  
Request:

```json
{ "cantidad": 3 }
```

La cantidad debe ser un entero positivo. La venta exacta es válida y deja el
stock en cero.

Respuesta `200 OK`:

```json
{
  "ok": true,
  "data": {
    "_id": "665f1a2b3c4d5e6f7890abcd",
    "nombre": "Yerba",
    "precio": 2500,
    "stock": 17,
    "stockMinimo": 5,
    "createdAt": "2026-12-06T12:00:00.000Z",
    "updatedAt": "2026-12-06T12:00:00.000Z"
  }
}
```

Errores:

- `400 Bad Request`: ObjectId malformado, cantidad no entera/positiva o stock
  insuficiente.
- `404 Not Found`: ObjectId válido pero producto inexistente.

Ejemplo de stock insuficiente (`400`):

```json
{
  "ok": false,
  "error": "Stock insuficiente",
  "details": { "stockDisponible": 2 }
}
```

### Reponer stock

`POST /productos/:id/reponer`

Parámetro de ruta: `id`, ObjectId de MongoDB del producto.  
Request:

```json
{ "cantidad": 5 }
```

La cantidad debe ser un entero positivo.

Respuesta `200 OK`:

```json
{
  "ok": true,
  "data": {
    "_id": "665f1a2b3c4d5e6f7890abcd",
    "nombre": "Yerba",
    "precio": 2500,
    "stock": 25,
    "stockMinimo": 5,
    "createdAt": "2026-12-06T12:00:00.000Z",
    "updatedAt": "2026-12-06T12:00:00.000Z"
  }
}
```

Devuelve `400 Bad Request` para un ObjectId malformado o una cantidad no
entera/positiva, y `404 Not Found` si el ObjectId es válido pero el producto
no existe.

### Listar productos con bajo stock

`GET /productos/bajo-stock`

Lista los productos cuyo `stock` es menor que `stockMinimo`, ordenados por
déficit descendente (`stockMinimo - stock`).

Respuesta `200 OK`:

```json
{
  "ok": true,
  "data": [
    {
      "_id": "665f1a2b3c4d5e6f7890abcd",
      "nombre": "Yerba",
      "precio": 2500,
      "stock": 1,
      "stockMinimo": 10,
      "createdAt": "2026-12-06T12:00:00.000Z",
      "updatedAt": "2026-12-06T12:00:00.000Z"
    }
  ]
}
```

## Códigos de error generales

- `400 Bad Request`: request inválido, validación fallida o formato JSON
  incorrecto.
- `404 Not Found`: recurso o ruta inexistente.
- `500 Internal Server Error`: error interno; no se exponen detalles internos.

Todos los endpoints pueden devolver `500 Internal Server Error` ante un error
interno del servidor.

## CORS

El backend permite solicitudes desde el origen definido por `FRONTEND_ORIGIN`.
Si no se define, usa `http://localhost:5173` para desarrollo. Configúralo en
`backend/.env` cuando el frontend se sirva desde otro origen. No se habilitan
credenciales ni cookies cross-origin.
