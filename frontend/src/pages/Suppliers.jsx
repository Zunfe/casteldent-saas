import { useState } from 'react';
import DataTable from '../components/DataTable';
import ModalForm, { Field } from '../components/ModalForm';

const empty = { name: '', contactName: '', phone: '', email: '', address: '' };

export default function Suppliers({ suppliers, onSave, onDelete }) {
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);
  const open = (row = null) => { setEditing(row); setForm(row || empty); };
  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));
  const submit = async (e) => { e.preventDefault(); await onSave(editing?.id, form); setEditing(null); };

  return (
    <section className="card wide">
      <div className="card-header"><div><span className="eyebrow">Abastecimiento</span><h2>Proveedores</h2></div><button onClick={() => open()}>Nuevo proveedor</button></div>
      <DataTable
        columns={[
          { key: 'name', label: 'Nombre' }, { key: 'contactName', label: 'Contacto' }, { key: 'phone', label: 'Teléfono' }, { key: 'email', label: 'Email' }, { key: 'address', label: 'Dirección' }
        ]}
        rows={suppliers}
        actions={(row) => <><button className="small" onClick={() => open(row)}>Editar</button><button className="small danger" onClick={() => onDelete(row.id)}>Eliminar</button></>}
      />
      {editing !== null && (
        <ModalForm title={editing?.id ? 'Editar proveedor' : 'Nuevo proveedor'} onSubmit={submit} onClose={() => setEditing(null)}>
          <Field label="Nombre" value={form.name} onChange={(e) => update('name', e.target.value)} required />
          <Field label="Contacto" value={form.contactName} onChange={(e) => update('contactName', e.target.value)} />
          <Field label="Teléfono" value={form.phone} onChange={(e) => update('phone', e.target.value)} />
          <Field label="Email" type="email" value={form.email} onChange={(e) => update('email', e.target.value)} />
          <Field label="Dirección" value={form.address} onChange={(e) => update('address', e.target.value)} />
        </ModalForm>
      )}
    </section>
  );
}
