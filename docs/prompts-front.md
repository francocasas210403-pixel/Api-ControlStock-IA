OBJETIVO:
Diseñar e implementar el frontend completo en React (Vite) dentro de `frontend/` para la aplicación de Control de Stock (Opción B), consumiendo la API del backend y con tests de componentes en verde.

CONTEXTO:
El backend ya está implementado en `backend/` con los endpoints:
- `GET /api/productos`
- `POST /api/productos` (`nombre`, `precio`, `stock`, `stockMinimo`)
- `POST /api/productos/:id/vender` (`cantidad`)
- `POST /api/productos/:id/reponer` (`cantidad`)
- `GET /api/productos/bajo-stock`
Todas las respuestas tienen formato `{ ok, data, error, details }`.

RESTRICCIONES:
- Seguir `CLAUDE.md`.
- Toda comunicación con el backend debe estar aislada en una capa de servicios (`frontend/src/services/productosService.js`), usando `import.meta.env.VITE_API_URL`.
- Manejar explícitamente en la interfaz los estados de **cargando**, **vacío** y **error**, además de mostrar los mensajes de error que devuelve el backend (ej. stock insuficiente).
- No instalar paquetes sin consultarme primero.
- Incluir tests de componentes con Vitest + React Testing Library cubriendo renderizado, estados (cargando, vacío, error) e interacción de venta/reposición. Nunca modificar tests para que pasen.

FORMATO DE RESPUESTA (PASO 1):
Presentame primero el PLAN técnico de `frontend/` (estructura de archivos, dependencias y tests a crear) y esperá mi aprobación antes de generar el código.

CRITERIO DE TERMINADO:
- Interfaz clara y usable para crear productos, listar inventario, registrar ventas de N unidades, reponer N unidades y visualizar alertas de bajo stock ordenadas por urgencia.
- `npm test` ejecutándose en verde dentro de `frontend/`.



AJUSTES REALIZADOS


Apruebo el plan con un ajuste: en LowStockAlerts.jsx mostrá claramente el déficit de unidades faltantes respecto al stock mínimo para facilitar la lectura de urgencia, y mantené la actualización automática de inventario y alertas tras cada venta o reposición.




Revisa el código generado en backend/ como revisor crítico: verificá si falta CORS habilitado para el frontend, si se valida correctamente el formato de ObjectId inválido (CastError de Mongoose para devolver 400 o 404 en lugar de 500), y generá el archivo docs/api.md con todos los endpoints, parámetros, códigos HTTP y ejemplos de request/response.