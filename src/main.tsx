import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { initializeFirebaseServices } from './lib/firebase.ts';
import { registerOfflineServiceWorker } from './lib/offlineCache.ts';
import './styles/tokens.css';
import './index.css';

initializeFirebaseServices();
registerOfflineServiceWorker();

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root mount element #root not found.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
