/* بيانات المتجر — كل حاجة هنا مؤقتة وبتتغير بسهولة.
   عشان تضيف منتج: انسخ عنصر واحد وعدّل الاسم والسعر والوصف.
   art: شكل المنتج (dropper / jar / pump / tube / bottle / sun)
   colors: [لون العلبة, لون الخلفية] */
window.SHOP = {
  whatsapp: "201000000000",        // ← بدّل الرقم ده برقم المتجر (كود الدولة بدون +)
  currency: "ج.م",
  products: [
    { id: "p1", name: "سيروم فيتامين سي", art: "dropper", colors: ["#e08a3c", "#fde8cd"], price: 250, note: "٣٠ مل", desc: "سيروم مركّز للبشرة الباهتة (وصف مؤقت)." },
    { id: "p2", name: "كريم مرطب بالليمون", art: "jar", colors: ["#e9c53f", "#fdf3c9"], price: 180, note: "٥٠ مل", desc: "ترطيب خفيف بريحة الليمون (وصف مؤقت)." },
    { id: "p3", name: "غسول لطيف", art: "pump", colors: ["#3f7d5e", "#dcece0"], price: 150, note: "٢٠٠ مل", desc: "غسول يومي مناسب لكل أنواع البشرة (وصف مؤقت)." },
    { id: "p4", name: "تونر مهدئ", art: "bottle", colors: ["#5f9ea0", "#dceceb"], price: 140, note: "١٥٠ مل", desc: "توازن للبشرة بعد الغسيل (وصف مؤقت)." },
    { id: "p5", name: "ماسك ليلي", art: "tube", colors: ["#6b5b95", "#e4dff0"], price: 200, note: "٧٥ مل", desc: "ماسك بيتحط قبل النوم (وصف مؤقت)." },
    { id: "p6", name: "واقي شمس SPF 50", art: "sun", colors: ["#e2a12b", "#fdeec9"], price: 320, note: "٥٠ مل", desc: "حماية يومية من الشمس (وصف مؤقت)." }
  ]
};
