import { useCallback, useEffect, useState } from 'react';
import InventoryList from './components/InventoryList.jsx';
import LowStockAlerts from './components/LowStockAlerts.jsx';
import ProductForm from './components/ProductForm.jsx';
import {
  crearProducto,
  getProductos,
  getProductosBajoStock,
  reponerProducto,
  venderProducto
} from './services/productosService.js';

function getErrorMessage(error) {
  const message = error instanceof Error ? error.message : 'Ocurrió un error inesperado.';
  const available = error?.details?.stockDisponible;
  return available === undefined
    ? message
    : `${message}. Stock disponible: ${available} unidades.`;
}

export default function App() {
  const [products, setProducts] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [notice, setNotice] = useState('');

  const refreshData = useCallback(async (showLoading = false) => {
    if (showLoading) {
      setLoading(true);
    }
    setErrorMessage('');

    try {
      const [inventory, lowStock] = await Promise.all([
        getProductos(),
        getProductosBajoStock()
      ]);
      setProducts(inventory);
      setLowStockProducts(lowStock);
      setLoadError(false);
      return true;
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
      setLoadError(true);
      return false;
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    refreshData(true);
  }, [refreshData]);

  async function performMutation(action, successMessage) {
    setBusy(true);
    setErrorMessage('');
    setNotice('');

    try {
      await action();
      if (await refreshData()) {
        setNotice(successMessage);
        return true;
      }
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
    return false;
  }

  return (
    <main className="app-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">Panel de administración</p>
          <h1>Control de stock</h1>
          <p className="hero-copy">
            Gestiona el inventario, registra movimientos y detecta a tiempo lo que
            necesita reposición.
          </p>
        </div>
        <div className="hero-mark" aria-hidden="true">CS</div>
      </header>

      {errorMessage && (
        <div className="feedback feedback-error" role="alert">
          <strong>No se pudo completar la operación</strong>
          <span>{errorMessage}</span>
        </div>
      )}
      {notice && <p className="feedback feedback-success" role="status">{notice}</p>}

      <div className="dashboard-grid">
        <div className="primary-column">
          <ProductForm
            disabled={busy}
            onCreate={(product) =>
              performMutation(() => crearProducto(product), 'Producto creado correctamente.')
            }
          />
          <InventoryList
            products={products}
            loading={loading}
            hasLoadError={loadError}
            disabled={busy}
            onSell={(id, amount) =>
              performMutation(() => venderProducto(id, amount), 'Venta registrada correctamente.')
            }
            onRestock={(id, amount) =>
              performMutation(() => reponerProducto(id, amount), 'Stock repuesto correctamente.')
            }
          />
        </div>
        <LowStockAlerts
          products={lowStockProducts}
          loading={loading}
          hasLoadError={loadError}
        />
      </div>
    </main>
  );
}
