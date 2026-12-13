export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5557/api';

// Returns Authorization header with the JWT token stored at login.
// Pass extra headers (e.g. Content-Type) to merge them in.
export const authHeaders = (extra = {}) => ({
  Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
  ...extra,
});

export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem('user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

/**
 * Centralized fetch wrapper with automatic Bearer token injection and 401 auto-logout.
 */
export const apiFetch = async (path, options = {}) => {
  const url = path.startsWith('http') ? path : `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  const { token, headers: extraHeaders, ...fetchOptions } = options;
  const authToken = token || localStorage.getItem('token') || '';

  const response = await fetch(url, {
    ...fetchOptions,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...extraHeaders,
    },
  });

  if (response.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    if (!window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/register')) {
      window.location.assign('/login');
    }
    throw new Error('Sesi tamat. Sila log masuk semula.');
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.message || data?.error || `Request failed: ${response.statusText}`);
  }

  return data;
};
