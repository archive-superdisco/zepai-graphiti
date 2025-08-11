// Run this in browser console
fetch('http://localhost:5174/src/main.tsx')
  .then(r => r.text())
  .then(code => {
    console.log('Main.tsx loaded:', code.includes('createRoot'));
    console.log('App imported:', code.includes('App'));
  });

fetch('http://localhost:5174/src/App.tsx')
  .then(r => r.text())
  .then(code => {
    console.log('App.tsx loaded:', code.includes('function App'));
    console.log('Router imported:', code.includes('Router'));
  });

// Check if React devtools sees the app
console.log('React DevTools installed?', window.__REACT_DEVTOOLS_GLOBAL_HOOK__ ? 'Yes' : 'No');
