# GULLAR
Flower Shop Telegram Mini App — Demo Project

## Ishga tushirish

```bash
npm install
npm run dev            # Mini App: http://localhost:5173/   Admin Panel: http://localhost:5173/#/admin
npm run build          # tsc + vite build
npm run check:themes   # barcha temalar uchun kontrast (WCAG AA) tekshiruvi
```

## Global Theme Color Controller

Admin Panel → Sozlamalar → Dizayn ranglari. Tayyor ranglar (Blue, Pink, Purple, Green, Orange, Dark, White)
va Custom color. Tanlangan rang `localStorage` (`gullar.theme.v1`) da saqlanadi; Mini App va Admin Panel bir xil
CSS variables'dan foydalanadi. Ranglar faqat `src/theme/` da hisoblanadi, `global.css` va komponentlarda rang yozilmaydi.
