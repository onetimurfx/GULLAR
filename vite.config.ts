import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages: https://onetimurfx.github.io/GULLAR/ — build /GULLAR/ ostida, dev esa ildizda ishlaydi.
export default defineConfig(({ command, isPreview }) => ({
  plugins: [react()],
  // preview ham build natijasini ko‘rsatadi, shuning uchun bazasi bir xil bo‘lishi kerak
  base: command === 'build' || isPreview ? '/GULLAR/' : '/',
}));
