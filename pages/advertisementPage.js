import { BasePage } from './basePage.js';

export class AdvertisementPage extends BasePage {
  constructor(page) {
    super(page);
    this.details = page.getByTestId('ad-detail-page');
    this.title = this.details.getByTestId('ad-title');
    this.description = this.details.getByTestId('ad-description');
    this.price = this.details.getByTestId('ad-price');
    this.quantity = this.details.getByTestId('ad-quantity');
  }

  photo(title) {
    return this.details.getByRole('img', { name: `${title} - фото 1`, exact: true });
  }
}
