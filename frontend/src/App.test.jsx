import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';
import {
  crearProducto,
  getProductos,
  getProductosBajoStock,
  reponerProducto,
  venderProducto
} from './services/productosService.js';

vi.mock('./services/productosService.js', () => ({
  crearProducto: vi.fn(),
  getProductos: vi.fn(),
  getProductosBajoStock: vi.fn(),
  reponerProducto: vi.fn(),
  venderProducto: vi.fn()
}));

const product = {
  _id: 'prod-1',
  nombre: 'Café',
  precio: 1200,
  stock: 5,
  stockMinimo: 3
};

beforeEach(() => {
  vi.clearAllMocks();
  getProductos.mockResolvedValue([product]);
  getProductosBajoStock.mockResolvedValue([]);
});

describe('App', () => {
  it('muestra la carga inicial y luego el inventario', async () => {
    let resolveInventory;
    getProductos.mockImplementation(
      () => new Promise((resolve) => { resolveInventory = resolve; })
    );

    render(<App />);

    expect(screen.getByText('Cargando inventario...')).toBeInTheDocument();
    resolveInventory([product]);

    expect(await screen.findByRole('heading', { name: 'Café' })).toBeInTheDocument();
  });

  it('muestra estados vacíos para inventario y alertas', async () => {
    getProductos.mockResolvedValue([]);

    render(<App />);

    expect(await screen.findByText('Todavía no hay productos en el inventario.'))
      .toBeInTheDocument();
    expect(screen.getByText('No hay productos por debajo del stock mínimo.'))
      .toBeInTheDocument();
  });

  it('muestra el error recibido al cargar la información', async () => {
    getProductos.mockRejectedValue(new Error('Servicio temporalmente no disponible.'));

    render(<App />);

    expect(await screen.findByRole('alert'))
      .toHaveTextContent('Servicio temporalmente no disponible.');
    expect(screen.getByText('El inventario no está disponible.')).toBeInTheDocument();
    expect(screen.getByText('Las alertas no están disponibles.')).toBeInTheDocument();
  });

  it('muestra alertas con el déficit explícito respecto al mínimo', async () => {
    getProductosBajoStock.mockResolvedValue([
      { ...product, _id: 'prod-2', nombre: 'Yerba', stock: 1, stockMinimo: 8 }
    ]);

    render(<App />);

    expect(await screen.findByText('Faltan 7 unidades para alcanzar el mínimo.'))
      .toBeInTheDocument();
  });

  it('registra una venta y vuelve a cargar inventario y alertas', async () => {
    const user = userEvent.setup();
    const updatedProduct = { ...product, stock: 2 };
    getProductos
      .mockResolvedValueOnce([product])
      .mockResolvedValueOnce([updatedProduct]);
    getProductosBajoStock
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([updatedProduct]);
    venderProducto.mockResolvedValue(updatedProduct);

    render(<App />);
    await screen.findAllByRole('heading', { name: 'Café' });
    await user.type(screen.getByRole('spinbutton', { name: 'Unidades a vender de Café' }), '3');
    await user.click(screen.getByRole('button', { name: 'Registrar venta' }));

    expect(venderProducto).toHaveBeenCalledWith('prod-1', 3);
    expect(await screen.findByText('Venta registrada correctamente.')).toBeInTheDocument();
    expect(getProductos).toHaveBeenCalledTimes(2);
    expect(getProductosBajoStock).toHaveBeenCalledTimes(2);
    expect(await screen.findByText('Faltan 1 unidad para alcanzar el mínimo.'))
      .toBeInTheDocument();
  });

  it('repone stock y refresca el inventario y las alertas', async () => {
    const user = userEvent.setup();
    const updatedProduct = { ...product, stock: 8 };
    getProductos
      .mockResolvedValueOnce([{ ...product, stock: 1 }])
      .mockResolvedValueOnce([updatedProduct]);
    getProductosBajoStock
      .mockResolvedValueOnce([{ ...product, stock: 1 }])
      .mockResolvedValueOnce([]);
    reponerProducto.mockResolvedValue(updatedProduct);

    render(<App />);
    await screen.findAllByRole('heading', { name: 'Café' });
    await user.type(
      screen.getByRole('spinbutton', { name: 'Unidades a reponer de Café' }),
      '7'
    );
    await user.click(screen.getByRole('button', { name: 'Reponer stock' }));

    expect(reponerProducto).toHaveBeenCalledWith('prod-1', 7);
    expect(await screen.findByText('Stock repuesto correctamente.')).toBeInTheDocument();
    expect(getProductos).toHaveBeenCalledTimes(2);
    expect(getProductosBajoStock).toHaveBeenCalledTimes(2);
    expect(screen.getByText('No hay productos por debajo del stock mínimo.'))
      .toBeInTheDocument();
  });

  it('muestra el error de stock insuficiente junto con las unidades disponibles', async () => {
    const user = userEvent.setup();
    const insufficientStock = new Error('Stock insuficiente');
    insufficientStock.details = { stockDisponible: 5 };
    venderProducto.mockRejectedValue(insufficientStock);

    render(<App />);
    await screen.findByRole('heading', { name: 'Café' });
    await user.type(screen.getByRole('spinbutton', { name: 'Unidades a vender de Café' }), '8');
    await user.click(screen.getByRole('button', { name: 'Registrar venta' }));

    expect(await screen.findByRole('alert'))
      .toHaveTextContent('Stock insuficiente. Stock disponible: 5 unidades.');
    expect(getProductos).toHaveBeenCalledTimes(1);
  });

  it('crea un producto y actualiza las dos listas', async () => {
    const user = userEvent.setup();
    const newProduct = {
      _id: 'prod-2',
      nombre: 'Té',
      precio: 900,
      stock: 2,
      stockMinimo: 4
    };
    getProductos.mockResolvedValueOnce([product]).mockResolvedValueOnce([product, newProduct]);
    getProductosBajoStock.mockResolvedValueOnce([]).mockResolvedValueOnce([newProduct]);
    crearProducto.mockResolvedValue(newProduct);

    render(<App />);
    await screen.findByRole('heading', { name: 'Café' });
    await user.type(screen.getByRole('textbox', { name: 'Nombre' }), 'Té');
    await user.type(screen.getByRole('spinbutton', { name: 'Precio' }), '900');
    await user.type(screen.getByRole('spinbutton', { name: 'Stock inicial' }), '2');
    await user.type(screen.getByRole('spinbutton', { name: 'Stock mínimo' }), '4');
    await user.click(screen.getByRole('button', { name: 'Crear producto' }));

    await waitFor(() => {
      expect(crearProducto).toHaveBeenCalledWith({
        nombre: 'Té',
        precio: 900,
        stock: 2,
        stockMinimo: 4
      });
    });
    expect(await screen.findAllByRole('heading', { name: 'Té' })).toHaveLength(2);
    expect(screen.getByText('Faltan 2 unidades para alcanzar el mínimo.'))
      .toBeInTheDocument();
  });
});
