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

## Demo cheklovlari va backend talablari

Bu loyiha demo: barcha ma’lumotlar **brauzerning localStorage**'ida saqlanadi. Quyidagilar
haqiqiy ishlatish uchun backend talab qiladi:

- **Ma’lumotlarni umumlashtirish:** buyurtmalar, mahsulotlar va sozlamalar faqat bitta brauzerda ko‘rinadi.
  Mijoz telefonidagi buyurtma admin panelda chiqmaydi. Ma’lumotlar bazasi va API kerak.
- **Haqiqiy autentifikatsiya:** admin paneli URL (`#/admin`) orqali ochiladi va hech qanday parol so‘ramaydi.
- **Bildirishnomalar:** «Yangi buyurtma bildirishnomalari» sozlamasi faqat saqlanadi, xabar yuborilmaydi
  (Telegram bot yoki push xizmati kerak).
- **Buyurtmani tasdiqlash:** mijoz buyurtmasi operatorga yetmaydi; «qabul qilindi» oynasi faqat lokal holat.
- **To‘lov:** to‘lov va chek yo‘q; buyurtma summasi faqat ko‘rsatiladi.
- **Yetkazib berish:** manzil tekshiruvi oddiy (uzunlik). Haqiqiy manzil va masofa hisobi yo‘q.
- **Ish vaqti va bandlik:** olib ketish vaqti cheklanmagan, bir vaqtda bandlik tekshirilmaydi.
- **Rasmlar:** yuklangan rasmlar brauzerda data URL sifatida saqlanadi (localStorage hajmi bilan cheklangan).
- **Xotira to‘lishi:** localStorage to‘lsa, ilova ogohlantiradi, lekin ma’lumot server nusxasiga tushmaydi.

Yaxshi tomoni: barcha narx va buyurtma yozuvlari yaratilgan paytdagi qiymatlarni saqlaydi,
shuning uchun keyingi o‘zgarishlar tarixni buzmaydi.
