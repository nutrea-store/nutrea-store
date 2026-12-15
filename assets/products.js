/* بيانات المتجر — كل حاجة هنا مؤقتة وبتتغير بسهولة.
   عشان تضيف منتج: انسخ عنصر واحد وعدّل الاسم والسعر والصورة والوصف.
   كل منتج ليه نسخة عربية (name/desc/note) ونسخة إنجليزية (name_en/desc_en/note_en). */
window.SHOP = {
  whatsapp: "201099558025",        // رقم المتجر بكود الدولة بدون + (01099558025)
  products: [
    { id: "p1", img: "assets/img/p1.jpg", price: 250,
      name: "سيروم فيتامين سي", desc: "سيروم مركّز للبشرة الباهتة (وصف مؤقت).", note: "٣٠ مل",
      name_en: "Vitamin C serum", desc_en: "A concentrated serum for dull skin (sample copy).", note_en: "30 ml" },
    { id: "p2", img: "assets/img/p2.jpg", price: 180,
      name: "كريم مرطب بالليمون", desc: "ترطيب خفيف بريحة الليمون (وصف مؤقت).", note: "٥٠ مل",
      name_en: "Lemon moisturiser", desc_en: "Light hydration with a lemon note (sample copy).", note_en: "50 ml" },
    { id: "p3", img: "assets/img/p3.jpg", price: 150,
      name: "غسول لطيف", desc: "غسول يومي مناسب لكل أنواع البشرة (وصف مؤقت).", note: "٢٠٠ مل",
      name_en: "Gentle cleanser", desc_en: "An everyday wash for every skin type (sample copy).", note_en: "200 ml" },
    { id: "p4", img: "assets/img/p4.jpg", price: 140,
      name: "تونر مهدئ", desc: "توازن للبشرة بعد الغسيل (وصف مؤقت).", note: "١٥٠ مل",
      name_en: "Calming toner", desc_en: "Balance after cleansing (sample copy).", note_en: "150 ml" },
    { id: "p5", img: "assets/img/p5.jpg", price: 200,
      name: "ماسك ليلي", desc: "ماسك بيتحط قبل النوم (وصف مؤقت).", note: "٧٥ مل",
      name_en: "Night mask", desc_en: "A mask you put on before bed (sample copy).", note_en: "75 ml" },
    { id: "p6", img: "assets/img/p6.jpg", price: 320,
      name: "واقي شمس SPF 50", desc: "حماية يومية من الشمس (وصف مؤقت).", note: "٥٠ مل",
      name_en: "Sunscreen SPF 50", desc_en: "Daily sun protection (sample copy).", note_en: "50 ml" }
  ]
};
