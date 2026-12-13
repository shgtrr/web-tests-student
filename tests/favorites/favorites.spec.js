import { expect, test } from '../../fixtures/advertisements.fixture.js';
import { CatalogPage } from '../../pages/catalogPage.js';
import { FavoritesPage } from '../../pages/favoritesPage.js';

async function addFromCatalog(catalog, ad) {
  await catalog.search(ad.title);
  await expect(catalog.searchSummary(ad.title)).toBeVisible();
  const card = catalog.card(ad.id);
  await expect(card.title, `В каталоге должна быть карточка «${ad.title}» с ID ${ad.id}`).toHaveText(ad.title);
  await catalog.toggleFavorite(ad.id);
  await expect(card.favoriteButton, `Сердечко карточки «${ad.title}» должно быть выбрано`)
    .toHaveAttribute('aria-pressed', 'true');
}

async function expectFavorite(favorites, ad) {
  const card = favorites.card(ad.id);
  await expect(card.link).toBeVisible();
  await expect(card.link).toHaveAttribute('href', `/advertisements/${ad.id}`);
  await expect(card.title).toHaveText(ad.title);
  await expect(card.favoriteButton).toHaveAttribute('aria-pressed', 'true');
}

test('Fav1 В новом гостевом сеансе избранное пусто', async ({ page }) => {
  const favorites = new FavoritesPage(page);
  await favorites.open();

  await expect(favorites.heading).toHaveText('Избранное');
  await expect(favorites.emptyMessage).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);
});

test('Fav2 Добавление из каталога сохраняет название и ID в избранном', async ({ page, advertisements }) => {
  const ad = await advertisements.create();
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);
  await catalog.open();

  await addFromCatalog(catalog, ad);
  await catalog.openFavorites();

  await expect(favorites.heading).toHaveText('Избранное');
  await expectFavorite(favorites, ad);
});

test('Fav3 После обновления избранного карточка и выбранное сердечко сохраняются', async ({ page, advertisements }) => {
  const ad = await advertisements.create();
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);
  await catalog.open();
  await addFromCatalog(catalog, ad);
  await catalog.openFavorites();
  await expectFavorite(favorites, ad);

  await favorites.reload();

  await expect(page).toHaveURL('/favorites');
  await expectFavorite(favorites, ad);
});

test('Fav4 Удаление в избранном убирает карточку и сбрасывает сердечко в каталоге', async ({ page, advertisements }) => {
  const ad = await advertisements.create();
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);
  await catalog.open();
  await addFromCatalog(catalog, ad);
  await catalog.openFavorites();
  await expectFavorite(favorites, ad);

  await favorites.toggleFavorite(ad.id);

  await expect(favorites.card(ad.id).link).toHaveCount(0);
  await expect(favorites.emptyMessage).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);

  await catalog.open();
  await catalog.search(ad.title);
  const card = catalog.card(ad.id);
  await expect(card.title).toHaveText(ad.title);
  await expect(card.favoriteButton).toHaveAttribute('aria-pressed', 'false');
});

test('Fav5 Поиск без совпадений скрывает карточки, очистка возвращает обе', async ({ page, advertisements }) => {
  const first = await advertisements.create();
  const second = await advertisements.create();
  const catalog = new CatalogPage(page);
  const favorites = new FavoritesPage(page);
  await catalog.open();
  await addFromCatalog(catalog, first);
  await addFromCatalog(catalog, second);
  await catalog.openFavorites();
  await expectFavorite(favorites, first);
  await expectFavorite(favorites, second);

  await favorites.search('несуществующееслово');

  await expect(favorites.emptyMessage).toBeVisible();
  await expect(favorites.cards).toHaveCount(0);

  await favorites.search('');

  await expectFavorite(favorites, first);
  await expectFavorite(favorites, second);
});
