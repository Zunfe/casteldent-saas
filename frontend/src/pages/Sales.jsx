import { useState } from 'react';
import DataTable from '../components/DataTable';
import ModalForm, { Field, SelectField } from '../components/ModalForm';

export default function Sales({ products, sales, onCreate }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ productId: '', productName: '', quantity: 1, unitPrice: 0, customer: 'Paciente general' });
  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const submit = async (e) => { e.preventDefault(); await onCreate(form); setOpen(false); };

  return (
    <section className="card wide">
      <div className="card-header"><div><span className="eyebrow">Facturación básica</span><h2>Ventas e historial</h2></div><button onClick={() => setOpen(true)}>Registrar venta</button></div>
      <DataTable
        columns={[
          { key: 'productName', label: 'Producto' }, { key: 'quantity', label: 'Cantidad' }, { key: 'unitPrice', label: 'Valor unitario', render: (r) => `$${Number(r.unitPrice).toLocaleString('es-CO')}` }, { key: 'total', label: 'Total', render: (r) => `$${Number(r.total).toLocaleString('es-CO')}` }, { key: 'customer', label: 'Cliente' }
        ]}
        rows={sales}
      />
      {open && (
        <ModalForm title="Registrar venta" onSubmit={submit} onClose={() => setOpen(false)}>
          <SelectField label="Producto" value={form.productId} onChange={(e) => { const p = products.find((item) => item.id === e.target.value); update('productId', e.target.value); update('productName', p?.name || ''); }} required>
            <option value="">Seleccione producto</option>{products.map((p) => <option key={p.id} value={p.id}>{p.name} · stock {p.stock}</option>)}
          </SelectField>
          <Field label="Cantidad" type="number" min="1" value={form.quantity} onChange={(e) => update('quantity', Number(e.target.value))} required />
          <Field label="Valor unitario" type="number" min="0" value={form.unitPrice} onChange={(e) => update('unitPrice', Number(e.target.value))} required />
          <Field label="Cliente" value={form.customer} onChange={(e) => update('customer', e.target.value)} />
        </ModalForm>
      )}
    </section>
  );
}
