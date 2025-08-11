const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  
  // Capture console messages
  page.on('console', msg => {
    console.log(`[Console ${msg.type()}] ${msg.text()}`);
  });
  
  // Capture errors
  page.on('pageerror', error => {
    console.error('Page error:', error.message);
  });
  
  console.log('Loading http://localhost:5174...');
  await page.goto('http://localhost:5174');
  
  // Wait for potential React rendering
  await page.waitForTimeout(2000);
  
  // Check if root has content
  const rootContent = await page.evaluate(() => {
    const root = document.getElementById('root');
    return {
      hasContent: root && root.children.length > 0,
      innerHTML: root ? root.innerHTML.substring(0, 200) : 'No root element',
      childCount: root ? root.children.length : 0
    };
  });
  
  console.log('Root element:', rootContent);
  
  // Check for React
  const hasReact = await page.evaluate(() => {
    return {
      reactDevTools: !!window.__REACT_DEVTOOLS_GLOBAL_HOOK__,
      reactInDOM: document.querySelector('[data-reactroot]') !== null
    };
  });
  
  console.log('React status:', hasReact);
  
  await browser.close();
})();