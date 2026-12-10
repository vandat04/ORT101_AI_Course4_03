/**
 * REST API Client structured for Java Spring Boot + SQL Server + JWT backend.
 * Currently operates in mock-first mode when VITE_USE_MOCK !== 'false',
 * allowing seamless switch to live Spring Boot endpoints via VITE_API_BASE_URL.
 */

export const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1',
  useMock: import.meta.env.VITE_USE_MOCK !== 'false',
};

const TOKEN_STORAGE_KEY = 'lab_rental_jwt_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_CONFIG.baseUrl}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errBody = await response.json().catch(() => ({
      message: `Request failed with status ${response.status}`,
    }));
    throw new Error(errBody.message || `HTTP ${response.status}`);
  }

  return response.json() as Promise<T>;
}

/**
 * Spring Boot REST endpoint map for integration reference:
 * - POST   /auth/login
 * - POST   /auth/register
 * - POST   /auth/forgot-password
 * - POST   /auth/reset-password
 * - GET    /equipment
 * - POST   /equipment
 * - PUT    /equipment/:id
 * - DELETE /equipment/:id
 * - GET    /categories
 * - GET    /users
 * - PATCH  /users/:id/status
 * - GET    /rentals
 * - POST   /rentals
 * - PATCH  /rentals/:id/approve
 * - PATCH  /rentals/:id/reject
 * - PATCH  /rentals/:id/handover
 * - PATCH  /rentals/:id/return-submit
 * - PATCH  /rentals/:id/return-confirm
 * - GET    /notifications
 */
