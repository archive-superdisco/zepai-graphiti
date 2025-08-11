import { test, expect } from '@playwright/test';

test('Tab click test - focused debugging', async ({ page }) => {
  // Capture console logs and errors
  page.on('console', (msg) => {
    console.log(`BROWSER: ${msg.type()}: ${msg.text()}`);
  });
  
  page.on('pageerror', (exception) => {
    console.log(`BROWSER ERROR: ${exception}`);
  });

  console.log('=== Tab Click Debugging Test ===');
  
  // Go directly to graph page
  await page.goto('/graph');
  await page.waitForTimeout(2000);
  
  console.log('Page loaded, taking screenshot...');
  await page.screenshot({ path: 'test-results/before-tab-click.png' });
  
  // Check if tabs are visible and get their positions
  const tab2D = page.locator('[data-testid="tab-2d"]');
  const sidebar = page.locator('[data-testid="sidebar"]');
  
  const tabVisible = await tab2D.isVisible();
  const sidebarVisible = await sidebar.isVisible();
  
  console.log(`2D Tab visible: ${tabVisible}`);
  console.log(`Sidebar visible: ${sidebarVisible}`);
  
  if (tabVisible) {
    const tabBox = await tab2D.boundingBox();
    console.log('Tab bounding box:', tabBox);
  }
  
  if (sidebarVisible) {
    const sidebarBox = await sidebar.boundingBox();
    console.log('Sidebar bounding box:', sidebarBox);
  }
  
  // Try clicking the 2D tab
  console.log('Attempting to click 2D tab...');
  try {
    await tab2D.click({ timeout: 5000 });
    console.log('✅ 2D tab click successful!');
    
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'test-results/after-tab-click.png' });
    
    // Try other tabs
    console.log('Testing 3D tab...');
    await page.click('[data-testid="tab-3d"]', { timeout: 5000 });
    console.log('✅ 3D tab click successful!');
    
    console.log('Testing Cosmograph tab...');
    await page.click('[data-testid="tab-cosmograph"]', { timeout: 5000 });
    console.log('✅ Cosmograph tab click successful!');
    
    console.log('🎉 All tab clicks working!');
    
  } catch (error) {
    console.log('❌ Tab click failed:', error.message);
    await page.screenshot({ path: 'test-results/tab-click-error.png' });
    
    // Check if the issue is element overlap
    const elementAtPoint = await page.evaluate((tabBox) => {
      if (!tabBox) return null;
      const element = document.elementFromPoint(tabBox.x + tabBox.width/2, tabBox.y + tabBox.height/2);
      return element ? element.tagName + '.' + element.className : null;
    }, await tab2D.boundingBox());
    
    console.log('Element at tab center point:', elementAtPoint);
  }
});