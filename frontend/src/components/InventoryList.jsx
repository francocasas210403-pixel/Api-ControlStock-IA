import { useState } from 'react';

function formatPrice(price) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS'
  }).format(price);
}

function ProductRow({ product, disabled, onSell, onRestock }) {
  const [sellAmount, setSellAmount] = useState('');
  const [restockAmount, setRestockAmount] = useState('');

  async function submitSale(event) {
    event.preventDefault();
    if (await onSell(product._id, Number(sellAmount))) {
      setSellAmount('');
    }
  }

  async function submitRestock(event) {
    event.preventDefault();
    if (await onRestock(product._id, Number(restockAmount))) {
      setRestockAmount('');
    }
  }

  return (
    <article className="product-row">
      <div className="product-summary">
        <div>
          <h3>{product.nombre}</h3>
          <p>{formatPrice(product.precio)} por unidad</p>
        </div>
        <div className="stock-count">
          <strong>{product.stock}</strong>
          <span>en stock</span>
        </div>
      </div>
      <p className="minimum-stock">Mínimo: {product.stockMinimo} unidades</p>
      <div className="product-actions">
        <form className="quantity-form" onSubmit={submitSale}>
          <label>
            Unidades a vender
            <input
              aria-label={`Unidades a vender de ${product.nombre}`}
              type="number"
              min="1"
              step="1"
              value={sellAmount}
              onChange={(event) => setSellAmount(event.target.value)}
              required
            />
          </label>
          <button className="button button-secondary" type="submit" disabled={disabled}>
            Registrar venta
          </button>
        </form>
        <form className="quantity-form" onSubmit={submitRestock}>
          <label>
            Unidades a reponer
            <input
              aria-label={`Unidades a reponer de ${product.nombre}`}
              type="number"
              min="1"
              step="1"
              value={restockAmount}
              onChange={(event) => setRestockAmount(event.target.value)}
              required
            />
          </label>
          <button className="button button-secondary" type="submit" disabled={disabled}>
            Reponer stock
          </button>
        </form>
      </div>
    </article>
  );
}

export default function InventoryList({
  products,
  loading,
  hasLoadError,
  disabled,
  onSell,
  onRestock
}) {
  return (
    <section className="panel" aria-labelledby="inventory-heading">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Productos</p>
          <h2 id="inventory-heading">Inventario actual</h2>
        </div>
        {!loading && <span className="item-count">{products.length} productos</span>}
      </div>
      {loading ? (
        <p className="state-message" role="status">Cargando inventario...</p>
      ) : hasLoadError && products.length === 0 ? (
        <p className="state-message">El inventario no está disponible.</p>
      ) : products.length === 0 ? (
        <p className="state-message">Todavía no hay productos en el inventario.</p>
      ) : (
        <div className="product-list">
          {products.map((product) => (
            <ProductRow
              key={product._id}
              product={product}
              disabled={disabled}
              onSell={onSell}
              onRestock={onRestock}
            />
          ))}
        </div>
      )}
    </section>
  );
}
