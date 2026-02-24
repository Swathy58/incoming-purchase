import client from './client';

export const authApi = {
  login: ({ email, password }) => client.post('/login', { email, password }),
};

export const customerApi = {
  list: (search) => client.get('/customers', { params: { search } }),
  create: (data) => client.post('/customers', data),
  update: (id, data) => client.put(`/customers/${id}`, data),
  remove: (id) => client.delete(`/customers/${id}`),
};

export const partApi = {
  list: (search) => client.get('/parts', { params: { search } }),
  get: (id) => client.get(`/parts/${id}`),
};

export const migrationApi = {
  migrateParts: (file) => {
    const form = new FormData();
    form.append('file', file);
    return client.post('/migration/parts/excel', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export const ordersApi = {
  list: () => client.get('/orders'),
  create: (data) => client.post('/orders', data),
  get: (id) => client.get(`/orders/${id}`),
  update: (id, data) => client.put(`/orders/${id}`, data),
  remove: (id) => client.delete(`/orders/${id}`),
};

export const dashboardApi = {
  stats: () => client.get('/dashboard/stats'),
};
