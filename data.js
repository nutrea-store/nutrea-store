/* ==========================================================================
   Nutréa — ملف البيانات الوحيد
   كل حاجة بتتعدل من هنا: الأسعار، الأسماء، الأوصاف، الصور، الباندلات،
   رقم الواتساب، حد الشحن المجاني، وبيانات التواصل.
   بعد أي تعديل: احفظ الملف وارفع الموقع تاني. مفيش أي حاجة تانية تتغير.
   ========================================================================== */

window.NUTREA = {

  /* ---------- بيانات المتجر والتواصل ---------- */
  contact: {
    whatsapp: "201099558025",        // رقم المتجر بكود الدولة، بدون + وبدون مسافات
    phone: "01099558025",            // نفس الرقم للعرض
    instapay: "01099558025",         // رقم إنستاباي
    vodafoneCash: "01099558025",     // محفظة فودافون كاش
    email: "",                       // لو اتضاف إيميل بيتكتب هنا
    hours: { ar: "كل يوم من ١٠ ص لـ ١٠ م", en: "Daily, 10am – 10pm" },
    social: {
      instagram: "https://www.instagram.com/nutrea_skin",
      tiktok: "https://www.tiktok.com/@nutrea_skin",
      facebook: "https://www.facebook.com/share/14t4gjhZiJD/"
    }
  },

  /* ---------- العروض ---------- */
  offers: {
    freeShippingOver: 800,   // شحن مجاني للأوردر فوق المبلغ ده (بالجنيه). null = مقفول
    shippingFee: null        // لو حبيت تحط سعر شحن ثابت للأوردرات الأقل. null = يتحدد مع المندوب
  },

  /* ---------- الأقسام ---------- */
  categories: [
    { id: "body",    ar: "العناية بالجسم",         en: "Body care",     img: "img/cat-body.jpg" },
    { id: "face",    ar: "العناية بالوجه والشفايف", en: "Face & lips",   img: "img/cat-face.jpg" },
    { id: "bundles", ar: "الباندلات",              en: "Bundles",       img: "img/bundle-golden.jpg" }
  ],

  /* ---------- المنتجات ----------
     price: السعر النهائي بالجنيه (سعر واحد ثابت، مفيش خصم ولا سعر مشطوب)
     rank:  ترتيب "الأكثر مبيعًا" (غيّره بالترتيب اللي تحبه)
     added: تاريخ الإضافة — بيستخدم في ترتيب "الأحدث"
     inStock: false = بيظهر "غير متوفر" والزرار بيتقفل
  */
  products: [
    {
      id: "butter", cat: "body", img: "img/butter.jpg", price: 320,
      size: { ar: "200 مل", en: "200 ml" },
      name: { ar: "بودي باتر مخفوق", en: "Whipped Body Butter" },
      short: { ar: "ترطيب غني وقوام مخفوق خفيف على الجسم.",
               en: "Rich hydration in a light, whipped texture." },
      desc: { ar: "قوام مخفوق هش بيتفرد بسهولة ويمتص بسرعة، بيرطب الجسم بعمق من غير إحساس تقيل أو أثر دهني على الهدوم. مناسب للبشرة الجافة وأطراف الجسم.",
              en: "An airy whipped texture that spreads easily and absorbs fast, deeply moisturising the body without a heavy feel or a greasy film on clothes. Suited to dry skin and rough areas." },
      how: { ar: "على بشرة نظيفة وجافة أو بعد الشاور، دلك كمية مناسبة بحركات دائرية لحد ما تمتص.",
             en: "On clean, dry skin or straight after the shower, massage a suitable amount in circular motions until absorbed." },
      rank: 1, added: "2026-12-01", inStock: true
    },
    {
      id: "scrub", cat: "body", img: "img/scrub.jpg", price: 250,
      size: { ar: "250 جم", en: "250 g" },
      name: { ar: "سكراب بودي بالسكر", en: "Sugar Body Scrub" },
      short: { ar: "تقشير لطيف بينعّم البشرة قبل الترطيب.",
               en: "Gentle exfoliation that smooths skin before moisturising." },
      desc: { ar: "حبيبات سكر ناعمة بتشيل الجلد الميت بلطف وتنعّم ملمس الجسم، وبتجهّز البشرة تمتص اللوشن أو البودي باتر بعدها بشكل أفضل.",
              en: "Fine sugar grains lift dead skin gently and smooth the body's texture, preparing skin to absorb lotion or body butter better afterwards." },
      how: { ar: "مرتين في الأسبوع أثناء الشاور على بشرة مبللة، حركات دائرية لطيفة، اشطف بماء فاتر وتبعه بمرطب.",
             en: "Twice a week in the shower on wet skin, in gentle circular motions. Rinse with lukewarm water and follow with a moisturiser." },
      rank: 2, added: "2026-12-01", inStock: true
    },
    {
      id: "lotion", cat: "body", img: "img/lotion.jpg", price: 260,
      size: { ar: "250 مل", en: "250 ml" },
      name: { ar: "بودي لوشن", en: "Body Lotion" },
      short: { ar: "ترطيب يومي خفيف وسريع الامتصاص.",
               en: "Light, fast-absorbing daily hydration." },
      desc: { ar: "قوام خفيف بينساب على الجسم ويمتص في ثواني، في عبوة ضغاط عملية للاستخدام اليومي بعد الشاور أو قبل الخروج.",
              en: "A light texture that glides on and absorbs in seconds, in a practical pump bottle for daily use after the shower or before heading out." },
      how: { ar: "اضغط كمية مناسبة ووزّعها على الجسم يوميًا، خاصة بعد الاستحمام.",
             en: "Press out a suitable amount and spread over the body daily, especially after showering." },
      rank: 3, added: "2026-12-01", inStock: true
    },
    {
      id: "mist", cat: "body", img: "img/mist.jpg", price: 210,
      size: { ar: "200 مل", en: "200 ml" },
      name: { ar: "بودي ميست", en: "Body Mist" },
      short: { ar: "لمسة انتعاش وريحة خفيفة للجسم.",
               en: "A light, refreshing scent for the body." },
      desc: { ar: "رشّة منعشة بريحة خفيفة بترافقك طول اليوم، وبتتناغم مع اللوشن والبودي باتر عشان الرايحة تفضل معاك.",
              en: "A refreshing spray with a light scent that stays with you through the day, made to layer with the lotion and body butter." },
      how: { ar: "يُرش على الجسم بعد الترطيب، على نقاط النبض أو على الهدوم.",
             en: "Spray on the body after moisturising, on pulse points or on clothes." },
      rank: 4, added: "2026-12-01", inStock: true
    },
    {
      id: "serum", cat: "face", img: "img/serum.jpg", price: 350,
      size: { ar: "30 مل", en: "30 ml" },
      name: { ar: "سيروم هيالورونيك + B5", en: "Hyaluronic + B5 Serum" },
      short: { ar: "ترطيب مركّز للبشرة بملمس مائي خفيف.",
               en: "Concentrated hydration with a light watery finish." },
      desc: { ar: "قوام مائي خفيف سريع الامتصاص، بيدعم ترطيب البشرة ويهدّي مظهرها، وبيتحرك تحت المرطب أو واقي الشمس من غير لزوجة أو تكتل.",
              en: "A light, fast-absorbing watery texture that supports the skin's hydration and calms its look, layering under moisturiser or sunscreen without stickiness or pilling." },
      how: { ar: "٢–٣ قطرات صباحًا ومساءً على بشرة نظيفة ورطبة شوية، وبعدها المرطب مباشرة.",
             en: "2–3 drops morning and evening on clean, slightly damp skin, then moisturiser straight after." },
      rank: 5, added: "2026-12-01", inStock: true
    },
    {
      id: "balm", cat: "face", img: "img/balm.jpg", price: 150,
      size: { ar: "10 جم", en: "10 g" },
      name: { ar: "ليب بالم", en: "Lip Balm" },
      short: { ar: "ترطيب وحماية للشفايف طول اليوم.",
               en: "Moisture and protection for the lips all day." },
      desc: { ar: "بيرطب الشفايف وينعّمها ويحميها من الجفاف، في أنبوبة عملية سهلة الحمل في الشنطة أو الجيب.",
              en: "Moisturises, softens and protects the lips from dryness, in a practical tube that slips into a bag or pocket." },
      how: { ar: "على الشفايف حسب الحاجة طول اليوم، وطبقة أغنى قبل النوم.",
             en: "Apply as needed through the day, and a richer layer before bed." },
      rank: 6, added: "2026-12-01", inStock: true
    }
  ],

  /* ---------- الباندلات ----------
     includes: أكواد المنتجات اللي جوه الباندل (بتظهر في صفحة المنتج والكارِت)
  */
  bundles: [
    {
      id: "bundle-spa", cat: "bundles", img: "img/bundle-spa.jpg", price: 700,
      size: { ar: "3 قطع", en: "3 pieces" },
      name: { ar: "إحساس السبا اليومي", en: "Daily Spa Ritual" },
      short: { ar: "بتر + سكراب + لوشن — روتين جسم كامل.",
               en: "Butter + scrub + lotion — a complete body ritual." },
      desc: { ar: "التلاتة اللي بيكملوا بعض: سكراب بيهيّئ البشرة، لوشن خفيف للترطيب اليومي، وبودي باتر للترطيب الغني. الباندل ده هو الروتين الكامل للجسم.",
              en: "Three that work together: the scrub preps the skin, the light lotion hydrates daily, and the body butter brings the rich finish. This bundle is the full body routine." },
      includes: ["butter", "scrub", "lotion"],
      rank: 1, added: "2026-12-10", inStock: true
    },
    {
      id: "bundle-golden", cat: "bundles", img: "img/bundle-golden.jpg", price: 690,
      size: { ar: "3 قطع", en: "3 pieces" },
      name: { ar: "الطقس الذهبي", en: "The Golden Ritual" },
      short: { ar: "بتر + سيروم + ليب بالم — العناية الغنية.",
               en: "Butter + serum + balm — the rich care set." },
      desc: { ar: "باندل للعناية المركزة: بودي باتر للجسم، سيروم هيالورونيك للوجه، وليب بالم للشفايف. مناسب كهدية أو لبداية روتين مركّز.",
              en: "A set for focused care: body butter for the body, hyaluronic serum for the face and a lip balm for the lips. Good as a gift or to start a richer routine." },
      includes: ["butter", "serum", "balm"],
      rank: 2, added: "2026-12-10", inStock: true
    },
    {
      id: "bundle-glow", cat: "bundles", img: "img/bundle-glow.jpg", price: 690,
      size: { ar: "3 قطع", en: "3 pieces" },
      name: { ar: "إشراقة وترطيب", en: "Daily Glow & Hydration" },
      short: { ar: "لوشن + ميست + سيروم — ترطيب وإشراقة.",
               en: "Lotion + mist + serum — hydration and glow." },
      desc: { ar: "روتين الترطيب الكامل: سيروم للوجه، لوشن للجسم، وميست بينعشك في أي وقت. للبشرة اللي محتاجة ترطيب وإحساس منعش طول اليوم.",
              en: "The full hydration routine: serum for the face, lotion for the body, and a mist that refreshes any time of day." },
      includes: ["lotion", "mist", "serum"],
      rank: 3, added: "2026-12-10", inStock: true
    }
  ]
};
