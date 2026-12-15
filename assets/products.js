/* بيانات المتجر — الأسماء حقيقية، والمقاسات والأسعار لسه موصلتش.
   عشان تضيف سعر: حط رقم في price (مثال 250) وحط المقاس في note.
   لو price فاضل (null) الكارت بيقول "السعر قريباً" بدل ما يخترع رقم. */
window.SHOP = {
  whatsapp: "201099558025",        // رقم المتجر بكود الدولة بدون + (01099558025)
  products: [
    { id: "p1", img: "assets/img/p2.jpg", price: null, note: null,
      name: "بودي باتر", desc: "زبدة غنية للجسم، للبشرة الجافة والأماكن الخشنة.",
      name_en: "Body butter", desc_en: "A rich body butter for dry skin and rough patches." },
    { id: "p2", img: "assets/img/p4.jpg", price: null, note: null,
      name: "بودي ميست", desc: "رشة خفيفة على الجسم، بريحة بتفضل معاك.",
      name_en: "Body mist", desc_en: "A light body mist with a scent that stays close.",
      sizes: [{ id: "100", labelKey: "size100" }, { id: "250", labelKey: "size250" }] },
    { id: "p3", img: "assets/img/p3.jpg", price: null, note: null,
      name: "لوشن", desc: "لوشن يومي سريع الامتصاص بعد الشاور.",
      name_en: "Lotion", desc_en: "A fast-absorbing everyday lotion after the shower." },
    { id: "p4", img: "assets/img/p5.jpg", price: null, note: null,
      name: "سكراب", desc: "سكراب لطيف بيشيل الجلد الميت من غير ما يجرح.",
      name_en: "Scrub", desc_en: "A gentle scrub that lifts dead skin without scratching." },
    { id: "p5", img: "assets/img/p1.jpg", price: null, note: null,
      name: "سيروم هيالورونيك", desc: "سيروم هيالورونيك للترطيب وامتلاء البشرة.",
      name_en: "Hyaluronic acid serum", desc_en: "A hyaluronic serum for hydration and plumper skin." },
    { id: "p6", img: "assets/img/p6.jpg", price: null, note: null,
      name: "ليب بالم", desc: "بلسم للشفايف الجافة، ينفع طول اليوم.",
      name_en: "Lip balm", desc_en: "A balm for dry lips, for wearing all day." }
  ]
};
