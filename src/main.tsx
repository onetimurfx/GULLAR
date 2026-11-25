import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/global.css';
import App from './App';
import { ThemeProvider } from './theme/ThemeProvider';
import { applyTheme, loadThemeState } from './theme/themeStore';

// Birinchi chizishdan oldin theme'ni qo'llaymiz — rang "chaqnashi" bo'lmasligi uchun.
applyTheme(loadThemeState());

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
);
