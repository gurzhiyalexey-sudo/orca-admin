import { AdminRecipe } from './types';
import { apiUrl } from './config';

let inMemoryToken: string | null = null;
let onUnauthorizedCallback: (() => void) | null = null;

export function setAuthToken(token: string | null) {
  inMemoryToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryToken;
}

export function setOnUnauthorized(cb: () => void) {
  onUnauthorizedCallback = cb;
}

async function request<T>(
  url: string,
  options: RequestInit = {}
): Promise<{ ok: boolean; status: number; data?: T; errors?: Record<string, string[]>; message?: string }> {
  const headers = new Headers(options.headers || {});
  headers.set('Accept', 'application/json');

  if (inMemoryToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${inMemoryToken}`);
  }

  try {
    const res = await fetch(apiUrl(url), {
      ...options,
      headers,
      credentials: 'omit',
    });

    const contentType = res.headers.get('content-type') || '';
    let json: any = null;
    if (contentType.includes('application/json')) {
      try {
        json = await res.json();
      } catch {
        // ignore parse error
      }
    }

    if (res.status === 401) {
      inMemoryToken = null;
      if (!url.includes('/api/admin/login') && onUnauthorizedCallback) {
        onUnauthorizedCallback();
      }
      return {
        ok: false,
        status: 401,
        message: json?.message || (url.includes('/api/admin/login') ? 'Неверный email или пароль' : 'Сессия истекла или не авторизована'),
      };
    }

    if (res.status === 204) {
      return { ok: true, status: 204 };
    }

    if (!res.ok) {
      if (res.status === 429) {
        return {
          ok: false,
          status: 429,
          message: 'Слишком много попыток. Пожалуйста, подождите минуту перед повторным входом.',
        };
      }
      return {
        ok: false,
        status: res.status,
        errors: json?.errors,
        message: json?.message || `Ошибка сервера (${res.status})`,
      };
    }

    return { ok: true, status: res.status, data: json?.data !== undefined ? json.data : json };
  } catch (err: unknown) {
    return {
      ok: false,
      status: 0,
      message: err instanceof Error ? err.message : 'Сетевая ошибка при запросе',
    };
  }
}

export const api = {
  async login(email: string, password: string) {
    return request<{ token: string; token_type: string; expires_at: string }>('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
  },

  async logout() {
    const res = await request<void>('/api/admin/logout', {
      method: 'POST',
    });
    setAuthToken(null);
    return res;
  },

  async getRecipes() {
    return request<AdminRecipe[]>('/api/admin/recipes');
  },

  async getRecipe(slug: string) {
    return request<AdminRecipe>(`/api/admin/recipes/${slug}`);
  },

  async createRecipe(formData: FormData) {
    return request<AdminRecipe>('/api/admin/recipes', {
      method: 'POST',
      body: formData,
    });
  },

  async updateRecipe(slug: string, formData: FormData) {
    // Laravel method spoofing for multipart PUT
    formData.append('_method', 'PUT');
    return request<AdminRecipe>(`/api/admin/recipes/${slug}`, {
      method: 'POST',
      body: formData,
    });
  },

  async deleteRecipe(slug: string) {
    return request<void>(`/api/admin/recipes/${slug}`, {
      method: 'DELETE',
    });
  },
};

