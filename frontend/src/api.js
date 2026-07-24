const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

async function request(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(data?.error || `Blad zapytania (${res.status})`);
    err.status = res.status;
    err.payload = data;
    throw err;
  }
  return data;
}

export const api = {
  login: (email, password) => request('/auth/login', { method: 'POST', body: { email, password } }),
  me: (token) => request('/auth/me', { token }),

  projects: (token) => request('/projects', { token }),
  createProject: (token, body) => request('/projects', { method: 'POST', body, token }),

  issues: (token, projectId) => request(`/projects/${projectId}/issues`, { token }),
  createIssue: (token, projectId, body) => request(`/projects/${projectId}/issues`, { method: 'POST', body, token }),
  updateIssue: (token, issueId, body) => request(`/issues/${issueId}`, { method: 'PUT', body, token }),

  activeTimer: (token) => request('/users/me/active-timer', { token }),
  startTimer: (token, issueId) => request(`/issues/${issueId}/timer/start`, { method: 'POST', token }),
  stopTimer: (token, worklogId) => request(`/worklogs/${worklogId}/timer/stop`, { method: 'POST', token }),
};
