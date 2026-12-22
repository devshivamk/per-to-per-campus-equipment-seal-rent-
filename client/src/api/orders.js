import api from './axios';
export const createOrder = (data) => api.post('/orders', data);
export const getMyOrders = (params) => api.get('/orders/mine', { params });
export const getSellerOrders = (params) => api.get('/orders/seller', { params });
export const getOrderById = (id) => api.get(`/orders/${id}`);
export const updateOrderStatus = (id, status, reason) => api.patch(`/orders/${id}/status`, { status, reason });
export const confirmHandover = (id) => api.patch(`/orders/${id}/confirm-handover`);
