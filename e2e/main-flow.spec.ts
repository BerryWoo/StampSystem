import { test, expect } from '@playwright/test';

test.describe('Main Application Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should display application title', async ({ page }) => {
    await expect(page.locator('h3')).toContainText('PDF');
  });

  test('should show upload area', async ({ page }) => {
    await expect(page.locator('.ant-upload-drag')).toBeVisible();
  });

  test('should upload a PDF file', async ({ page }) => {
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles('e2e/fixtures/sample.pdf');
    await expect(page.locator('.ant-select-selection-item')).toBeVisible();
  });

  test('should preview PDF pages', async ({ page }) => {
    await page.locator('input[type="file"]').setInputFiles('e2e/fixtures/sample.pdf');
    await expect(page.locator('canvas')).toBeVisible();
  });
});
