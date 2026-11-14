// Switch USE_MOCK to false once the FastAPI backend is running, and point
// API_URL at it (on a phone, use your computer's LAN IP, not localhost).
export const USE_MOCK = true;
export const API_URL = 'http://localhost:8000';

// Simulates network latency so loading states show up while using mock data.
export function mockDelay(value, ms = 300) {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

export async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`${options.method ?? 'GET'} ${path} failed: ${res.status}`);
  }
  return res.json();
}
