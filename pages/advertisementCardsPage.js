import { BasePage } from './basePage.js';

export class AdvertisementCardsPage extends BasePage {
  constructor(page, searchMarker) {
    super(page);
    this.cards = page.getByTestId(/^advertisement-(card|row)$/);
    this.searchInput = page.getByTestId(searchMarker);
  }

  card(id) {
    const link = `a[href="/advertisements/${encodeURIComponent(id)}"]`;
    const container = this.cards.filter({ has: this.page.locator(link) });
    return {
      link: container.locator(link),
      title: container.getByRole('heading', { level: 3 }),
      favoriteButton: container.getByTestId('favorite-button').and(container.getByRole('button')),
    };
  }

  async search(query) {
    await this.searchInput.fill(query);
  }

  async toggleFavorite(id) {
    await this.card(id).favoriteButton.click();
  }
}
