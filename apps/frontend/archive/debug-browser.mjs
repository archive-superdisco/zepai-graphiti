import puppeteer from 'puppeteer';

async function debugFrontend() {
  console.log('🚀 Starting browser debug...');
  
  const browser = await puppeteer.launch({ headless: false, devtools: true });
  const page = await browser.newPage();
  
  // Collect console messages
  const consoleMessages = [];
  const errors = [];
  
  page.on('console', msg => {
    const message = `[${msg.type()}] ${msg.text()}`;
    consoleMessages.push(message);
    console.log(`📝 Console: ${message}`);
  });
  
  page.on('pageerror', error => {
    const errorMsg = `Page Error: ${error.message}`;
    errors.push(errorMsg);
    console.error(`❌ ${errorMsg}`);
  });
  
  page.on('requestfailed', request => {
    console.error(`🔴 Failed request: ${request.url()} - ${request.failure().errorText}`);
  });
  
  console.log('🌐 Navigating to http://localhost:5174...');
  
  try {
    await page.goto('http://localhost:5174', { 
      waitUntil: 'networkidle2',
      timeout: 10000 
    });
    
    // Wait a bit for React to render
    await page.waitForTimeout(3000);
    
    // Check if React rendered content
    const reactStatus = await page.evaluate(() => {
      const root = document.getElementById('root');
      return {
        exists: !!root,
        hasContent: root && root.children.length > 0,
        innerHTML: root ? root.innerHTML.substring(0, 200) : 'No root element',
        childCount: root ? root.children.length : 0,
        reactDevTools: !!window.__REACT_DEVTOOLS_GLOBAL_HOOK__
      };
    });
    
    console.log('⚛️ React Status:', reactStatus);
    
    // Check if main scripts loaded
    const scriptStatus = await page.evaluate(() => {
      const scripts = Array.from(document.querySelectorAll('script')).map(script => ({
        src: script.src || 'inline',
        loaded: script.readyState === 'complete' || !script.src
      }));
      return scripts;
    });
    
    console.log('📜 Scripts:', scriptStatus);
    
    // Summary
    console.log('\n📊 DEBUG SUMMARY:');
    console.log(`Console messages: ${consoleMessages.length}`);
    console.log(`Errors: ${errors.length}`);
    console.log(`React mounted: ${reactStatus.hasContent}`);
    console.log(`Root children: ${reactStatus.childCount}`);
    
    if (errors.length > 0) {
      console.log('\n❌ ERRORS FOUND:');
      errors.forEach(error => console.log(`  - ${error}`));
    }
    
  } catch (error) {
    console.error('💥 Navigation failed:', error.message);
  }
  
  // Keep browser open for manual inspection
  console.log('\n🔍 Browser is open for manual inspection. Press Ctrl+C to close.');
  
  // Don't close automatically - let user inspect
  // await browser.close();
}

debugFrontend().catch(console.error);