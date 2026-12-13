import { advertisementData, expect, test } from '../../fixtures/advertisements.fixture.js';
import { AdvertisementPage } from '../../pages/advertisementPage.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { CreateAdvertisementPage, createAdvertisementPath } from '../../pages/createAdvertisementPage.js';
import { LoginPage } from '../../pages/loginPage.js';
import { MainPage } from '../../pages/mainPage.js';
import { ProfilePage } from '../../pages/profilePage.js';

test('Create1 Публикация объявления и проверка в профиле, каталоге и карточке', async ({ authedPage, creationTraffic }) => {
  const ad = advertisementData();
  const form = new CreateAdvertisementPage(authedPage);
  const mainPage = new MainPage(authedPage);
  const profile = new ProfilePage(authedPage);
  const catalog = new CatalogPage(authedPage);
  const details = new AdvertisementPage(authedPage);

  const id = await test.step('Опубликовать объявление с фотографией', async () => {
    await form.open();
    await form.fill(ad);
    creationTraffic.expectTitle(ad.title);
    await form.publish();
    const publishedId = await creationTraffic.publishedId();
    await expect(authedPage).toHaveURL('/my/advertisements');
    return publishedId;
  });

  await test.step('Найти точное название в своих объявлениях', async () => {
    await mainPage.openProfile();
    await profile.openMyAdvertisements();
    await expect(profile.myAdvertisementsHeading).toHaveText('Мои объявления');
    await expect(profile.advertisementTitle(ad.title)).toHaveText(ad.title);
  });

  await test.step('Найти объявление в каталоге по полному названию и открыть карточку', async () => {
    await catalog.open();
    await catalog.search(ad.title);
    await expect(catalog.searchSummary(ad.title)).toBeVisible();
    await expect(catalog.card(id).title, `В выдаче должна быть карточка с ID ${id}`).toHaveText(ad.title);
    await catalog.openAdvertisement(id);
  });

  await test.step('Проверить поля и загрузку фотографии', async () => {
    await expect(authedPage).toHaveURL(new RegExp(`/advertisements/${id}/?$`));
    await expect(details.title).toHaveText(ad.title);
    await expect(details.description).toHaveText(ad.description);
    await expect(details.price).toHaveText(`${ad.price.toLocaleString('ru-RU')} ₽`);
    await expect(details.quantity).toHaveText(`В наличии ${ad.quantity} шт.`);
    const photo = details.photo(ad.title);
    await expect(photo).toBeVisible();
    await expect.poll(() => photo.evaluate((img) => img.naturalWidth), {
      message: 'У загруженной фотографии должна быть ненулевая ширина',
    }).toBeGreaterThan(0);
  });
});

test('Create2 Пустая форма показывает три ошибки и остаётся открытой', async ({ authedPage, creationTraffic }) => {
  const form = new CreateAdvertisementPage(authedPage);
  await form.open();
  await form.publish();

  await expect(form.titleError).toHaveText('Введите название объявления');
  await expect(form.descriptionError).toHaveText('Добавьте описание');
  await expect(form.photoError).toHaveText('Загрузите хотя бы одну фотографию');
  await expect(form.form).toBeVisible();
  await expect(authedPage).toHaveURL(createAdvertisementPath);
  expect(creationTraffic.requestCount, 'Пустая форма не должна отправлять POST создания').toBe(0);
});

test('Create3 Гость при открытии формы создания переходит на страницу входа', async ({ page }) => {
  await new CreateAdvertisementPage(page).open();

  await expect(page).toHaveURL(/\/auth\/login\/?(?:\?.*)?$/);
  await expect(new LoginPage(page).heading).toBeVisible();
});

async function expectFormPreserved(form, ad, photoSource) {
  await expect(form.title).toHaveValue(ad.title);
  await expect(form.description).toHaveValue(ad.description);
  await expect(form.price).toHaveValue(String(ad.price));
  await expect(form.quantity).toHaveValue(String(ad.quantity));
  await expect(form.photoPreview).toBeVisible();
  await expect(form.photoPreview).toHaveAttribute('src', photoSource);
}

test('Create4 Цена 1 000 001 ₽ отклоняется без отправки формы', async ({ authedPage, creationTraffic }) => {
  const form = new CreateAdvertisementPage(authedPage);
  const ad = advertisementData({ price: 1_000_001 });
  await form.open();
  await form.fill(ad);
  const photoSource = await form.photoPreview.getAttribute('src');
  creationTraffic.expectTitle(ad.title);
  await form.publish();

  await expect(form.priceError).toHaveText('Цена не должна превышать 1 000 000 ₽');
  await expect(authedPage).toHaveURL(createAdvertisementPath);
  await expect(form.form).toBeVisible();
  await expectFormPreserved(form, ad, photoSource);
  expect(creationTraffic.requestCount, 'Форма с недопустимой ценой не должна отправлять POST создания').toBe(0);
});

test('Create5 Количество 101 отклоняется без отправки формы', async ({ authedPage, creationTraffic }) => {
  const form = new CreateAdvertisementPage(authedPage);
  const ad = advertisementData({ quantity: 101 });
  await form.open();
  await form.fill(ad);
  const photoSource = await form.photoPreview.getAttribute('src');
  creationTraffic.expectTitle(ad.title);
  await form.publish();

  await expect(form.quantityError).toHaveText('Количество не должно превышать 100');
  await expect(authedPage).toHaveURL(createAdvertisementPath);
  await expect(form.form).toBeVisible();
  await expectFormPreserved(form, ad, photoSource);
  expect(creationTraffic.requestCount, 'Форма с недопустимым количеством не должна отправлять POST создания').toBe(0);
});
