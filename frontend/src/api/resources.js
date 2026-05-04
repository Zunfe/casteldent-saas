import api, { unwrap } from './http';

export const productsApi = {
  list: () => unwrap(api.get('/products')),
  create: (payload) => unwrap(api.post('/products', payload)),
  update: (id, payload) => unwrap(api.put(`/products/${id}`, payload)),
  remove: (id) => unwrap(api.delete(`/products/${id}`))
};

export const suppliersApi = {
  list: () => unwrap(api.get('/suppliers')),
  create: (payload) => unwrap(api.post('/suppliers', payload)),
  update: (id, payload) => unwrap(api.put(`/suppliers/${id}`, payload)),
  remove: (id) => unwrap(api.delete(`/suppliers/${id}`))
};

export const movementsApi = {
  list: () => unwrap(api.get('/movements')),
  create: (payload) => unwrap(api.post('/movements', payload))
};

export const salesApi = {
  list: () => unwrap(api.get('/sales')),
  create: (payload) => unwrap(api.post('/sales', payload))
};

export const alertsApi = { list: () => unwrap(api.get('/alerts')) };
export const analyticsApi = { get: () => unwrap(api.get('/analytics')) };
