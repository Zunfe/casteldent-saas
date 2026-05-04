import { useMemo, useState, useEffect } from 'react';
import './styles/global.css';
import { productsApi, suppliersApi, salesApi } from './api/resources';

const SERVICIOS  = ['Limpieza dental', 'Extracción dental', 'Resina dental', 'Ortodoncia - Revisión', 'Consulta general', 'Blanqueamiento dental', 'Endodoncia', 'Corona dental', 'Implante dental', 'Otro'];
const CATEGORIAS = ['Insumo odontológico', 'Anestesia', 'Protección', 'Material', 'Instrumental', 'Higiene'];

const CAT_COLOR = { Anestesia: '#3b82f6', Protección: '#0d9488', Material: '#2563eb', Instrumental: '#ea580c', Higiene: '#16a34a' };
const catColor = (cat) => CAT_COLOR[cat] || '#7c3aed';

const fmtDate = (s) => {
  if (!s) return 'N/A';
  const d = new Date(s + 'T00:00:00');
  return isNaN(d.getTime()) ? 'N/A' : `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
};

const getEstado = (p) => {
  const stock  = Number(p.stock  || 0);
  const minimo = Number(p.minimo || 5);
  if (stock < minimo) return stock < 10 ? { label: 'Crítico', cls: 'estado-critico' } : { label: 'Bajo', cls: 'estado-bajo' };
  if (p.vencimiento) {
    const diff = (new Date(p.vencimiento + 'T00:00:00') - new Date()) / 86400000;
    if (diff >= 0 && diff <= 60) return { label: 'Por vencer', cls: 'estado-por-vencer' };
  }
  return { label: 'Normal', cls: 'estado-normal' };
};

// Backend → Frontend
const mapProduct  = (p) => ({ id: p.id, nombre: p.name, stock: p.stock, minimo: p.minStock ?? 5, proveedor: p.supplierName || '', lote: p.batch || '', vencimiento: p.expirationDate || '', categoria: p.category || 'Insumo odontológico' });
const mapSupplier = (s) => ({ id: s.id, nombre: s.name, contacto: s.contactName || '', telefono: s.phone || '', email: s.email || '' });
const mapSale     = (s) => ({ id: s.id, cliente: s.customer || '', servicio: s.service || s.productName || '', cantidad: s.quantity, total: s.total ?? s.quantity * s.unitPrice, fecha: (s.date || '').split('T')[0], status: s.status || 'Completado', insumos: s.insumos || [] });

const emptyProductForm  = { id: null, nombre: '', stock: '', minimo: '5', categoria: 'Insumo odontológico', proveedor: '', lote: '', vencimiento: '' };
const emptySupplierForm = { id: null, nombre: '', contacto: '', telefono: '', email: '' };
const emptySaleForm     = () => ({ cliente: '', servicio: SERVICIOS[0], monto: '', fecha: new Date().toISOString().split('T')[0], status: 'Completado', insumos: [] });

export default function App() {
  const [view, setView]       = useState('landing');
  const [module, setModule]   = useState('dashboard');
  const [loading, setLoading] = useState(false);

  const [products,  setProducts]  = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [sales,     setSales]     = useState([]);

  const [productForm,  setProductForm]  = useState(emptyProductForm);
  const [supplierForm, setSupplierForm] = useState(emptySupplierForm);
  const [saleForm,     setSaleForm]     = useState(emptySaleForm());

  // Inventory UI state
  const [showProdForm, setShowProdForm] = useState(false);
  const [invFilter,    setInvFilter]    = useState('todos');
  const [invSearch,    setInvSearch]    = useState('');

  useEffect(() => { if (view === 'app') loadAll(); }, [view]);

  async function loadAll() {
    setLoading(true);
    try {
      const [prods, sups, sls] = await Promise.all([
        productsApi.list(), suppliersApi.list(), salesApi.list()
      ]);
      setProducts(prods.map(mapProduct));
      setSuppliers(sups.map(mapSupplier));
      setSales(sls.map(mapSale));
    } catch (err) { console.error('Error cargando datos:', err); }
    finally { setLoading(false); }
  }

  const alerts = useMemo(() => {
    const today  = new Date();
    const next30 = new Date(); next30.setDate(today.getDate() + 30);
    return {
      lowStock: products.filter((p) => Number(p.stock) <= Number(p.minimo)),
      expiring: products.filter((p) => { const d = new Date(p.vencimiento + 'T00:00:00'); return d >= today && d <= next30; })
    };
  }, [products]);

  const todayStr     = new Date().toISOString().split('T')[0];
  const yesterdayStr = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const salesHoy     = sales.filter(s => s.fecha === todayStr);
  const salesAyer    = sales.filter(s => s.fecha === yesterdayStr);
  const totalHoy     = salesHoy.reduce((acc, s) => acc + Number(s.total || 0), 0);
  const totalAyer    = salesAyer.reduce((acc, s) => acc + Number(s.total || 0), 0);
  const pctVsAyer    = totalAyer > 0 ? Math.round(((totalHoy - totalAyer) / totalAyer) * 100) : (totalHoy > 0 ? 100 : 0);

  const totalStock = products.reduce((acc, p) => acc + Number(p.stock || 0), 0);
  const totalSales = sales.reduce((acc, s) => acc + Number(s.total || 0), 0);

  const filteredProducts = products.filter((p) => {
    if (invSearch && !p.nombre.toLowerCase().includes(invSearch.toLowerCase())) return false;
    const e = getEstado(p);
    if (invFilter === 'critico') return e.label === 'Crítico' || e.label === 'Bajo';
    if (invFilter === 'vencer')  return e.label === 'Por vencer';
    return true;
  });

  const changeModule = (mod) => { setModule(mod); setShowProdForm(false); setInvFilter('todos'); setInvSearch(''); };

  const login = (e) => { e.preventDefault(); setView('app'); setModule('dashboard'); };

  // ── Products ──────────────────────────────────────────────────────
  const saveProduct = async (e) => {
    e.preventDefault();
    const payload = { name: productForm.nombre, stock: Number(productForm.stock), minStock: Number(productForm.minimo) || 5, category: productForm.categoria, batch: productForm.lote, expirationDate: productForm.vencimiento, supplierName: productForm.proveedor };
    try {
      if (productForm.id) {
        const updated = await productsApi.update(productForm.id, payload);
        setProducts((prev) => prev.map((p) => p.id === productForm.id ? mapProduct(updated) : p));
      } else {
        const created = await productsApi.create(payload);
        setProducts((prev) => [...prev, mapProduct(created)]);
      }
    } catch (err) { console.error('Error guardando producto:', err); }
    setProductForm(emptyProductForm);
    setShowProdForm(false);
  };

  const editProduct   = (p)  => { setProductForm(p); setShowProdForm(true); };
  const deleteProduct = async (id) => {
    try { await productsApi.remove(id); setProducts((prev) => prev.filter((p) => p.id !== id)); }
    catch (err) { console.error('Error eliminando producto:', err); }
  };

  // ── Suppliers ─────────────────────────────────────────────────────
  const saveSupplier = async (e) => {
    e.preventDefault();
    const payload = { name: supplierForm.nombre, contactName: supplierForm.contacto, phone: supplierForm.telefono, email: supplierForm.email };
    try {
      if (supplierForm.id) {
        const updated = await suppliersApi.update(supplierForm.id, payload);
        setSuppliers((prev) => prev.map((s) => s.id === supplierForm.id ? mapSupplier(updated) : s));
      } else {
        const created = await suppliersApi.create(payload);
        setSuppliers((prev) => [...prev, mapSupplier(created)]);
      }
    } catch (err) { console.error('Error guardando proveedor:', err); }
    setSupplierForm(emptySupplierForm);
  };

  const editSupplier   = (s)  => { setSupplierForm(s); setModule('suppliers'); };
  const deleteSupplier = async (id) => {
    try { await suppliersApi.remove(id); setSuppliers((prev) => prev.filter((s) => s.id !== id)); }
    catch (err) { console.error('Error eliminando proveedor:', err); }
  };

  // ── Sales ─────────────────────────────────────────────────────────
  const addInsumo    = () => setSaleForm((prev) => ({ ...prev, insumos: [...prev.insumos, { nombre: '', cantidad: 1, unidad: 'unidades' }] }));
  const removeInsumo = (i) => setSaleForm((prev) => ({ ...prev, insumos: prev.insumos.filter((_, idx) => idx !== i) }));
  const updateInsumo = (i, field, val) => setSaleForm((prev) => ({ ...prev, insumos: prev.insumos.map((ins, idx) => idx === i ? { ...ins, [field]: val } : ins) }));

  const saveSale = async (e) => {
    e.preventDefault();
    const payload = { service: saleForm.servicio, unitPrice: Number(saleForm.monto), quantity: 1, customer: saleForm.cliente || 'Paciente general', date: saleForm.fecha || new Date().toISOString(), status: saleForm.status, insumos: saleForm.insumos.filter((ins) => ins.nombre) };
    try {
      const created = await salesApi.create(payload);
      setSales((prev) => [mapSale(created), ...prev]);
    } catch (err) { console.error('Error registrando venta:', err); }
    setSaleForm(emptySaleForm());
  };

  // ── LANDING ───────────────────────────────────────────────────────
  if (view === 'landing') {
    return (
      <div className="landing">
        <header className="landing-header">
          <div className="brand">
            <div className="brand-logo">C</div>
            <div><strong>Casteldent SaaS</strong><span>Inventario inteligente para microcomercios</span></div>
          </div>
          <nav className="landing-nav">
            <a href="#funcionalidades">Funcionalidades</a>
            <a href="#beneficios">Beneficios</a>
            <button onClick={() => setView('login')}>Iniciar sesión</button>
          </nav>
        </header>
        <main className="hero">
          <section className="hero-content">
            <span className="badge">MVP SaaS para clínica odontológica</span>
            <h1>Controla inventario, ventas, stock y alertas desde una sola plataforma.</h1>
            <p>Plataforma web para microcomercios que permite gestionar productos, proveedores, movimientos de stock, ventas y alertas de vencimiento o bajo stock.</p>
            <div className="hero-actions">
              <button onClick={() => setView('login')}>Entrar al sistema</button>
              <a href="#funcionalidades">Ver funcionalidades</a>
            </div>
          </section>
          <section className="hero-panel">
            <div className="panel-top"><span>Dashboard</span><strong>Casteldent</strong></div>
            <div className="mini-grid">
              <div><span>Stock total</span><strong>{totalStock}</strong></div>
              <div><span>Ventas</span><strong>${totalSales.toLocaleString('es-CO')}</strong></div>
              <div><span>Alertas</span><strong>{alerts.lowStock.length + alerts.expiring.length}</strong></div>
            </div>
            <div className="mock-table">
              <div><span>Producto</span><span>Stock</span></div>
              {products.slice(0, 3).map((p) => <div key={p.id}><span>{p.nombre}</span><strong>{p.stock}</strong></div>)}
            </div>
          </section>
        </main>
        <section id="funcionalidades" className="features-section">
          <span className="section-label">Funcionalidades CRUD</span>
          <h2>Todo lo necesario para operar el inventario de la clínica</h2>
          <div className="features-grid">
            <Feature title="Inventario"  text="Crear, editar y eliminar productos con nombre, stock, proveedor, lote y fecha de vencimiento." />
            <Feature title="Proveedores" text="Administrar proveedores mediante CRUD completo." />
            <Feature title="Ventas"      text="Registrar ventas por servicio dental con insumos utilizados." />
            <Feature title="Alertas"     text="Detectar bajo stock y productos próximos a vencer." />
            <Feature title="Dashboard"   text="Visualizar métricas básicas del negocio en tiempo real." />
            <Feature title="Estados"     text="Control de estado por producto: Normal, Bajo, Crítico y Por vencer." />
          </div>
        </section>
        <section id="beneficios" className="benefits">
          <div><span className="section-label">Beneficios</span><h2>Menos pérdidas, más control y mejores decisiones</h2></div>
          <div className="benefit-list">
            <p>Control digital centralizado de insumos odontológicos.</p>
            <p>Reducción de pérdidas por vencimiento o sobreinventario.</p>
            <p>Mayor trazabilidad de movimientos y ventas.</p>
          </div>
        </section>
      </div>
    );
  }

  // ── LOGIN ─────────────────────────────────────────────────────────
  if (view === 'login') {
    return (
      <div className="login-page">
        <div className="login-card">
          <div className="brand center">
            <div className="brand-logo">C</div>
            <div><strong>Casteldent SaaS</strong><span>Acceso administrativo</span></div>
          </div>
          <h1>Iniciar sesión</h1>
          <p>Ingresa al panel para administrar inventario, ventas y alertas.</p>
          <form onSubmit={login}>
            <label>Correo<input type="email" defaultValue="admin@casteldent.com" required /></label>
            <label>Contraseña<input type="password" defaultValue="123456" required /></label>
            <button type="submit">Entrar al dashboard</button>
          </form>
          <button className="link-button" onClick={() => setView('landing')}>Volver al inicio</button>
        </div>
      </div>
    );
  }

  // ── APP SHELL ─────────────────────────────────────────────────────
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">C</div>
          <div><strong>Casteldent</strong><span>SaaS Inventory</span></div>
        </div>
        <nav>
          <NavButton active={module === 'dashboard'}  onClick={() => changeModule('dashboard')}>Dashboard</NavButton>
          <NavButton active={module === 'inventory'}  onClick={() => changeModule('inventory')}>Inventario</NavButton>
          <NavButton active={module === 'suppliers'}  onClick={() => changeModule('suppliers')}>Proveedores</NavButton>
          <NavButton active={module === 'sales'}      onClick={() => changeModule('sales')}>Ventas</NavButton>
          <NavButton active={module === 'alerts'}     onClick={() => changeModule('alerts')}>Alertas</NavButton>
        </nav>
        <button className="logout" onClick={() => { setView('landing'); setProducts([]); setSales([]); setSuppliers([]); }}>
          Cerrar sesión
        </button>
      </aside>

      <main className="main">
        <header className="topbar">
          <div><span className="eyebrow">Panel administrativo</span><h1>Gestión operativa Casteldent</h1></div>
          <button className="ghost">Usuario administrador</button>
        </header>

        {loading && <p style={{ padding: '1rem', opacity: 0.6 }}>Cargando datos...</p>}

        {/* Dashboard */}
        {!loading && module === 'dashboard' && (
          <>
            <section className="stats-grid">
              <Stat title="Productos"   value={products.length}                                 text="Productos registrados" />
              <Stat title="Stock total" value={totalStock}                                      text="Unidades disponibles" />
              <Stat title="Ventas"      value={`$${totalSales.toLocaleString('es-CO')}`}        text="Ingresos registrados" />
              <Stat title="Alertas"     value={alerts.lowStock.length + alerts.expiring.length} text="Riesgos activos" />
            </section>
            <section className="content-grid">
              <div className="card">
                <div className="card-header"><div><span className="eyebrow">Inventario reciente</span><h2>Productos</h2></div></div>
                <SimpleProductTable products={products} getEstado={getEstado} />
              </div>
              <div className="card">
                <div className="card-header"><div><span className="eyebrow">Alertas</span><h2>Estado crítico</h2></div></div>
                <AlertList alerts={alerts} />
              </div>
            </section>
          </>
        )}

        {/* Inventario */}
        {!loading && module === 'inventory' && (
          <section className="card wide">
            <div className="inv-toolbar">
              <div className="inv-filters">
                <button className={invFilter === 'todos'   ? 'filter-btn active' : 'filter-btn'} onClick={() => setInvFilter('todos')}>Todos</button>
                <button className={invFilter === 'critico' ? 'filter-btn active' : 'filter-btn'} onClick={() => setInvFilter('critico')}>Stock Crítico</button>
                <button className={invFilter === 'vencer'  ? 'filter-btn active' : 'filter-btn'} onClick={() => setInvFilter('vencer')}>Por Vencer</button>
              </div>
              <div className="inv-search-row">
                <input className="inv-search" placeholder="Buscar producto..." value={invSearch} onChange={(e) => setInvSearch(e.target.value)} />
                <button className="btn-nuevo" onClick={() => { setProductForm(emptyProductForm); setShowProdForm(true); }}>+ Nuevo Producto</button>
              </div>
            </div>

            {showProdForm && (
              <div className="prod-form-card">
                <div className="prod-form-header">
                  <h3>{productForm.id ? 'Editar Producto' : 'Nuevo Producto'}</h3>
                  <button className="close-form" onClick={() => { setShowProdForm(false); setProductForm(emptyProductForm); }}>✕</button>
                </div>
                <form className="prod-form-grid" onSubmit={saveProduct}>
                  <div className="form-field">
                    <label>Nombre</label>
                    <input placeholder="Nombre del producto" value={productForm.nombre} onChange={(e) => setProductForm({ ...productForm, nombre: e.target.value })} required />
                  </div>
                  <div className="form-field">
                    <label>Categoría</label>
                    <select value={productForm.categoria} onChange={(e) => setProductForm({ ...productForm, categoria: e.target.value })}>
                      {CATEGORIAS.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Stock</label>
                    <input type="number" min="0" placeholder="0" value={productForm.stock} onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })} required />
                  </div>
                  <div className="form-field">
                    <label>Stock mínimo</label>
                    <input type="number" min="0" placeholder="5" value={productForm.minimo} onChange={(e) => setProductForm({ ...productForm, minimo: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Proveedor</label>
                    <input placeholder="Nombre del proveedor" value={productForm.proveedor} onChange={(e) => setProductForm({ ...productForm, proveedor: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Lote</label>
                    <input placeholder="Código de lote" value={productForm.lote} onChange={(e) => setProductForm({ ...productForm, lote: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Vencimiento</label>
                    <input type="date" value={productForm.vencimiento} onChange={(e) => setProductForm({ ...productForm, vencimiento: e.target.value })} />
                  </div>
                  <div className="prod-form-actions">
                    <button type="button" className="btn-cancelar" onClick={() => { setShowProdForm(false); setProductForm(emptyProductForm); }}>Cancelar</button>
                    <button type="submit" className="btn-registrar">{productForm.id ? 'Actualizar' : 'Crear Producto'}</button>
                  </div>
                </form>
              </div>
            )}

            <div className="table-wrap">
              <table className="inv-table">
                <thead>
                  <tr>
                    <th>Producto</th><th>Categoría</th><th>Stock</th><th>Mínimo</th>
                    <th>Vencimiento</th><th>Estado</th><th>Proveedor</th><th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((p) => {
                    const estado   = getEstado(p);
                    const stockBajo = Number(p.stock) < Number(p.minimo);
                    return (
                      <tr className="inv-row" key={p.id}>
                        <td><div className="prod-cell"><div className="prod-icon">📦</div><span className="prod-name">{p.nombre}</span></div></td>
                        <td><span style={{ color: catColor(p.categoria), fontWeight: 600 }}>{p.categoria}</span></td>
                        <td><span className={stockBajo ? 'stock-low' : 'stock-ok'}>{p.stock}</span></td>
                        <td style={{ color: 'var(--muted)' }}>{p.minimo}</td>
                        <td>{fmtDate(p.vencimiento)}</td>
                        <td><span className={estado.cls}>{estado.label}</span></td>
                        <td style={{ color: 'var(--muted)' }}>{p.proveedor || '—'}</td>
                        <td className="actions">
                          <button onClick={() => editProduct(p)}>Editar</button>
                          <button className="danger" onClick={() => deleteProduct(p.id)}>Eliminar</button>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredProducts.length === 0 && (
                    <tr><td colSpan={8} className="empty" style={{ textAlign: 'center', padding: '2rem' }}>No hay productos que coincidan.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Proveedores */}
        {!loading && module === 'suppliers' && (
          <section className="card wide">
            <div className="card-header"><div><span className="eyebrow">CRUD completo</span><h2>Proveedores</h2></div></div>
            <form className="form-grid" onSubmit={saveSupplier}>
              <input placeholder="Nombre proveedor" value={supplierForm.nombre}   onChange={(e) => setSupplierForm({ ...supplierForm, nombre: e.target.value })}   required />
              <input placeholder="Contacto"         value={supplierForm.contacto} onChange={(e) => setSupplierForm({ ...supplierForm, contacto: e.target.value })} required />
              <input placeholder="Teléfono"         value={supplierForm.telefono} onChange={(e) => setSupplierForm({ ...supplierForm, telefono: e.target.value })} required />
              <input placeholder="Email" type="email" value={supplierForm.email}  onChange={(e) => setSupplierForm({ ...supplierForm, email: e.target.value })}    required />
              <button type="submit">{supplierForm.id ? 'Actualizar' : 'Crear proveedor'}</button>
            </form>
            <Table>
              <thead><tr><th>Nombre</th><th>Contacto</th><th>Teléfono</th><th>Email</th><th>Acciones</th></tr></thead>
              <tbody>
                {suppliers.map((s) => (
                  <tr key={s.id}>
                    <td>{s.nombre}</td><td>{s.contacto}</td><td>{s.telefono}</td><td>{s.email}</td>
                    <td className="actions">
                      <button onClick={() => editSupplier(s)}>Editar</button>
                      <button className="danger" onClick={() => deleteSupplier(s.id)}>Eliminar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </section>
        )}

        {/* Ventas */}
        {!loading && module === 'sales' && (
          <div className="sales-layout">
            <div className="card sale-form-card">
              <div className="sale-form-header">
                <h2>Nueva Venta</h2>
                <span className="sale-id">ID: V-{new Date().getFullYear()}-{String(sales.length + 1).padStart(3, '0')}</span>
              </div>
              <form onSubmit={saveSale}>
                <div className="sale-form-grid">
                  <div className="form-field">
                    <label>Paciente</label>
                    <input placeholder="Nombre del paciente" value={saleForm.cliente} onChange={(e) => setSaleForm({ ...saleForm, cliente: e.target.value })} />
                  </div>
                  <div className="form-field">
                    <label>Servicio</label>
                    <select value={saleForm.servicio} onChange={(e) => setSaleForm({ ...saleForm, servicio: e.target.value })}>
                      {SERVICIOS.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="form-field">
                    <label>Monto</label>
                    <input type="number" placeholder="$0" value={saleForm.monto} onChange={(e) => setSaleForm({ ...saleForm, monto: e.target.value })} required />
                  </div>
                  <div className="form-field">
                    <label>Fecha</label>
                    <input type="date" value={saleForm.fecha} onChange={(e) => setSaleForm({ ...saleForm, fecha: e.target.value })} required />
                  </div>
                </div>
                <div className="insumos-section">
                  <span className="insumos-label">Insumos Utilizados</span>
                  <div className="insumos-list">
                    {saleForm.insumos.map((ins, i) => (
                      <div className="insumo-row" key={i}>
                        <select value={ins.nombre} onChange={(e) => updateInsumo(i, 'nombre', e.target.value)}>
                          <option value="">Seleccionar insumo</option>
                          {products.map((p) => <option key={p.id} value={p.nombre}>{p.nombre}</option>)}
                        </select>
                        <input className="insumo-qty"  type="number" min="1" value={ins.cantidad} onChange={(e) => updateInsumo(i, 'cantidad', Number(e.target.value))} />
                        <input className="insumo-unit" value={ins.unidad} onChange={(e) => updateInsumo(i, 'unidad', e.target.value)} placeholder="unidades" />
                        <button type="button" className="insumo-remove" onClick={() => removeInsumo(i)}>✕</button>
                      </div>
                    ))}
                  </div>
                  <button type="button" className="add-insumo-btn" onClick={addInsumo}>+ Agregar Insumo</button>
                </div>
                <div className="sale-form-footer">
                  <button type="button" className="btn-cancelar" onClick={() => setSaleForm(emptySaleForm())}>Cancelar</button>
                  <button type="submit" className="btn-registrar">Registrar Venta</button>
                </div>
              </form>
            </div>

            <div className="sales-right">
              <div className="ventas-hoy-card">
                <span className="ventas-hoy-label">Ventas Hoy</span>
                <strong className="ventas-hoy-total">${totalHoy.toLocaleString('es-CO')}</strong>
                <div className="ventas-hoy-footer">
                  <span>{salesHoy.length} {salesHoy.length === 1 ? 'servicio' : 'servicios'}</span>
                  <span className={pctVsAyer >= 0 ? 'pct-up' : 'pct-down'}>{pctVsAyer >= 0 ? '+' : ''}{pctVsAyer}% vs ayer</span>
                </div>
              </div>
              <div className="card ventas-recientes-card">
                <h3>Ventas Recientes</h3>
                <div className="ventas-recientes-list">
                  {sales.slice(0, 6).map((s) => (
                    <div className="venta-reciente-item" key={s.id}>
                      <div className="venta-reciente-top">
                        <strong>{s.cliente || 'Paciente general'}</strong>
                        <span className={s.status === 'Completado' ? 'badge-completado' : 'badge-pendiente'}>{s.status}</span>
                      </div>
                      <div className="venta-reciente-bottom">
                        <span className="venta-servicio">{s.servicio}</span>
                        <div className="venta-meta">
                          <span className="venta-total">${Number(s.total).toLocaleString('es-CO')}</span>
                          <span className="venta-fecha">{s.fecha}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                  {sales.length === 0 && <p className="empty">No hay ventas registradas.</p>}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Alertas */}
        {!loading && module === 'alerts' && (
          <section className="card wide">
            <div className="card-header"><div><span className="eyebrow">Alertas automáticas</span><h2>Bajo stock y vencimientos</h2></div></div>
            <AlertList alerts={alerts} />
          </section>
        )}
      </main>
    </div>
  );
}

function Feature({ title, text }) {
  return <article className="feature-card"><h3>{title}</h3><p>{text}</p></article>;
}

function NavButton({ active, children, onClick }) {
  return <button className={active ? 'nav-item active' : 'nav-item'} onClick={onClick}>{children}</button>;
}

function Stat({ title, value, text }) {
  return <div className="stat-card"><span>{title}</span><strong>{value}</strong><small>{text}</small></div>;
}

function Table({ children }) {
  return <div className="table-wrap"><table>{children}</table></div>;
}

function SimpleProductTable({ products, getEstado }) {
  return (
    <Table>
      <thead><tr><th>Producto</th><th>Stock</th><th>Estado</th><th>Vencimiento</th></tr></thead>
      <tbody>
        {products.slice(0, 5).map((p) => {
          const e = getEstado(p);
          return (
            <tr key={p.id}>
              <td>{p.nombre}</td>
              <td>{p.stock}</td>
              <td><span className={e.cls}>{e.label}</span></td>
              <td>{p.vencimiento || 'N/A'}</td>
            </tr>
          );
        })}
      </tbody>
    </Table>
  );
}

function AlertList({ alerts }) {
  return (
    <div className="alerts-list">
      {alerts.lowStock.length === 0 && alerts.expiring.length === 0 && <p className="empty">No hay alertas activas.</p>}
      {alerts.lowStock.map((p)  => <div className="alert-item danger-alert"  key={`stock-${p.id}`}><strong>Bajo stock</strong><span>{p.nombre} tiene {p.stock} unidades (mínimo: {p.minimo}).</span></div>)}
      {alerts.expiring.map((p) => <div className="alert-item warning-alert" key={`exp-${p.id}`}><strong>Próximo a vencer</strong><span>{p.nombre} vence el {p.vencimiento}.</span></div>)}
    </div>
  );
}