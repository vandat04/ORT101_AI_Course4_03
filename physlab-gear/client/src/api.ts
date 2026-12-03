import { BorrowRecord, Equipment, User } from './types';

const TOKEN_KEY = 'physlab-token';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null): void {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

function authHeaders(extra?: Record<string, string>): Record<string, string> {
  const token = getToken();
  return {
    ...(extra ?? {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export function register(payload: {
  email: string;
  name: string;
  password: string;
  role?: 'STUDENT' | 'ADMIN';
}): Promise<{ user: User; token: string }> {
  return fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).then((res) => handleResponse<{ user: User; token: string }>(res));
}

export function login(payload: {
  email: string;
  password: string;
}): Promise<{ user: User; token: string }> {
  return fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).then((res) => handleResponse<{ user: User; token: string }>(res));
}

export function fetchMe(): Promise<{ user: User }> {
  return fetch('/api/auth/me', { headers: authHeaders() }).then((res) =>
    handleResponse<{ user: User }>(res)
  );
}

export function fetchEquipment(): Promise<Equipment[]> {
  return fetch('/api/equipment', { headers: authHeaders() }).then((res) =>
    handleResponse<Equipment[]>(res)
  );
}

export function createEquipment(payload: {
  code: string;
  name: string;
  category: string;
  totalQty: number;
  imageUrl?: string;
}): Promise<Equipment> {
  return fetch('/api/equipment', {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  }).then((res) => handleResponse<Equipment>(res));
}

export function deleteEquipment(id: number): Promise<void> {
  return fetch(`/api/equipment/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  }).then((res) => handleResponse<void>(res));
}

export function repairEquipment(
  id: number,
  quantity: number
): Promise<Equipment> {
  return fetch(`/api/equipment/${id}/repair`, {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ quantity }),
  }).then((res) => handleResponse<Equipment>(res));
}

export function retireEquipment(
  id: number,
  quantity: number
): Promise<Equipment> {
  return fetch(`/api/equipment/${id}/retire`, {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ quantity }),
  }).then((res) => handleResponse<Equipment>(res));
}

export function fetchBorrows(): Promise<BorrowRecord[]> {
  return fetch('/api/borrows', { headers: authHeaders() }).then((res) =>
    handleResponse<BorrowRecord[]>(res)
  );
}

export function createBorrow(payload: {
  equipmentId: number;
  quantity: number;
}): Promise<BorrowRecord> {
  return fetch('/api/borrows', {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  }).then((res) => handleResponse<BorrowRecord>(res));
}

export function returnBorrow(
  borrowId: number,
  payload: {
    returnGoodQty: number;
    returnDamagedQty: number;
    damageNote?: string;
    returnImageUrl?: string;
  }
): Promise<BorrowRecord> {
  return fetch(`/api/borrows/${borrowId}/return`, {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  }).then((res) => handleResponse<BorrowRecord>(res));
}
