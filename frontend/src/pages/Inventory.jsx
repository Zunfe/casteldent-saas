import { useState } from 'react';
import DataTable from '../components/DataTable';
import ModalForm, { Field, SelectField } from '../components/ModalForm';

const empty = { name: '', stock: 0, minStock: 5, supplierId: '', supplierName: '', batch: '', expirationDate: '', category: 'Insumo odontológico' };

export default function Inventory({ products, suppliers, onSave, onDelete }) {
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);

  const open = (row = null) => { setEditing(row); setForm(row || empty); };
  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const submit = async (e) => { e.preventDefault(); await onSave(editing?.id, form); setEditing(null); };

  return (
    <section className="card wide">
      <div className="card-header">
        <div><span className="eyebrow">CRUD completo</span><h2>Inventario de insumos</h2></div>
        <button onClick={() => open()}>Nuevo producto</button>
      </div>
      <DataTable
        columns={[
          { key: 'name', label: 'Producto' },
          { key: 'stock', label: 'Stock' },
          { key: 'minStock', label: 'Mínimo' },
          { key: 'supplierName', label: 'Proveedor' },
          { key: 'batch', label: 'Lote' },
          { key: 'expirationDate', label: 'Vencimiento' }
        ]}
        rows={products}
        actions={(row) => <><button className="small" onClick={() => open(row)}>Editar</button><button className="small danger" onClick={() => onDelete(row.id)}>Eliminar</button></>}
      />
      {editing !== null && (
        <ModalForm title={editing?.id ? 'Editar producto' : 'Nuevo producto'} onSubmit={submit} onClose={() => setEditing(null)}>
          <Field label="Nombre" value={form.name} onChange={(e) => update('name', e.target.value)} required />
          <Field label="Stock" type="number" value={form.stock} onChange={(e) => update('stock', Number(e.target.value))} required />
          <Field label="Stock mínimo" type="number" value={form.minStock} onChange={(e) => update('minStock', Number(e.target.value))} required />
          <SelectField label="Proveedor" value={form.supplierId || ''} onChange={(e) => {
            const supplier = suppliers.find((s) => s.id === e.target.value);
            update('supplierId', e.target.value); update('supplierName', supplier?.name || '');
          }}>
            <option value="">Sin proveedor</option>
            {suppliers.map((s) => <option value={s.id} key={s.id}>{s.name}</option>)}
          </SelectField>
          <Field label="Lote" value={form.batch} onChange={(e) => update('batch', e.target.value)} required />
          <Field label="Fecha de vencimiento" type="date" value={form.expirationDate} onChange={(e) => update('expirationDate', e.target.value)} required />
        </ModalForm>
      )}
    </section>
  );
}
