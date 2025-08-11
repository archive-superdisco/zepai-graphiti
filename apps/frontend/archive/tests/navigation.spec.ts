import { test, expect } from '@playwright/test';

test.describe('Navigation Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for the page to load completely
    await page.waitForLoadState('networkidle');
  });

  test('should load the homepage and redirect to /graph', async ({ page }) => {
    // Check if we're redirected to /graph
    await expect(page).toHaveURL('/graph');
    
    // Check if the Graph Visualization heading is visible
    await expect(page.locator('h1')).toContainText('Graph Visualization');
  });

  test('sidebar navigation should be clickable', async ({ page }) => {
    // Test Dashboard navigation
    await page.click('[data-testid="nav-dashboard"], button:has-text("Dashboard")');
    await expect(page).toHaveURL('/dashboard');
    await expect(page.locator('h1')).toContainText('Dashboard');

    // Test Analytics navigation
    await page.click('[data-testid="nav-analytics"], button:has-text("Analytics")');
    await expect(page).toHaveURL('/analytics');

    // Test Entities navigation
    await page.click('[data-testid="nav-entities"], button:has-text("Entities")');
    await expect(page).toHaveURL('/entities');

    // Test Episodes navigation
    await page.click('[data-testid="nav-episodes"], button:has-text("Episodes")');
    await expect(page).toHaveURL('/episodes');

    // Test Settings navigation
    await page.click('[data-testid="nav-settings"], button:has-text("Settings")');
    await expect(page).toHaveURL('/settings');

    // Navigate back to Graph
    await page.click('[data-testid="nav-graph"], button:has-text("Graph Visualization")');
    await expect(page).toHaveURL('/graph');
  });

  test('graph tabs should be clickable and functional', async ({ page }) => {
    // Ensure we're on the graph page
    await page.goto('/graph');
    await page.waitForLoadState('networkidle');

    // Test 2D Graph tab (should be active by default)
    await expect(page.locator('[data-value="2d"]')).toHaveAttribute('data-state', 'active');

    // Test 3D Graph tab
    await page.click('[data-value="3d"]');
    await expect(page.locator('[data-value="3d"]')).toHaveAttribute('data-state', 'active');

    // Test Cosmograph tab
    await page.click('[data-value="cosmograph"]');
    await expect(page.locator('[data-value="cosmograph"]')).toHaveAttribute('data-state', 'active');

    // Test Temporal tab
    await page.click('[data-value="temporal"]');
    await expect(page.locator('[data-value="temporal"]')).toHaveAttribute('data-state', 'active');
    await expect(page.locator('text=Temporal View Coming Soon')).toBeVisible();

    // Go back to 2D tab
    await page.click('[data-value="2d"]');
    await expect(page.locator('[data-value="2d"]')).toHaveAttribute('data-state', 'active');
  });

  test('mobile hamburger menu should work', async ({ page, isMobile }) => {
    if (!isMobile) {
      // Resize to mobile viewport
      await page.setViewportSize({ width: 375, height: 667 });
    }

    // Hamburger button should be visible on mobile
    const hamburgerButton = page.locator('button[aria-label="Toggle sidebar"]');
    await expect(hamburgerButton).toBeVisible();

    // Click to open sidebar
    await hamburgerButton.click();
    
    // Sidebar should be open (check for overlay or visible sidebar)
    await expect(page.locator('[data-slot="sidebar"]')).toBeVisible();

    // Click Dashboard in mobile sidebar
    await page.click('button:has-text("Dashboard")');
    await expect(page).toHaveURL('/dashboard');

    // Sidebar should close automatically on mobile after navigation
    await expect(page.locator('.fixed.inset-0.bg-black')).not.toBeVisible();
  });

  test('should not have JavaScript errors in console', async ({ page }) => {
    const errors: string[] = [];
    
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    page.on('pageerror', error => {
      errors.push(error.message);
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    // Navigate through different pages to check for errors
    await page.click('button:has-text("Dashboard")');
    await page.waitForLoadState('networkidle');
    
    await page.click('button:has-text("Graph Visualization")');
    await page.waitForLoadState('networkidle');

    // Check for critical errors (ignore minor warnings)
    const criticalErrors = errors.filter(error => 
      !error.includes('Warning:') && 
      !error.includes('chunk') &&
      !error.includes('failed to fetch')
    );

    if (criticalErrors.length > 0) {
      console.log('Console errors found:', criticalErrors);
    }

    expect(criticalErrors.length).toBe(0);
  });
});