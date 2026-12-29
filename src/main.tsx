import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { registerSW } from 'virtual:pwa-register';
import App from './App';
import { API_ORIGIN } from './config';
import { WakeBanner, initWake } from './lib/wake';
import { initInstall } from './lib/install';
import { initSession } from './lib/session';
import './styles.css';

initWake(API_ORIGIN);
initInstall();
registerSW({ immediate: true });
initSession();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <WakeBanner />
      <App />
    </BrowserRouter>
  </StrictMode>
);
