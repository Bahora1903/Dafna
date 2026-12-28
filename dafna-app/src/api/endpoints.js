import { apiRequest } from './client';

export const authApi = {
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: payload, auth: false }),
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: payload, auth: false }),
  refresh: (refreshToken) =>
    apiRequest('/auth/refresh', { method: 'POST', body: { refresh_token: refreshToken }, auth: false }),
  logout: (refreshToken) =>
    apiRequest('/auth/logout', { method: 'POST', body: { refresh_token: refreshToken } }),
  me: () => apiRequest('/auth/me'),
  updateMe: (payload) => apiRequest('/auth/me', { method: 'PATCH', body: payload }),
  uploadAvatar: (file) => {
    const fd = new FormData();
    fd.append('file', file);
    return apiRequest('/auth/me/avatar', { method: 'POST', body: fd, isFormData: true });
  },
};

export const catalogApi = {
  categories: () => apiRequest('/categories', { auth: false }),
  createCategory: (payload) => apiRequest('/categories', { method: 'POST', body: payload }),
  updateCategory: (id, payload) => apiRequest(`/categories/${id}`, { method: 'PATCH', body: payload }),
  deleteCategory: (id) => apiRequest(`/categories/${id}`, { method: 'DELETE' }),

  brands: () => apiRequest('/brands', { auth: false }),
  createBrand: (payload) => apiRequest('/brands', { method: 'POST', body: payload }),
  updateBrand: (id, payload) => apiRequest(`/brands/${id}`, { method: 'PATCH', body: payload }),
  deleteBrand: (id) => apiRequest(`/brands/${id}`, { method: 'DELETE' }),

  products: (params, options = {}) =>
    apiRequest('/products', { params, auth: Boolean(options.auth) }),
  productById: (id, lang = 'ru') => apiRequest(`/products/${id}`, { params: { lang }, auth: false }),
  compare: (ids, lang = 'ru') =>
    apiRequest('/products/compare', { params: { ids: ids.join(','), lang }, auth: false }),
  createProduct: (payload) => apiRequest('/products', { method: 'POST', body: payload }),
  updateProduct: (id, payload) => apiRequest(`/products/${id}`, { method: 'PATCH', body: payload }),
  deleteProduct: (id) => apiRequest(`/products/${id}`, { method: 'DELETE' }),

  uploadImage: (file) => {
    const fd = new FormData();
    fd.append('file', file);
    return apiRequest('/uploads/image', { method: 'POST', body: fd, isFormData: true });
  },
};

export const ordersApi = {
  create: (payload) => apiRequest('/orders', { method: 'POST', body: payload }),
  myOrders: () => apiRequest('/orders/my'),
  track: (orderNum) =>
    apiRequest(`/orders/track/${encodeURIComponent(orderNum.replace(/^#/, ''))}`, { auth: false }),
  listAll: (params) => apiRequest('/orders', { params }),
  getById: (id) => apiRequest(`/orders/${id}`),
  updateStatus: (id, status) =>
    apiRequest(`/orders/${id}/status`, { method: 'PATCH', body: { status } }),
};

export const commerceApi = {
  pickupPoints: () => apiRequest('/pickup-points', { auth: false }),
  validatePromo: (code, subtotal) =>
    apiRequest('/promo/validate', { method: 'POST', body: { code, subtotal }, auth: false }),
  subscribeNewsletter: (email) =>
    apiRequest('/newsletter', { method: 'POST', body: { email }, auth: false }),

  addresses: () => apiRequest('/addresses'),
  createAddress: (payload) => apiRequest('/addresses', { method: 'POST', body: payload }),
  updateAddress: (id, payload) => apiRequest(`/addresses/${id}`, { method: 'PATCH', body: payload }),
  setDefaultAddress: (id) => apiRequest(`/addresses/${id}/default`, { method: 'POST' }),
  deleteAddress: (id) => apiRequest(`/addresses/${id}`, { method: 'DELETE' }),

  favorites: (lang = 'ru') => apiRequest('/favorites', { params: { lang } }),
  toggleFavorite: (productId) => apiRequest(`/favorites/${productId}`, { method: 'POST' }),
  removeFavorite: (productId) => apiRequest(`/favorites/${productId}`, { method: 'DELETE' }),

  cart: (lang = 'ru') => apiRequest('/cart', { params: { lang } }),
  addCartItem: (payload, lang = 'ru') =>
    apiRequest('/cart/items', { method: 'POST', body: payload, params: { lang } }),
  updateCartItem: (itemId, quantity, lang = 'ru') =>
    apiRequest(`/cart/items/${itemId}`, { method: 'PATCH', body: { quantity }, params: { lang } }),
  deleteCartItem: (itemId, lang = 'ru') =>
    apiRequest(`/cart/items/${itemId}`, { method: 'DELETE', params: { lang } }),
  clearCart: () => apiRequest('/cart', { method: 'DELETE' }),
};

export const adminApi = {
  dashboard: (days = 30) => apiRequest('/admin/dashboard', { params: { days } }),
  users: (params) => apiRequest('/admin/users', { params }),
  updateUserRole: (userId, role) =>
    apiRequest(`/admin/users/${userId}/role`, { method: 'PATCH', body: { role } }),
  toggleUserActive: (userId) =>
    apiRequest(`/admin/users/${userId}/toggle-active`, { method: 'PATCH' }),
};

export const leadsApi = {
  createQuickOrder: (payload) =>
    apiRequest('/quick-orders', { method: 'POST', body: payload, auth: false }),
  listQuickOrders: (params) => apiRequest('/quick-orders', { params }),
  updateQuickOrderStatus: (id, status) =>
    apiRequest(`/quick-orders/${id}/status`, { method: 'PATCH', body: { status } }),

  createB2BRequest: (payload) =>
    apiRequest('/b2b-requests', { method: 'POST', body: payload, auth: false }),
  listB2BRequests: (params) => apiRequest('/b2b-requests', { params }),
  updateB2BRequestStatus: (id, status) =>
    apiRequest(`/b2b-requests/${id}/status`, { method: 'PATCH', body: { status } }),
};
