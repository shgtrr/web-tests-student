import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.email = page.getByText('Email:', { exact: true }).locator('+ span');
    this.myAdvertisements = page.getByTestId('my-ads-link');
    this.myAdvertisementsHeading = page.getByTestId('my-ads-title');
  }

  async openMyAdvertisements() {
    await this.myAdvertisements.click();
  }

  advertisementTitle(title) {
    return this.page.getByText(title, { exact: true });
  }
}
