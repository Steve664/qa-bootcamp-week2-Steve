import { test, expect } from '@playwright/test'

test('search returns results', async ({ page }) => {
    const firstLoad = page.waitForResponse('**/products**');
    await page.goto('https://practicesoftwaretesting.com');
    await firstLoad;

    const searchInput = page.getByRole('textbox');
    await searchInput.fill('pliers');

    const searchResponse = page.waitForResponse('**/products/search**');
    await page.getByRole('button', { name: /search/i }).click();
    await searchResponse;

    const searchResults = await page.getByRole('link', { name: /pliers/i }).count();
    expect(searchResults).toBeGreaterThan(0);
});