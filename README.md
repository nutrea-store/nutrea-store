# Nutréa — متجر نوتريا

موقع متجر بسيط (HTML + CSS + JavaScript، بدون أي أدوات بناء) بالعربي ومن اليمين للشمال، جاهز للنشر على Vercel مجاناً.

> **كل المنتجات والأسعار والصور مؤقتة** ومكتوب عليها "منتج تجريبي". بتتغير من ملف واحد.

## تغيير المنتجات والأسعار

كل حاجة في `assets/products.js`:

```js
window.SHOP = {
  whatsapp: "201000000000",   // رقم المتجر: كود الدولة بدون +
  currency: "ج.م",
  products: [
    { id: "p1", name: "اسم المنتج", emoji: "🍋", price: 250, note: "٣٠ مل", desc: "وصف قصير" }
  ]
};
```

- `whatsapp`: الرقم اللي هيوصله الطلبات على واتساب.
- `products`: زوّد أو امسح عناصر براحتك، وخلي كل `id` مختلف.
- الصور: دلوقتي فيه إيموجي مكان صورة المنتج. لما الصور تيجي، حطها في `assets/img/` وبدّل `<span class="badge">` + الإيموجي في `assets/app.js` بـ `<img>`.

## التشغيل محلياً

```bash
python3 -m http.server 8000
# افتح http://localhost:8000
```

## النشر

الموقع ستاتيك، فمش محتاج build command ولا output directory:

- Framework Preset: **Other**
- Build Command: (فاضي)
- Output Directory: (فاضي أو `.`)

## الملفات

- `index.html` — الصفحة الوحدة (هيرو، منتجات، عننا، تواصل، سلة)
- `assets/styles.css` — التصميم
- `assets/products.js` — بيانات المنتجات والأسعار
- `assets/app.js` — السلة والطلب على واتساب
