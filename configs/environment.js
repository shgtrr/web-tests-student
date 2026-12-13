import { fileURLToPath } from 'node:url';

try {
  process.loadEnvFile(fileURLToPath(new URL('../.env', import.meta.url)));
} catch (error) {
  if (error.code !== 'ENOENT') {
    throw error;
  }
}

export const baseURL = process.env.BASE_URL || 'https://testboard.avito.com';

export function loadCredentials() {
  const email = process.env.E2E_USER_EMAIL;
  const password = process.env.E2E_USER_PASSWORD;

  if (!email?.trim() || !password?.trim()) {
    throw new Error('Укажите E2E_USER_EMAIL и E2E_USER_PASSWORD учебного аккаунта в .env или в окружении.');
  }

  return { email: email.trim().toLowerCase(), password };
}
