
import { expect, type Locator, type Page } from '@playwright/test';

export class StorefrontPage {
  readonly page: Page;
  readonly productCards: Locator;

  constructor(page: Page) {
    this.page = page;
    this.productCards = page.locator('a[href*="/product/"]');
  }

  async goto(): Promise<void> {
    await this.page.goto('/#/');
  }

  searchInput(): Locator {
  return this.page.locator('[data-test="search-query"]');
  }

  async searchFor(productName: string): Promise<void> {
    await this.searchInput().fill(productName);
    await this.page.locator('[data-test="search-submit"]').click();
  }

  searchResults(productName: string): Locator {
    return this.productCards.filter({
      hasText: new RegExp(productName, 'i')
    });
  }

  async waitForSearchResults(productName: string): Promise<void> {
    await expect(
      this.page.getByRole('heading', {
        name: new RegExp(`Searched for: ${productName}`, 'i')
      })
    ).toBeVisible();

    await expect(this.productCards.first()).toBeVisible();
  }




async expectSearchResultsMatch(productName: string): Promise<void> {
  const resultsContainer = this.page.locator('[data-test="search_completed"]');
  const resultCount = this.page.locator('[data-test="search-result-count"]');
  const productTitles = this.page.locator('[data-test="product-name"]');

  await expect(resultsContainer).toBeVisible();

  await expect(resultCount).toContainText(
    new RegExp(`products found for '${productName}'`, 'i')
  );

  const names = await productTitles.allInnerTexts();

  expect(names.length).toBeGreaterThan(0);

  for (const name of names) {
    expect(name.trim().toLowerCase()).toContain(productName.toLowerCase());
  }
}







  categoryCheckbox(categoryName: string): Locator {
    return this.page.getByRole('checkbox', {
      name: new RegExp(categoryName, 'i')
    });
  }

  async selectCategory(categoryName: string): Promise<void> {
    const checkbox = this.categoryCheckbox(categoryName);
    await checkbox.check();
    await expect(checkbox).toBeChecked();
  }

  async getProductNames(): Promise<string[]> {
    const headings = this.productCards.getByRole('heading');
    const names = await headings.allInnerTexts();
    return names.map(name => name.trim());
  }

  async expectProductsMatchCategory(
    categoryName: string,
    expectedCount?: number
  ): Promise<void> {
    const matchingLinks = this.page.getByRole('link', {
      name: new RegExp(categoryName, 'i')
    });

    if (expectedCount !== undefined) {
      await expect(matchingLinks).toHaveCount(expectedCount);
    }

    const headings = matchingLinks.getByRole('heading');
    const names = (await headings.allInnerTexts()).map(name => name.trim());

    expect(names.length).toBeGreaterThan(0);

    for (const name of names) {
      expect(name.toLowerCase()).toContain(categoryName.toLowerCase());
    }
  }
}
