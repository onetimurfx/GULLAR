import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages: https://onetimurfx.github.io/GULLAR/ — build /GULLAR/ ostida, dev esa ildizda ishlaydi.
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/GULLAR/' : '/',
}));
