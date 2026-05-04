import { AlertTriangle, Boxes, DollarSign, ShoppingCart } from 'lucide-react';
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import StatCard from '../components/StatCard';

export default function Dashboard({ analytics }) {
  return (
    <section className="page-grid">
      <div className="stats-grid">
        <StatCard label="Inventario total" value={analytics?.totalInventory ?? 0} hint="Unidades disponibles" icon={Boxes} />
        <StatCard label="Ventas" value={analytics?.totalSales ?? 0} hint="Registros históricos" icon={ShoppingCart} />
        <StatCard label="Ingresos" value={`$${Number(analytics?.totalRevenue || 0).toLocaleString('es-CO')}`} hint="Ventas registradas" icon={DollarSign} />
        <StatCard label="Críticos" value={analytics?.criticalProducts ?? 0} hint="Bajo stock" icon={AlertTriangle} />
      </div>

      <div className="card wide">
        <div className="card-header">
          <div><span className="eyebrow">Analítica básica</span><h2>Productos de mayor rotación</h2></div>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={analytics?.topProducts || []}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="quantity" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card">
        <div className="card-header"><h2>Movimientos recientes</h2></div>
        <div className="activity-list">
          {(analytics?.recentMovements || []).map((m) => (
            <div className="activity" key={m.id}>
              <strong>{m.productName}</strong>
              <span>{m.type} · {m.quantity} unidades</span>
            </div>
          ))}
          {(analytics?.recentMovements || []).length === 0 && <p className="muted">Aún no hay movimientos.</p>}
        </div>
      </div>
    </section>
  );
}
