import { loadCredentials } from '../../configs/environment.js';
import { test, expect } from '../../fixtures/auth.fixture.js';
import { LoginPopupPage } from '../../pages/loginPopupPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { ProfilePage } from '../../pages/profilePage.js';

test('пустая форма показывает ошибки email и пароля', async ({ page }) => {
  // Arrange
  const mainPage = new MainPage(page);
  const loginPopup = new LoginPopupPage(page);
  await mainPage.open();
  await mainPage.openLogin();

  // Act
  await loginPopup.submit();

  // Assert
  await expect(loginPopup.emailError).toHaveText('Email обязателен');
  await expect(loginPopup.passwordError).toHaveText('Пароль обязателен');
});

test('вход через API показывает email учебного аккаунта в профиле', async ({ authedPage }) => {
  // Arrange
  const mainPage = new MainPage(authedPage);
  const profilePage = new ProfilePage(authedPage);
  const { email: expectedEmail } = loadCredentials();

  // Act
  await mainPage.openProfile();

  // Assert
  await expect(profilePage.email).toBeVisible();
  await expect(profilePage.email).toHaveText(expectedEmail);
});
