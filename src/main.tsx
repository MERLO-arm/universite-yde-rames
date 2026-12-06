import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

const GOOGLE_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Playfair+Display:ital,wght@0,600;0,700;1,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap';

function loadGoogleFonts() {
  if (typeof document === 'undefined' || document.getElementById('uly-google-fonts')) return;
  const link = document.createElement('link');
  link.id = 'uly-google-fonts';
  link.rel = 'stylesheet';
  link.href = GOOGLE_FONTS_HREF;
  document.head.appendChild(link);
}

if (typeof window !== 'undefined') {
  if (document.readyState === 'complete') {
    loadGoogleFonts();
  } else {
    window.addEventListener('load', loadGoogleFonts, { once: true });
  }
}

createRoot(document.getElementById('root')!).render(<App />);
