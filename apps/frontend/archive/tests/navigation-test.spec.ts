import { test, expect } from '@playwright/test';

test('Navigation functionality test', async ({ page }) => {
  // Capture console logs
  page.on('console', (msg) => {
    console.log(`BROWSER: ${msg.type()}: ${msg.text()}`);
  });
  
  // Capture page errors
  page.on('pageerror', (exception) => {
    console.log(`BROWSER ERROR: ${exception}`);
  });

  await page.goto('/');
  await page.waitForTimeout(2000);

  console.log('=== Testing Navigation ===');

  // Test sidebar navigation clicks
  try {
    console.log('Testing Dashboard navigation...');
    await page.click('[data-testid="nav-dashboard"]');
    await page.waitForTimeout(1000);
    const currentURL = page.url();
    console.log('Current URL after Dashboard click:', currentURL);
    
    console.log('Testing Graph navigation...');
    await page.click('[data-testid="nav-graph"]');
    await page.waitForTimeout(1000);
    const graphURL = page.url();
    console.log('Current URL after Graph click:', graphURL);

    console.log('Testing Analytics navigation...');
    await page.click('[data-testid="nav-analytics"]');
    await page.waitForTimeout(1000);
    const analyticsURL = page.url();
    console.log('Current URL after Analytics click:', analyticsURL);

  } catch (error) {
    console.log('Navigation click error:', error);
  }

  // Test tab functionality on graph page
  console.log('=== Testing Graph Tabs ===');
  await page.goto('/graph');
  await page.waitForTimeout(2000);

  try {
    console.log('Testing 2D tab...');
    await page.click('[data-testid="tab-2d"]');
    await page.waitForTimeout(500);

    console.log('Testing 3D tab...');
    await page.click('[data-testid="tab-3d"]');
    await page.waitForTimeout(500);

    console.log('Testing Cosmograph tab...');
    await page.click('[data-testid="tab-cosmograph"]');
    await page.waitForTimeout(500);

    console.log('Testing Temporal tab...');
    await page.click('[data-testid="tab-temporal"]');
    await page.waitForTimeout(500);

    console.log('All tab clicks successful!');
  } catch (error) {
    console.log('Tab click error:', error);
  }

  // Test mobile hamburger menu
  console.log('=== Testing Mobile Menu ===');
  await page.setViewportSize({ width: 375, height: 667 });
  await page.reload();
  await page.waitForTimeout(2000);

  try {
    const hamburgerButton = page.locator('button[aria-label="Toggle sidebar"]');
    console.log('Hamburger button visible:', await hamburgerButton.isVisible());
    
    await hamburgerButton.click();
    await page.waitForTimeout(500);
    
    console.log('Mobile menu clicked successfully!');
  } catch (error) {
    console.log('Mobile menu click error:', error);
  }
});