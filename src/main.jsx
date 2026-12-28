import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './site.css';
import App from './App.jsx';
import { readSignature } from './signature';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);

console.info(readSignature());

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
  });
}
