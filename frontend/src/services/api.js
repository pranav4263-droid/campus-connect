const API_BASE = '/api';

// Helper to get stored access token
const getToken = () => localStorage.getItem('campus_access_token');

/**
 * Base fetch client handling JSON, Headers, Credentials, Non-JSON status responses, and auto-refresh on 401
 */
async function request(endpoint, options = {}, isRetry = false) {
  const token = getToken();

  const headers = {
    ...options.headers,
  };

  // If body is not FormData, default to application/json
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers,
    credentials: 'include', // send httpOnly cookies (refreshToken)
  };

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, config);

    // Handle 401 Unauthorized -> Attempt token refresh once
    if (response.status === 401 && !isRetry && !endpoint.includes('/auth/login') && !endpoint.includes('/auth/register')) {
      try {
        const refreshRes = await fetch(`${API_BASE}/auth/refresh`, {
          method: 'POST',
          credentials: 'include',
        });
        
        let refreshData = null;
        const refreshContentType = refreshRes.headers.get('content-type');
        if (refreshContentType && refreshContentType.includes('application/json')) {
          refreshData = await refreshRes.json();
        }

        if (refreshRes.ok && refreshData?.success && refreshData?.data?.accessToken) {
          localStorage.setItem('campus_access_token', refreshData.data.accessToken);
          // Retry original request with new token
          return request(endpoint, options, true);
        } else {
          // Refresh failed, clear session
          localStorage.removeItem('campus_access_token');
          localStorage.removeItem('campus_user');
          window.dispatchEvent(new Event('auth:unauthorized'));
        }
      } catch (err) {
        localStorage.removeItem('campus_access_token');
        localStorage.removeItem('campus_user');
        window.dispatchEvent(new Event('auth:unauthorized'));
      }
    }

    let data;
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      data = await response.json();
    } else {
      const text = await response.text();
      if (!response.ok) {
        throw new Error(`Server connection error (${response.status}: ${response.statusText || 'Backend Offline'})`);
      }
      try {
        data = JSON.parse(text);
      } catch {
        data = { success: false, message: text || `HTTP ${response.status}` };
      }
    }

    if (!response.ok || data.success === false) {
      throw new Error(data.message || `Request failed with status ${response.status}`);
    }

    return data;
  } catch (error) {
    throw error;
  }
}

export const api = {
  // ---- Health Check ----
  async getHealth() {
    return request('/health');
  },

  // ---- Auth Endpoints ----
  async register(name, email, password, role = 'student') {
    const safeRole = typeof role === 'string' ? role.toLowerCase().trim() : role?.name || 'student';
    return request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, role: safeRole, roleName: safeRole }),
    });
  },

  async login(email, password) {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  async refresh() {
    return request('/auth/refresh', {
      method: 'POST',
    });
  },

  async logout() {
    try {
      await request('/auth/logout', { method: 'POST' });
    } catch {
      // ignore logout failures
    } finally {
      localStorage.removeItem('campus_access_token');
      localStorage.removeItem('campus_user');
    }
  },

  async getMe() {
    return request('/auth/me');
  },

  // ---- User Management (RBAC) ----
  async getUsers() {
    return request('/users');
  },

  async getUserById(id) {
    return request(`/users/${id}`);
  },

  async createUser(userData) {
    return request('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  async updateUser(id, updates) {
    return request(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  async deleteUser(id) {
    return request(`/users/${id}`, {
      method: 'DELETE',
    });
  },

  // ---- File Uploads ----
  async uploadFile(fileObject) {
    const formData = new FormData();
    formData.append('file', fileObject);

    return request('/uploads', {
      method: 'POST',
      body: formData,
    });
  },

  async getFiles() {
    return request('/uploads');
  },

  async getCampusOverview() {
    return request('/campus/overview');
  },

  async getCampusStatus() {
    return request('/campus/status');
  },

  async deleteFile(id) {
    return request(`/uploads/${id}`, {
      method: 'DELETE',
    });
  },

  // ---- Notifications ----
  async getNotifications() {
    return request('/notifications');
  },

  async markNotificationRead(id) {
    return request(`/notifications/${id}/read`, {
      method: 'PATCH',
    });
  },

  async createNotification(payload, type, message) {
    let body;
    if (typeof payload === 'object' && payload !== null) {
      body = payload;
    } else {
      body = { recipient: payload, type, message };
    }

    return request('/notifications', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
};
