import { useState } from 'react';

const initialValues = {
  nombre: '',
  precio: '',
  stock: '',
  stockMinimo: ''
};

export default function ProductForm({ onCreate, disabled }) {
  const [values, setValues] = useState(initialValues);

  function updateField(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const created = await onCreate({
      nombre: values.nombre.trim(),
      precio: Number(values.precio),
      stock: Number(values.stock),
      stockMinimo: Number(values.stockMinimo)
    });

    if (created) {
      setValues(initialValues);
    }
  }

  return (
    <section className="panel" aria-labelledby="create-product-heading">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Inventario</p>
          <h2 id="create-product-heading">Agregar producto</h2>
        </div>
      </div>
      <form className="product-form" onSubmit={handleSubmit}>
        <label>
          Nombre
          <input
            name="nombre"
            value={values.nombre}
            onChange={updateField}
            autoComplete="off"
            required
            maxLength={120}
          />
        </label>
        <label>
          Precio
          <input
            name="precio"
            type="number"
            value={values.precio}
            onChange={updateField}
            min="0"
            step="0.01"
            required
          />
        </label>
        <label>
          Stock inicial
          <input
            name="stock"
            type="number"
            value={values.stock}
            onChange={updateField}
            min="0"
            step="1"
            required
          />
        </label>
        <label>
          Stock mínimo
          <input
            name="stockMinimo"
            type="number"
            value={values.stockMinimo}
            onChange={updateField}
            min="0"
            step="1"
            required
          />
        </label>
        <button className="button button-primary" type="submit" disabled={disabled}>
          Crear producto
        </button>
      </form>
    </section>
  );
}
