import { BarChart3, Bell, Boxes, ClipboardList, Menu, PackagePlus, ShoppingCart, Truck } from 'lucide-react';

const items = [
  { key: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  { key: 'inventory', label: 'Inventario', icon: Boxes },
  { key: 'stock', label: 'Stock', icon: PackagePlus },
  { key: 'suppliers', label: 'Proveedores', icon: Truck },
  { key: 'sales', label: 'Ventas', icon: ShoppingCart },
  { key: 'alerts', label: 'Alertas', icon: Bell }
];

export default function Layout({ active, setActive, children }) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">C</div>
          <div>
            <strong>Casteldent</strong>
            <span>SaaS Inventory</span>
          </div>
        </div>
        <nav>
          {items.map(({ key, label, icon: Icon }) => (
            <button className={active === key ? 'nav-item active' : 'nav-item'} key={key} onClick={() => setActive(key)}>
              <Icon size={18} /> {label}
            </button>
          ))}
        </nav>
        <div className="sidebar-card">
          <ClipboardList size={20} />
          <p>Control odontológico con alertas y trazabilidad.</p>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <div>
            <span className="eyebrow">Plataforma SaaS para microcomercios</span>
            <h1>Gestión operativa Casteldent</h1>
          </div>
          <button className="ghost"><Menu size={18} /> MVP Local</button>
        </header>
        {children}
      </main>
    </div>
  );
}
