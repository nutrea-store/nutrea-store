/* بيانات المتجر — الأسماء والوصف والمقاسات من كتالوج Nutréa، والأسعار لسه موصلتش.
   المقاسات: sizes = اختيارات (أكتر من مقاس)، أو مقاس واحد ثابت بيتكتب تحت الاسم.
   cat: body = العناية بالجسم، face = العناية بالوجه والشفايف.
   detail = الوصف التفصيلي اللي بيفتح جوه صفحة المنتج. */
window.SHOP = {
  whatsapp: "201099558025",        // رقم المتجر بكود الدولة بدون + (01099558025)
  products: [
    { id: "p1", cat: "body", img: "assets/img/p2.jpg", price: null, note: null,
      name: "بودي باتر مخفوقة", name_en: "Whipped body butter",
      desc: "ترطيب عميق بقوام مخفوق خفيف يمتص بسرعة بدون أي ملمس دهني أو تلزيق.",
      desc_en: "Deep hydration in a light whipped texture that absorbs fast, with no greasy or sticky feel.",
      detail: {
        fn: "تغذية وترطيب مكثف للجسم بلمسة حريرية مريحة وريحة ثابتة تدوم.",
        why: "قوامها المخفوق الهش بيخليها سهلة الفرد والامتصاص مقارنة بالزبدات التقليدية التقيلة، فترطب بعمق من غير ما تسيب أثر مزعج على الجلد أو الملابس.",
        how: "تُوضع كمية مناسبة على بشرة نظيفة وجافة أو بعد الشاور مباشرة مع التدليك اللطيف حتى تمام الامتصاص."
      },
      detail_en: {
        fn: "Nourishing, intensive hydration for the body with a comfortable silky finish and a scent that lasts.",
        why: "The airy whipped texture makes it easier to spread and absorb than traditional heavy butters, so it hydrates deeply without leaving an annoying film on skin or clothes.",
        how: "Apply a suitable amount to clean, dry skin, or straight after the shower, massaging gently until fully absorbed."
      },
      sizes: [{ id: "200", labelKey: "size200g" }] },
    { id: "p2", cat: "body", img: "assets/img/p4.jpg", price: null, note: null,
      name: "بودي ميست", name_en: "Body mist",
      desc: "انتعاش وريحة لطيفة وثابتة بتكمّل روتين الترطيب طول اليوم.",
      desc_en: "Freshness and a light scent that lasts, completing the hydration routine all day.",
      detail: {
        fn: "تعطير منعش للجسم بتركيبة لطيفة ومريحة للاستخدام اليومي.",
        why: "مصمم ليتناغم مع البودي لوشن والبودي باتر لمضاعفة ثبات الرائحة.",
        how: "يُرش على الجسم بعد الترطيب باللوشن أو البودي باتر على نقاط النبض والملابس لثبات أطول."
      },
      detail_en: {
        fn: "A refreshing body scent in a gentle formula that is comfortable for daily use.",
        why: "Made to work with the body lotion and body butter to make the scent last longer.",
        how: "Spray on the body after moisturising with lotion or body butter, on pulse points and clothes for longer wear."
      },
      sizes: [{ id: "200", labelKey: "size200ml" }] },
    { id: "p3", cat: "body", img: "assets/img/p3.jpg", price: null, note: null,
      name: "بودي لوشن", name_en: "Body lotion",
      desc: "ترطيب يومي خفيف وسريع الامتصاص يمنح البشرة نعومة ومظهر صحي.",
      desc_en: "Light, fast-absorbing daily hydration that leaves skin soft and healthy-looking.",
      detail: {
        fn: "ترطيب يومي عملي يحافظ على مرونة ونعومة البشرة طوال اليوم.",
        why: "قوام خفيف ينساب بسهولة ويمتص في ثواني في عبوة ضغاط عملية للاستخدام اليومي السريع بعد الشاور أو قبل الخروج.",
        how: "تُضغط كمية مناسبة وتُوزع على الجسم يومياً حسب الحاجة، خاصة بعد الاستحمام."
      },
      detail_en: {
        fn: "Practical daily hydration that keeps skin supple and soft all day.",
        why: "A light texture that glides on and absorbs in seconds, in a practical pump bottle for quick daily use after the shower or before heading out.",
        how: "Press out a suitable amount and spread it over the body daily as needed, especially after showering."
      },
      sizes: [{ id: "250", labelKey: "size250" }] },
    { id: "p4", cat: "body", img: "assets/img/p5.jpg", price: null, note: null,
      name: "بودي سكراب", name_en: "Body scrub",
      desc: "تقشير لطيف يزيل الجلد الميت ويسيب البشرة ناعمة ومهيأة للترطيب.",
      desc_en: "Gentle exfoliation that lifts dead skin and leaves it soft and ready for moisture.",
      detail: {
        fn: "تجديد ملمس البشرة وتنعيم الخشونة بلطف بدون تجريح أو جفاف.",
        why: "تركيبة متوازنة بتقشر بلطف وتساعد على تحسين ملمس الجسم وتهيئة البشرة لامتصاص اللوشن أو البودي باتر بشكل أفضل.",
        how: "يُستخدم مرتين أسبوعياً أثناء الشاور على بشرة مبللة بحركات دائرية لطيفة، ثم يُشطف بالماء الفاتر ويُتبع بمرطب."
      },
      detail_en: {
        fn: "Renews the skin's texture and smooths roughness gently, without scratching or drying it out.",
        why: "A balanced formula that exfoliates gently, helps improve the feel of the body and prepares skin to absorb lotion or body butter better.",
        how: "Use twice a week in the shower on wet skin with gentle circular motions, then rinse with lukewarm water and follow with a moisturiser."
      },
      sizes: [{ id: "250", labelKey: "size250g" }] },
    { id: "p5", cat: "face", img: "assets/img/p1.jpg", price: null, note: null,
      name: "سيروم هيالورونيك أسيد + B5", name_en: "Hyaluronic acid serum + B5",
      desc: "ترطيب مركز يمنح البشرة امتلاء ونضارة صحية بدون أي تكتل.",
      desc_en: "Concentrated hydration that gives skin fullness and a healthy glow, with no pilling.",
      detail: {
        fn: "دعم ترطيب طبقات البشرة وتهدئتها والحفاظ على مظهرها المرن والممتلئ.",
        why: "قوام مائي خفيف سريع الامتصاص ينساب بسلاسة تحت المرطب أو واقي الشمس بدون ما يترك طبقة لزجة أو تكتل.",
        how: "توضع 2–3 قطرات صباحاً ومساءً على بشرة نظيفة ورطبة قليلاً، ثم يُوضع المرطب بعدها مباشرة للحفاظ على الترطيب."
      },
      detail_en: {
        fn: "Supports hydration in the skin's layers, soothes it, and keeps it looking supple and full.",
        why: "A light watery texture that absorbs fast and layers smoothly under moisturiser or sunscreen without leaving a sticky film or pilling.",
        how: "Apply 2-3 drops morning and evening to clean, slightly damp skin, then apply moisturiser straight after to lock the hydration in."
      },
      sizes: [{ id: "30", labelKey: "size30ml" }] },
    { id: "p6", cat: "face", img: "assets/img/p6.jpg", price: null, note: null,
      name: "ليب بالم", name_en: "Lip balm",
      desc: "ترطيب وحماية يومية للشفايف الجافة بلمسة ناعمة غير لزجة.",
      desc_en: "Daily moisture and protection for dry lips with a soft, non-sticky finish.",
      detail: {
        fn: "تنعيم وترطيب الشفايف وحمايتها من الجفاف والتشقق طوال اليوم.",
        why: "يغذي الشفايف بعمق ويديها مظهر صحي وناعم في عبوة عملية سهلة الاستخدام، ومتوفر بنسخة معطرة لمحبي الروائح اللطيفة ونسخة بدون رائحة للاستخدام البسيط.",
        how: "يُوضع على الشفايف حسب الحاجة طوال اليوم، وطبقة أغنى قبل النوم لترطيب ليلي إضافي."
      },
      detail_en: {
        fn: "Softens and moisturises the lips and protects them from dryness and cracking all day.",
        why: "Nourishes lips deeply and gives them a healthy, soft look in a practical tube that is easy to use, available scented for scent lovers and unscented for simple use.",
        how: "Apply to the lips as needed through the day, and a richer layer before bed for extra overnight moisture."
      },
      sizeLabelKey: "size10g",
      sizes: [{ id: "scented", labelKey: "scented" }, { id: "unscented", labelKey: "unscented" }] }
  ]
};
