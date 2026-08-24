import axios from 'axios';
import type { Product, ProductRequest, InventoryItem, InventoryRequest, Order, OrderRequest } from '../types';

const api = axios.create({ baseURL: 'http://localhost:8181' });

// Products
export const getProducts = () => api.get<Product[]>('/api/product');
export const createProduct = (data: ProductRequest) => api.post<Product>('/api/product', data);
export const updateProduct = (id: number, data: ProductRequest) => api.put<Product>(`/api/product/${id}`, data);
export const deleteProduct = (id: number) => api.delete(`/api/product/${id}`);

// Inventory
export const getAllInventory = () => api.get<InventoryItem[]>('/api/inventory/all');
export const createInventory = (data: InventoryRequest) => api.post<InventoryItem>('/api/inventory', data);
export const updateInventory = (id: number, data: InventoryRequest) => api.put<InventoryItem>(`/api/inventory/${id}`, data);
export const deleteInventory = (id: number) => api.delete(`/api/inventory/${id}`);

// Orders
export const getOrders = () => api.get<Order[]>('/api/order');
export const placeOrder = (data: OrderRequest) => api.post<string>('/api/order', data);
export const deleteOrder = (id: number) => api.delete(`/api/order/${id}`);
