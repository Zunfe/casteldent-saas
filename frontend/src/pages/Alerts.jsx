export default function Alerts({ alerts }) {
  const groups = [
    { title: 'Bajo stock', rows: alerts?.lowStock || [], tone: 'danger', text: (p) => `${p.name} tiene ${p.stock} unidades. Mínimo: ${p.minStock}` },
    { title: 'Próximos a vencer', rows: alerts?.expiring || [], tone: 'warning', text: (p) => `${p.name} vence el ${p.expirationDate}. Lote ${p.batch}` },
    { title: 'Vencidos', rows: alerts?.expired || [], tone: 'danger', text: (p) => `${p.name} venció el ${p.expirationDate}. Retirar del inventario clínico.` }
  ];

  return (
    <section className="alerts-grid">
      {groups.map((group) => (
        <div className="card" key={group.title}>
          <div className="card-header"><h2>{group.title}</h2><span className={`badge ${group.tone}`}>{group.rows.length}</span></div>
          <div className="alert-list">
            {group.rows.map((row) => <div className={`alert ${group.tone}`} key={row.id}><strong>{row.name}</strong><span>{group.text(row)}</span></div>)}
            {group.rows.length === 0 && <p className="muted">Sin alertas en esta categoría.</p>}
          </div>
        </div>
      ))}
    </section>
  );
}
