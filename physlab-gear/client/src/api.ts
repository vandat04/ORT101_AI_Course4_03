import { Equipment } from './types';

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export function fetchEquipment(): Promise<Equipment[]> {
  return fetch('/api/equipment').then((res) => handleResponse<Equipment[]>(res));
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
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).then((res) => handleResponse<Equipment>(res));
}

export function updateEquipment(
  id: number,
  payload: {
    name?: string;
    category?: string;
    totalQty?: number;
    imageUrl?: string | null;
  }
): Promise<Equipment> {
  return fetch(`/api/equipment/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).then((res) => handleResponse<Equipment>(res));
}

export function deleteEquipment(id: number): Promise<void> {
  return fetch(`/api/equipment/${id}`, { method: 'DELETE' }).then((res) =>
    handleResponse<void>(res)
  );
}
