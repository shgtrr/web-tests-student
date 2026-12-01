import { baseURL } from '../configs/environment.js';

export async function login(request, credentials) {
  const response = await request.post('/api/v1/auth/login', { data: credentials });

  if (!response.ok()) {
    throw new Error(`Ошибка входа через API Testboard (HTTP ${response.status()}).`);
  }

  const { user, token } = await response.json();
  if (!user || typeof token !== 'string' || !token) {
    throw new Error('В ответе API Testboard отсутствует пользователь или токен.');
  }

  return { user, token };
}

export async function applyAuthToLocalStorage(page, auth) {
  const origin = new URL(baseURL).origin;
  await page.addInitScript(({ origin, user, token }) => {
    if (window.location.origin === origin) {
      localStorage.setItem('auth-storage', JSON.stringify({ state: { user, token }, version: 0 }));
      localStorage.setItem('auth_user', JSON.stringify(user));
      localStorage.setItem('auth_token', token);
    }
  }, { origin, user: auth.user, token: auth.token });

  await page.goto('/', { waitUntil: 'domcontentloaded' });
}
