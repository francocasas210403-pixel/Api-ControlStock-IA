async function request(path, options = {}) {
  const apiUrl = import.meta.env.VITE_API_URL;
  if (!apiUrl) {
    throw new Error('Falta configurar VITE_API_URL para conectar con el servidor.');
  }

  let response;
  try {
    response = await fetch(`${apiUrl.replace(/\/$/, '')}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    });
  } catch {
    throw new Error('No se pudo conectar con el servidor. Verifica que esté disponible.');
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error('El servidor devolvió una respuesta inválida.');
  }

  if (!response.ok || result.ok === false) {
    const error = new Error(result.error || 'No se pudo completar la solicitud.');
    error.status = response.status;
    error.details = result.details;
    throw error;
  }

  return result.data;
}

function post(path, body) {
  return request(path, {
    method: 'POST',
    body: JSON.stringify(body)
  });
}

export function getProductos() {
  return request('/productos');
}

export function getProductosBajoStock() {
  return request('/productos/bajo-stock');
}

export function crearProducto(producto) {
  return post('/productos', producto);
}

export function venderProducto(id, cantidad) {
  return post(`/productos/${encodeURIComponent(id)}/vender`, { cantidad });
}

export function reponerProducto(id, cantidad) {
  return post(`/productos/${encodeURIComponent(id)}/reponer`, { cantidad });
}
