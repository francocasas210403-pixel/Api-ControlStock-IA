OBJETIVO:
Diseñar e implementar el backend completo de una API REST para control de stock de un comercio (Opción B), incluyendo tests de integración para todas las reglas de negocio y casos borde.

CONTEXTO:
Estoy desarrollando el entregable final full-stack con stack MERN (Node.js, Express, MongoDB con Mongoose). El repositorio ya tiene la carpeta `backend/` y un archivo `CLAUDE.md` en la raíz con las reglas del proyecto. El modelo principal es `Producto` (`nombre`, `precio`, `stock`, `stockMinimo`). Además de crear y listar productos, necesito 3 endpoints de negocio:
1. Registrar venta de N unidades (descuenta stock sin quedar negativo; si no alcanza, devuelve error con el stock disponible).
2. Reponer N unidades (suma stock; la cantidad debe ser > 0).
3. Listar productos con stock por debajo del mínimo (`stock < stockMinimo`), ordenados por urgencia.

RESTRICCIONES:
- Seguir estrictamente `CLAUDE.md`.
- Arquitectura en capas: `models/`, `services/`, `controllers/`, `routes/`.
- Formato único para respuestas exitosas y errores, con códigos HTTP apropiados (200, 201, 400, 404).
- No instalar dependencias sin consultarme primero.
- No agregar funcionalidades extra fuera de lo pedido.
- No hardcodear credenciales ni secretos; usar variables de entorno (`PORT`, `MONGO_URI`).
- En los tests, nunca modificar un test para forzar que pase; si falla, corregir la implementación.

FORMATO DE RESPUESTA (PASO 1):
Antes de escribir cualquier archivo o código, presentame únicamente el PLAN técnico detallado: estructura de carpetas/archivos de `backend/`, dependencias a instalar, rutas exactas, estructura del formato único de respuesta/error y casos de prueba que vas a cubrir. Esperá mi aprobación antes de generar código.

CRITERIO DE TERMINADO:
- Servidor Express conectado a MongoDB mediante variables de entorno.
- Endpoints base y los 3 endpoints de negocio funcionando en capas.
- Suite de tests de integración ejecutándose con `npm test` en verde cubriendo: venta normal, venta exacta (stock queda en 0), venta mayor al stock disponible, reposición válida, cantidades 0 o negativas, producto inexistente y ordenamiento por urgencia en bajo stock.




AJUSTES REALIZADOS

Plan revisado y aprobado con estos ajustes:
1. Confirmo que las cantidades de venta y reposición deben ser números enteros positivos (`Number.isInteger(cantidad) && cantidad > 0`); si envían decimales, 0 o negativos, devolver error 400.
2. En el router, declarar `GET /api/productos/bajo-stock` antes de las rutas con `:id` para evitar conflictos de Express.
3. Para los tests de integración, usar `mongodb-memory-server` (o la base de test aislada que propusiste) para que `npm test` corra rápido y sin tocar datos reales.
4. Te autorizo a instalar las dependencias propuestas en `backend/` y generar toda la implementación + tests de integración.



Chequea porque no se conectan el Back con el Front al correr en localhost. "No se pudo completar la operaciónFalta configurar VITE_API_URL para conectar con el servidor." esto tira el front end


