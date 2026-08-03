// Thin API client. All calls go through the Vite proxy to the backend.

async function post(path, body) {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export const api = {
  health: () => fetch('/api/health').then((r) => r.json()),
  explore: (context) => post('/api/explore', context),
  prepare: (sessionId) => post('/api/prepare', { sessionId }),
  deliver: (sessionId) => post('/api/deliver', { sessionId }),
  sustain: (sessionId, reflection) => post('/api/sustain', { sessionId, reflection }),
};
