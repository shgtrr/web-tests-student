import { BasePage } from './basePage.js';

export const createAdvertisementPath = '/advertisements/create';

export class CreateAdvertisementPage extends BasePage {
  constructor(page) {
    super(page);
    this.form = page.getByTestId('create-ad-form');
    this.title = this.form.getByTestId('title-input');
    this.description = this.form.getByTestId('description-input');
    this.price = this.form.getByTestId('price-input');
    this.quantityToggle = this.form.getByTestId('quantity-toggle');
    this.quantity = this.form.getByTestId('quantity-input');
    this.photoInput = this.form.getByTestId('photo-input');
    this.photoPreview = this.form.getByTestId('new-photo-preview-0').locator('img');
    this.submitButton = this.form.getByTestId('submit-button');
    const visibleError = (field) => this.form.getByTestId(`${field}-error`).filter({ visible: true });
    this.titleError = visibleError('title');
    this.descriptionError = visibleError('description');
    this.photoError = visibleError('photo');
    this.priceError = visibleError('price');
    this.quantityError = visibleError('quantity');
  }

  async open() {
    await super.open(createAdvertisementPath);
  }

  async fill({ title, description, price, quantity, photo }) {
    await this.title.fill(title);
    await this.description.fill(description);
    await this.price.fill(String(price));
    await this.quantityToggle.click();
    await this.quantity.fill(String(quantity));
    await this.photoInput.setInputFiles(photo);
    await this.photoPreview.waitFor({ state: 'visible' });
  }

  async publish() {
    await this.submitButton.click();
  }
}
