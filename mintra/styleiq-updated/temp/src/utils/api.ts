import type { Product } from '../types';

export const IS_DEMO_MODE = import.meta.env.VITE_DEMO_MODE === 'true';
const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
const SESSION_KEY = 'styleiq_guest_session_v1';
export type Address = { _id?: string; label: string; fullName: string; phone: string; line1: string; line2?: string; city: string; state: string; postalCode: string; country: string; isDefault?: boolean };
export type CheckoutCustomer = { name: string; email: string; phone: string; address: { line1: string; line2?: string; city: string; state: string; postalCode: string; country?: string } };
export type OrderItem = { productId: string; name: string; size: string; colorway: string; quantity: number; unitPrice: number };
export type AdminOrder = { _id?: string; orderNumber: string; customer: CheckoutCustomer; items: OrderItem[]; subtotal: number; discount: number; total: number; status: string; paymentMethod?: string; paymentStatus?: string; createdAt: string };
export type CustomerRecord = { id: string; name: string; email: string; emailVerified: boolean; addresses: Address[]; createdAt: string; orders: number; orderValue: number };
export type ReturnRecord = { _id: string; requestNumber: string; orderNumber: string; customerName: string; customerEmail: string; reason: string; details: string; status: string; adminNote?: string; createdAt: string; order?: { total: number; items: OrderItem[]; paymentMethod?: string; paymentStatus?: string; status?: string } };
export type AdminDashboardStats = { orders: number; customers: number; products: number; revenue: number; pending: number; returns?: number };
export type User = { id: string; name: string; email: string; role: string; emailVerified: boolean; addresses: Address[] };
export function getSessionId() {
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) { id = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `${Date.now()}_${Math.random().toString(36).slice(2)}`; localStorage.setItem(SESSION_KEY, id); }
  return id;
}
async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, { ...options, credentials: 'include', headers: { 'Content-Type': 'application/json', 'x-session-id': getSessionId(), ...options.headers } });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || `Request failed (${response.status})`);
  return payload as T;
}
export const api = {
  catalog: () => request<{ products: Product[] }>('/products'),
  store: () => request<{ state: { fitProfile?: unknown; cart?: unknown[]; wishlist?: string[]; savedLooks?: unknown[] } }>('/store'),
  saveStore: (body: object) => request('/store', { method: 'PUT', body: JSON.stringify(body) }),
  checkout: (promoCode: string | undefined, customer: CheckoutCustomer) => request<{ order: { orderNumber: string; total: number; status: string; paymentMethod: string } }>('/orders', { method: 'POST', body: JSON.stringify({ promoCode, customer, paymentMethod: 'cod' }) }),
  subscribe: (email: string) => request('/newsletter', { method: 'POST', body: JSON.stringify({ email }) }),
  me: () => request<{ user: User }>('/auth/me'),
  login: (email: string, password: string) => request<{ user: User }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (name: string, email: string, password: string) => request<{ requiresVerification: boolean; message: string; delivery: string }>('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) }),
  verifyEmail: (email: string, code: string) => request<{ user: User }>('/auth/verify-email', { method: 'POST', body: JSON.stringify({ email, code }) }),
  resendOtp: (email: string) => request<{ message: string; delivery: string }>('/auth/resend-otp', { method: 'POST', body: JSON.stringify({ email }) }),
  logout: () => request('/auth/logout', { method: 'POST' }),
  addresses: () => request<{ addresses: Address[] }>('/auth/addresses'),
  addAddress: (address: Omit<Address, '_id'>) => request<{ addresses: Address[] }>('/auth/addresses', { method: 'POST', body: JSON.stringify(address) }),
  deleteAddress: (id: string) => request<{ addresses: Address[] }>(`/auth/addresses/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  myOrders: () => request<{ orders: AdminOrder[] }>('/orders/mine'),
  myReturns: () => request<{ returns: ReturnRecord[] }>('/returns/mine'),
  requestReturn: (orderNumber: string, reason: string, details: string) => request<{ returnRequest: ReturnRecord }>('/returns', { method: 'POST', body: JSON.stringify({ orderNumber, reason, details }) }),
  adminDashboard: () => request<{ dashboard: AdminDashboardStats }>('/admin/dashboard'),
  adminOrders: (q = '', status = 'all') => request<{ orders: AdminOrder[]; pagination: { total: number } }>(`/admin/orders?q=${encodeURIComponent(q)}${status !== 'all' ? `&status=${encodeURIComponent(status)}` : ''}`),
  updateOrderStatus: (orderNumber: string, status: string) => request<{ order: AdminOrder }>(`/admin/orders/${encodeURIComponent(orderNumber)}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  adminCustomers: (q = '') => request<{ customers: CustomerRecord[] }>(`/admin/customers?q=${encodeURIComponent(q)}`),
  adminReturns: (status = 'all') => request<{ returns: ReturnRecord[] }>(`/admin/returns${status !== 'all' ? `?status=${encodeURIComponent(status)}` : ''}`),
  updateReturnStatus: (id: string, status: string, adminNote = '') => request<{ returnRequest: ReturnRecord }>(`/admin/returns/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: JSON.stringify({ status, adminNote }) }),
};
