import { expect, type Locator, type Page } from '@playwright/test';

export class StorefrontPage {
  readonly page: Page;
  readonly productCards: Locator;
  readonly sortDropdown: Locator;

  constructor(page: Page) {
    this.page = page;
    this.productCards = page.getByRole('link').filter({
      has: page.getByRole('heading', { level: 5 }),
    });
    this.sortDropdown = page.getByRole('combobox', { name: /sort/i });
  }

  async goto(url: string): Promise<void> {
    await this.page.goto(url);
  }

  categoryCheckbox(categoryName: string): Locator {
    return this.page.getByRole('checkbox', { name: new RegExp(categoryName, 'i') });
  }

  async selectCategory(categoryName: string): Promise<void> {
    const checkbox = this.categoryCheckbox(categoryName);
    await checkbox.check();
    await expect(checkbox).toBeChecked();
  }

 async sortBy(label: string): Promise<void> {
  await this.sortDropdown.selectOption({ label: label });
}


  async getProductNames(): Promise<string[]> {
    const headings = this.productCards.getByRole('heading');
    const names = await headings.allInnerTexts();
    return names.map((name) => name.trim());
  }

    // Retrieve product prices as numbers
  async getProductPrices(): Promise<number[]> {
    const priceElements = this.productCards.locator(
      '[data-test="product-price"]'
    );

    const priceTexts = await priceElements.allTextContents();

    return priceTexts.map(priceText => {
      const match = priceText.match(/\d+(?:,\d{3})*(?:\.\d+)?/);

      if (!match) {
        throw new Error(`Unable to extract price from: ${priceText}`);
      }

      return Number(match[0].replace(/,/g, ''));
    });
  }

  async expectProductsMatchCategory(categoryName: string, expectedCount?: number): Promise<void> {
    const matchingLinks = this.page.getByRole('link', { name: new RegExp(categoryName, 'i') });

    if (expectedCount !== undefined) {
      await expect(matchingLinks).toHaveCount(expectedCount);
    }

    const headings = matchingLinks.getByRole('heading');
    const names = (await headings.allInnerTexts()).map((name) => name.trim());

    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      expect(name.toLowerCase()).toContain(categoryName.toLowerCase());
    }
  }
}