import { AdvertisementCardsPage } from './advertisementCardsPage.js';

export class FavoritesPage extends AdvertisementCardsPage {
  constructor(page) {
    super(page, 'favorites-search');
    this.cards = page.getByTestId(/^favorites-(grid|list)$/).locator(this.cards);
    this.heading = page.getByTestId('favorites-title');
    this.emptyMessage = page.getByText('В избранном пока пусто', { exact: true });
  }

  async open() {
    await super.open('/favorites');
  }

  async reload() {
    await this.page.reload({ waitUntil: 'domcontentloaded' });
  }
}
