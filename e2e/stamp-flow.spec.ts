import { test, expect } from '@playwright/test';

test.describe('Stamp Flow', () => {
  test('should process PDF with stamp', async ({ page }) => {
    await page.goto('/');

    await page.locator('input[type="file"]').setInputFiles('e2e/fixtures/sample.pdf');

    await page.waitForTimeout(1000);

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: /start|开始/i }).click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toContain('.pdf');
  });
});
