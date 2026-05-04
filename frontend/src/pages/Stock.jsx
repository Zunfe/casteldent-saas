import { useState } from 'react';
import DataTable from '../components/DataTable';
import ModalForm, { Field, SelectField } from '../components/ModalForm';

export default function Stock({ products, movements, onCreate }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ productId: '', productName: '', type: 'entrada', quantity: 1, reason: 'Ajuste manual' });
  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const submit = async (e) => { e.preventDefault(); await onCreate(form); setOpen(false); };

  return (
    <section className="card wide">
      <div className="card-header"><div><span className="eyebrow">Trazabilidad</span><h2>Entradas y salidas de stock</h2></div><button onClick={() => setOpen(true)}>Registrar movimiento</button></div>
      <DataTable
        columns={[
          { key: 'productName', label: 'Producto' }, { key: 'type', label: 'Tipo' }, { key: 'quantity', label: 'Cantidad' }, { key: 'reason', label: 'Motivo' }, { key: 'date', label: 'Fecha', render: (r) => new Date(r.date).toLocaleDateString('es-CO') }
        ]}
        rows={movements}
      />
      {open && (
        <ModalForm title="Registrar movimiento" onSubmit={submit} onClose={() => setOpen(false)}>
          <SelectField label="Producto" value={form.productId} onChange={(e) => { const p = products.find((item) => item.id === e.target.value); update('productId', e.target.value); update('productName', p?.name || ''); }} required>
            <option value="">Seleccione producto</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name} · stock {p.stock}</option>)}
          </SelectField>
          <SelectField label="Tipo" value={form.type} onChange={(e) => update('type', e.target.value)}><option value="entrada">Entrada</option><option value="salida">Salida</option></SelectField>
          <Field label="Cantidad" type="number" min="1" value={form.quantity} onChange={(e) => update('quantity', Number(e.target.value))} required />
          <Field label="Motivo" value={form.reason} onChange={(e) => update('reason', e.target.value)} />
        </ModalForm>
      )}
    </section>
  );
}
