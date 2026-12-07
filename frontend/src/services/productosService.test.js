import { afterEach, describe, expect, it, vi } from 'vitest';
import { getProductos, venderProducto } from './productosService.js';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('productosService', () => {
  it('consulta productos usando VITE_API_URL y devuelve los datos', async () => {
    vi.stubEnv('VITE_API_URL', 'http://localhost:3000/api/');
    const products = [{ _id: 'prod-1', nombre: 'Café' }];
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true, data: products })
    }));

    await expect(getProductos()).resolves.toEqual(products);
    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:3000/api/productos',
      expect.objectContaining({ headers: { 'Content-Type': 'application/json' } })
    );
  });

  it('envía la cantidad y conserva el mensaje y los detalles del backend', async () => {
    vi.stubEnv('VITE_API_URL', 'http://localhost:3000/api');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 400,
      json: async () => ({
        ok: false,
        error: 'Stock insuficiente',
        details: { stockDisponible: 2 }
      })
    }));

    await expect(venderProducto('prod-1', 3)).rejects.toMatchObject({
      message: 'Stock insuficiente',
      status: 400,
      details: { stockDisponible: 2 }
    });
    expect(fetch).toHaveBeenCalledWith(
      'http://localhost:3000/api/productos/prod-1/vender',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ cantidad: 3 })
      })
    );
  });
});
