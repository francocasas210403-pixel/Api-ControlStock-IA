export default function LowStockAlerts({ products, loading, hasLoadError }) {
  return (
    <section className="panel alert-panel" aria-labelledby="low-stock-heading">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Atención</p>
          <h2 id="low-stock-heading">Alertas de bajo stock</h2>
        </div>
        {products.length > 0 && (
          <span className="alert-count">{products.length} alertas</span>
        )}
      </div>
      {loading ? (
        <p className="state-message" role="status">Consultando alertas...</p>
      ) : hasLoadError && products.length === 0 ? (
        <p className="state-message">Las alertas no están disponibles.</p>
      ) : products.length === 0 ? (
        <p className="state-message">No hay productos por debajo del stock mínimo.</p>
      ) : (
        <ul className="alert-list">
          {products.map((product) => {
            const deficit = product.stockMinimo - product.stock;
            return (
              <li className="alert-item" key={product._id}>
                <div>
                  <h3>{product.nombre}</h3>
                  <p>
                    Faltan {deficit} {deficit === 1 ? 'unidad' : 'unidades'} para alcanzar
                    el mínimo.
                  </p>
                </div>
                <div className="alert-stock">
                  <strong>{product.stock}</strong>
                  <span>de {product.stockMinimo} mín.</span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
