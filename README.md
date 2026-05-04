# Casteldent SaaS - Inventario, Ventas y Alertas

Plataforma SaaS MVP para microcomercios, aplicada al caso **Casteldent Clínica Odontológica**. Permite gestionar insumos, stock, proveedores, ventas, alertas de bajo inventario/vencimientos y analítica básica.

## Stack

- Frontend: React.js + Vite
- Backend: Node.js + Express
- Base de datos: Firebase Firestore
- Autenticación: Firebase Auth opcional
- Contenedores: Docker + Docker Compose
- API REST

## Estructura

```text
casteldent-saas/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── config/
│   │   ├── pages/
│   │   └── styles/
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
├── firestore.rules
└── README.md
```

## Módulos funcionales

1. **Inventario**: crear, editar, eliminar y listar productos con nombre, stock, proveedor, lote y vencimiento.
2. **Stock**: entradas, salidas e historial de movimientos.
3. **Proveedores**: CRUD completo.
4. **Ventas**: registro de ventas, descuento automático de stock e historial.
5. **Alertas**: bajo stock, próximos a vencer y vencidos.
6. **Analítica**: inventario total, ingresos, ventas, productos críticos y mayor rotación.

## Requisitos

- Node.js 20+
- npm 10+
- Docker Desktop opcional
- Proyecto Firebase con Firestore habilitado
- Cuenta de servicio Firebase Admin para backend

## Configuración Firebase

1. Entra a Firebase Console.
2. Crea un proyecto o usa uno existente.
3. Activa **Firestore Database**.
4. Opcional: activa **Authentication > Email/Password**.
5. Ve a **Project Settings > Service accounts > Generate new private key**.
6. Copia estos valores en `backend/.env`:

```env
FIREBASE_PROJECT_ID=tu-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@tu-project-id.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nTU_KEY\n-----END PRIVATE KEY-----\n"
FIREBASE_DATABASE_URL=https://tu-project-id.firebaseio.com
AUTH_REQUIRED=false
```

7. Copia la configuración web de Firebase en `frontend/.env`:

```env
VITE_API_URL=http://localhost:4000/api
VITE_AUTH_ENABLED=false
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

> Para el MVP local, `AUTH_REQUIRED=false` y `VITE_AUTH_ENABLED=false` permiten trabajar sin login. Para producción, cambia ambos a `true` e implementa pantalla de acceso con Firebase Auth.

## Ejecutar en localhost sin Docker

```bash
cd casteldent-saas
npm install
npm run install:all
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# Edita los .env con tus credenciales Firebase
npm run dev
```

URLs:

- Frontend: http://localhost:5173
- Backend: http://localhost:4000/api/health

## Ejecutar con Docker

```bash
cd casteldent-saas
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# Edita los .env con tus credenciales Firebase
docker compose up --build
```

## Endpoints principales

```text
GET    /api/products
POST   /api/products
GET    /api/products/:id
PUT    /api/products/:id
DELETE /api/products/:id

GET    /api/suppliers
POST   /api/suppliers
PUT    /api/suppliers/:id
DELETE /api/suppliers/:id

GET    /api/movements
POST   /api/movements

GET    /api/sales
POST   /api/sales

GET    /api/alerts
GET    /api/analytics
```

## Subir a GitHub

```bash
cd casteldent-saas
git init
git add .
git commit -m "feat: MVP Casteldent SaaS"
git branch -M main
git remote add origin https://github.com/tu-usuario/casteldent-saas.git
git push -u origin main
```

## Buenas prácticas incluidas

- Separación frontend/backend.
- Controladores, rutas, servicios y middlewares separados.
- Validación con Zod.
- Manejo centralizado de errores.
- Rate limit y Helmet.
- Transacciones Firestore en ventas y movimientos de stock.
- UI responsive tipo dashboard profesional.
- Dockerización para entorno local.

## Siguiente mejora recomendada

- Login completo con Firebase Auth.
- Roles: administrador, auxiliar, odontólogo.
- Multi-tenant real por `tenantId` para operar varios microcomercios.
- Importación de ventas desde Excel/CSV.
- Predicción de demanda con datos históricos.
- Despliegue en Cloud Run, Render, Railway o Firebase Hosting.
