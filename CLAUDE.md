# CLAUDE.md — Control de Stock (Opción B)

## Stack y arquitectura
- Stack MERN: MongoDB (Mongoose), Express, React, Node.js.
- Monorepo con `backend/` y `frontend/`.
- Backend en capas obligatorias: `routes/`, `controllers/`, `services/`, `models/`.
- Respuestas y errores con formato único (`{ ok: boolean, data?: any, error?: string, details?: any }`) y códigos HTTP correctos (`200`, `201`, `400`, `404`, `500`).
- Frontend consumiendo la API desde una capa de servicios (`src/services/`), manejando estados de **cargando**, **vacío** y **error**.

## Dominio (Opción B: Control de stock)
- Modelo `Producto`: `nombre` (String, requerido), `precio` (Number, >= 0), `stock` (Number, >= 0), `stockMinimo` (Number, >= 0).
- Operaciones base: crear producto (`POST /api/productos`) y listar productos (`GET /api/productos`).
- Endpoints de negocio:
  1. `POST /api/productos/:id/vender`: registrar venta de `N` unidades. Descuenta stock sin quedar nunca negativo; si no alcanza, responde `400` con motivo y stock disponible.
  2. `POST /api/productos/:id/reponer`: reponer `N` unidades. Suma stock; `N` debe ser mayor a `0` (`400` si `N <= 0`).
  3. `GET /api/productos/bajo-stock`: listar productos con `stock < stockMinimo`, ordenados por urgencia (mayor déficit `stockMinimo - stock` primero).
- Casos borde: vender exacto (queda en `0`), vender más de lo disponible, cantidades `0` o negativas, producto inexistente (`404`).

## Reglas obligatorias
- **Plan antes de código:** presentar un plan detallado y esperar aprobación antes de escribir código.
- **Alcance estricto:** no agregar funcionalidades fuera de lo pedido.
- **Dependencias:** no instalar paquetes sin preguntar primero.
- **Tests:** escribir tests de integración en backend (cubriendo los 3 endpoints de negocio y casos borde) y tests de componentes en frontend; **nunca modificar tests para que pasen**.
- **Seguridad:** cero claves, contraseñas o secretos en el código; usar variables de entorno y `.env.example`.