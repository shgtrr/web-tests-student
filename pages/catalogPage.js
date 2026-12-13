import { AdvertisementCardsPage } from './advertisementCardsPage.js';

export class CatalogPage extends AdvertisementCardsPage {
  constructor(page) {
    super(page, 'search-input');
    this.favoritesLink = page.getByTestId('favorites-link-guest');
    this.headerReady = this.favoritesLink.or(page.getByTestId('favorites-link'));
  }

  async open() {
    await super.open();
    await this.headerReady.waitFor({ state: 'visible' });
  }

  async openFavorites() {
    await this.favoritesLink.click();
    await this.page.waitForURL('/favorites');
  }

  searchSummary(title) {
    return this.page.getByText(`«${title}»:`, { exact: true });
  }

  async openAdvertisement(id) {
    await this.card(id).link.click();
  }
}
