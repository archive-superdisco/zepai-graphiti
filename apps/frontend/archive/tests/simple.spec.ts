import { test, expect } from '@playwright/test';

test('Basic page load test', async ({ page }) => {
  // Navigate to the page
  await page.goto('/');
  await page.waitForTimeout(3000);

  // Take a screenshot to see what's happening
  await page.screenshot({ path: 'page-screenshot.png' });

  // Check if the page has any content
  const bodyText = await page.textContent('body');
  console.log('Body text length:', bodyText?.length || 0);
  
  // Check for any obvious error messages
  const hasError = await page.locator('text=Error').isVisible().catch(() => false);
  console.log('Has error on page:', hasError);

  // Check if sidebar is present
  const sidebarExists = await page.locator('[data-testid="sidebar"]').isVisible().catch(() => false);
  console.log('Sidebar exists:', sidebarExists);

  // Check browser console for errors
  const logs = [];
  page.on('console', msg => logs.push(msg.text()));
  
  await page.reload();
  await page.waitForTimeout(2000);
  
  console.log('Console logs:', logs);
});