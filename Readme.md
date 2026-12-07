# Control de stock (Opción B)

Aplicación MERN para administrar productos, ventas, reposiciones y alertas de
bajo stock. Incluye una API REST en Express y una interfaz en React con Vite.

## Requisitos

- Node.js LTS y npm.
- MongoDB local o una instancia de MongoDB Atlas.

## Configuración y ejecución local

### 1. Configurar el backend

Desde la raíz del proyecto, copia la plantilla de variables del backend (solo
la primera vez):

```powershell
Copy-Item backend\.env.example backend\.env
```

La plantilla usa MongoDB local en `mongodb://127.0.0.1:27017/control_stock`.
Si usas MongoDB Atlas, cambia `MONGO_URI` en `backend/.env` por la URI de tu
propio cluster. No compartas ni subas ese archivo: contiene credenciales.

En una terminal, inicia la API:

```powershell
Set-Location backend
npm install
npm start
```

Por defecto, la API queda disponible en `http://localhost:3000/api`.
Mantén esta terminal abierta.

### 2. Configurar y ejecutar el frontend (opcional)

En otra terminal, desde la raíz del proyecto, crea el `.env` raíz a partir de
la plantilla (solo la primera vez):

```powershell
Copy-Item .env.example .env
```

La variable `VITE_API_URL` apunta al backend local. El frontend lee este `.env`
raíz mediante la configuración de Vite. Luego inicia la interfaz:

```powershell
Set-Location frontend
npm install
npm run dev
```

Abre la URL que informa Vite, normalmente `http://localhost:5173`.

## Usar la API

Puedes probar los endpoints desde PowerShell, Postman, Insomnia u otro cliente
HTTP. En Postman/Insomnia usa `Content-Type: application/json` en las
solicitudes `POST`.

Base URL local:

```text
http://localhost:3000/api
```

| Método | Ruta | Uso |
|---|---|---|
| `GET` | `/productos` | Listar productos |
| `POST` | `/productos` | Crear un producto |
| `POST` | `/productos/:id/vender` | Vender unidades |
| `POST` | `/productos/:id/reponer` | Reponer unidades |
| `GET` | `/productos/bajo-stock` | Listar productos bajo el mínimo, por urgencia |

### Listar productos

```powershell
Invoke-RestMethod -Uri 'http://localhost:3000/api/productos'
```

### Crear un producto

El precio y los stocks son números no negativos; `nombre` es obligatorio.

```powershell
$body = @{
  nombre = 'Yerba'
  precio = 2500
  stock = 20
  stockMinimo = 5
} | ConvertTo-Json

Invoke-RestMethod `
  -Uri 'http://localhost:3000/api/productos' `
  -Method Post `
  -ContentType 'application/json' `
  -Body $body
```

La respuesta incluye `data._id`; usa ese ID para registrar ventas o
reposiciones.

### Registrar una venta

La cantidad debe ser un entero positivo. Sustituye el ID por el `_id` devuelto
al crear o listar el producto.

```powershell
$id = '665f1a2b3c4d5e6f7890abcd'
$body = @{ cantidad = 3 } | ConvertTo-Json

Invoke-RestMethod `
  -Uri "http://localhost:3000/api/productos/$id/vender" `
  -Method Post `
  -ContentType 'application/json' `
  -Body $body
```

La venta puede dejar el stock en cero, pero no puede superar las unidades
disponibles.

### Reponer unidades

```powershell
$id = '665f1a2b3c4d5e6f7890abcd'
$body = @{ cantidad = 5 } | ConvertTo-Json

Invoke-RestMethod `
  -Uri "http://localhost:3000/api/productos/$id/reponer" `
  -Method Post `
  -ContentType 'application/json' `
  -Body $body
```

### Consultar alertas de bajo stock

```powershell
Invoke-RestMethod -Uri 'http://localhost:3000/api/productos/bajo-stock'
```

La respuesta incluye productos con `stock < stockMinimo`, ordenados desde el
mayor déficit al menor.

## Respuestas y errores

Las respuestas exitosas tienen el formato `{ "ok": true, "data": ... }`.
Los errores usan `{ "ok": false, "error": "...", "details": ... }` cuando hay
detalles adicionales. Por ejemplo, una venta con stock insuficiente devuelve
HTTP `400` e informa `details.stockDisponible`. Otros códigos habituales son
`201` al crear, `200` al consultar/actualizar y `404` si el producto no existe.

La documentación completa de rutas y respuestas está en [docs/api.md](docs/api.md).

## Acceso desde otros equipos o internet

`localhost` solo es accesible desde la misma computadora donde corre el
backend. Para que otras personas accedan por internet, primero hay que
desplegar la API y MongoDB en servicios accesibles y reemplazar la URL local
por la URL pública del backend. Si el frontend se sirve desde otro dominio,
configura `FRONTEND_ORIGIN` en `backend/.env` con su origen exacto.

La API actual no implementa autenticación; no la publiques abierta a internet
con datos reales sin añadir controles de acceso.

## Pruebas automatizadas

### Backend
```powershell
Set-Location backend
npm test

## Enlaces del proyecto

- **Aplicación desplegada (Frontend en Vercel):** https://api-control-stock-ia.vercel.app
- **API desplegada (Backend en Render):** https://api-controlstock-ia.onrender.com
- **Endpoint de productos:** https://api-controlstock-ia.onrender.com/api/productos
- **Repositorio en GitHub:** https://github.com/francocasas210403-pixel/Api-ControlStock-IA
- **Tablero Trello:** https://trello.com/b/GtHf8rWC/control-de-stock-integrador-ia