/* ============================================================
   Nutréa — store script
   Cart math is real: subtotal, 10% first-order discount, free shipping over 800.
   A product with price: null hides its price and its add-to-cart; the rest of the
   store keeps working. Nothing here invents a price.

   ?demo=1      fills test prices so the cart can be shown working (flagged on screen)
   ?demo=cart   same, and opens the cart with two items
   ============================================================ */

(function () {
    'use strict';

    var D = window.NUTREA;
    var PAGE = document.body.dataset.page || 'home';
    var WA = 'https://wa.me/' + D.whatsapp;
    var CART_KEY = 'nutrea-cart-v2';
    var params = new URLSearchParams(location.search);
    var DEMO = params.get('demo');
    var SHOT = params.get('shot');
    var FREE = D.offers.freeShippingOver;
    var PCT = D.offers.firstOrderPercent;

    /* ---------- helpers ---------- */
    function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
    function money(n) { return ar(n) + ' ج.م'; }
    function byId(id) { return D.products.filter(function (p) { return p.id === id; })[0]; }
    function el(html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
    function waLink(text) { return WA + '?text=' + encodeURIComponent(text); }
    function hasPrice(p) { return typeof p.price === 'number' && p.price > 0; }

    if (DEMO) {
        /* test values for the local prototype only — never part of the store */
        var test = { p1: 380, p2: 260, p3: 240, p4: 300, p5: 320, p6: 150 };
        D.products.forEach(function (p) { if (!hasPrice(p)) p.price = test[p.id] || null; });
    }

    /* ---------- chrome ---------- */
    var ICON = {
        menu: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
        search: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>',
        bag: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/></svg>',
        close: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
        home: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.5L12 4l8 6.5V20H4z"/></svg>',
        box: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.5l8-4 8 4v7l-8 4-8-4z"/><path d="M4 8.5l8 4 8-4M12 12.5V19"/></svg>',
        wa: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3.5 20l1.2-4.3A8.5 8.5 0 1 1 20.5 11.5z"/></svg>',
        back: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>'
    };

    var CHROME_TOP =
        '<div class="bar">شحن مجاني فوق <b>' + money(FREE) + '</b> · توصيل لكل المحافظات</div>' +
        '<header class="hdr">' +
            '<div class="ico">' +
                '<button class="icon-btn" id="menuBtn" aria-label="القايمة">' + ICON.menu + '</button>' +
                '<button class="icon-btn" id="searchBtn" aria-label="بحث">' + ICON.search + '</button>' +
            '</div>' +
            '<a href="index.html" class="plain"><img class="logo" src="assets/img/logo-nutrea.png" alt="Nutréa"></a>' +
            '<div class="ico">' +
                '<button class="icon-btn bag" id="cartBtn" aria-label="السلة">' + ICON.bag +
                    '<span class="n" id="bagCount" hidden>٠</span></button>' +
            '</div>' +
        '</header>';

    var CHROME_BOTTOM =
        '<nav class="tabbar">' +
            '<a href="index.html" class="on">' + ICON.home + '<span>المتجر</span></a>' +
            '<a href="index.html#bundle">' + ICON.box + '<span>الباكدج</span></a>' +
            '<a id="tabWa" href="#">' + ICON.wa + '<span>واتساب</span></a>' +
            '<button id="tabCart">' + ICON.bag + '<span id="tabCartLabel">السلة</span></button>' +
        '</nav>' +
        '<div class="scrim" id="scrim"></div>' +
        '<aside class="drawer" id="menu" aria-hidden="true">' +
            '<div class="drawer-top"><h2 style="font-size:20px;line-height:34px">القايمة</h2>' +
            '<button class="icon-btn" data-close aria-label="إغلاق">' + ICON.close + '</button></div>' +
            '<div class="drawer-body"><ul style="list-style:none">' +
                ['#shop|التشكيلة', '#bundle|الباكدج', '#routine|الروتين', '#why|ليه Nutréa', '#faq|الأسئلة',
                 'returns.html|الاستبدال والإرجاع', 'shipping.html|الشحن والتوصيل'].map(function (row) {
                    var parts = row.split('|');
                    return '<li style="border-bottom:1px solid var(--line)"><a class="serif" style="display:block;padding:16px 0;font-size:20px;text-decoration:none" href="' + parts[0] + '">' + parts[1] + '</a></li>';
                }).join('') +
            '</ul></div>' +
        '</aside>' +
        '<aside class="drawer" id="cart" aria-hidden="true">' +
            '<div class="drawer-top"><h2 style="font-size:20px;line-height:34px">السلة</h2>' +
            (DEMO ? '<span class="demo-flag">أسعار تجريبية للعرض</span>' : '') +
            '<button class="icon-btn" data-close aria-label="إغلاق">' + ICON.close + '</button></div>' +
            '<div class="drawer-body" id="cartBody"></div>' +
            '<div class="drawer-foot" id="cartFoot"></div>' +
        '</aside>';

    function buildChrome() {
        var top = document.getElementById('chrome-top');
        var bottom = document.getElementById('chrome-bottom');
        if (top) top.outerHTML = CHROME_TOP;
        if (bottom) bottom.outerHTML = CHROME_BOTTOM;
    }

    /* ---------- cart ---------- */
    var cart = {};
    try { cart = JSON.parse(localStorage.getItem(CART_KEY) || '{}'); } catch (e) { cart = {}; }

    function saveCart() {
        try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* private mode */ }
    }

    function cartCount() {
        return Object.keys(cart).reduce(function (n, id) { return n + cart[id]; }, 0);
    }

    function totals() {
        var subtotal = 0, missing = false;
        Object.keys(cart).forEach(function (id) {
            var p = byId(id);
            if (!p) return;
            if (!hasPrice(p)) { missing = true; return; }
            subtotal += p.price * cart[id];
        });
        var discount = Math.round(subtotal * PCT / 100);
        var freeShip = subtotal >= FREE;
        return {
            subtotal: subtotal,
            discount: discount,
            freeShip: freeShip,
            missing: missing,
            total: subtotal - discount,
            toFree: Math.max(0, FREE - subtotal)
        };
    }

    function addToCart(id) {
        if (!cart[id]) cart[id] = 0;
        cart[id] += 1;
        saveCart();
        paintCart();
        openDrawer('cart');
    }

    function setQty(id, qty) {
        if (qty <= 0) delete cart[id]; else cart[id] = qty;
        saveCart();
        paintCart();
    }

    function paintCart() {
        var n = cartCount();
        var badge = document.getElementById('bagCount');
        if (badge) {
            badge.textContent = ar(n);
            badge.hidden = n === 0;
        }
        var tabLabel = document.getElementById('tabCartLabel');
        if (tabLabel) tabLabel.textContent = n ? 'السلة ' + ar(n) : 'السلة';
        paintDrawer();
    }

    function paintDrawer() {
        var body = document.getElementById('cartBody');
        var foot = document.getElementById('cartFoot');
        if (!body) return;
        var ids = Object.keys(cart);

        if (!ids.length) {
            body.innerHTML = '<div class="empty"><p class="t-16">السلة فاضية.</p>' +
                '<a class="btn" href="index.html#shop">شوفي التشكيلة</a></div>';
            foot.innerHTML = '';
            return;
        }

        body.innerHTML = ids.map(function (id) {
            var p = byId(id);
            var price = hasPrice(p) ? money(p.price) : 'السعر على واتساب';
            return '<div class="line-item">' +
                '<img src="' + p.img + '" alt="' + p.name + '">' +
                '<div class="grow">' +
                    '<div class="t-16" style="font-family:Amiri,serif;font-weight:700">' + p.name + '</div>' +
                    '<div class="t-12 muted">' + p.size + '</div>' +
                    '<div class="t-14" style="margin-top:6px">' + price + '</div>' +
                    '<div class="qty" style="margin-top:8px">' +
                        '<button data-dec="' + id + '" aria-label="أقل">−</button>' +
                        '<span>' + ar(cart[id]) + '</span>' +
                        '<button data-inc="' + id + '" aria-label="أكتر">+</button>' +
                    '</div>' +
                '</div>' +
                '<button class="icon-btn" data-del="' + id + '" aria-label="شيل" style="align-self:flex-start;color:var(--muted)">' + ICON.close + '</button>' +
            '</div>';
        }).join('');

        var t = totals();
        var rows = '<div><span>المجموع</span><span>' + (t.missing ? '—' : money(t.subtotal)) + '</span></div>';
        if (t.discount) rows += '<div><span>خصم أول أوردر ' + ar(PCT) + '٪</span><span>− ' + money(t.discount) + '</span></div>';
        rows += '<div><span>الشحن</span><span>' + (t.freeShip ? 'مجاني' : 'بيتحدد على واتساب') + '</span></div>';
        if (!t.freeShip && !t.missing) {
            rows += '<div class="note">ناقصك ' + money(t.toFree) + ' للشحن المجاني.</div>';
        }
        rows += '<div class="grand"><span>الإجمالي</span><span>' + (t.missing ? '—' : money(t.total)) + '</span></div>';
        if (t.missing) rows += '<div class="note">فيه منتج في السلة من غير سعر لسه، فالإجمالي مش كامل.</div>';

        foot.innerHTML = '<div class="totals">' + rows + '</div>' +
            '<button class="btn" id="checkoutBtn">أكملي الطلب على واتساب</button>' +
            '<div class="note">هتفتح رسالة فيها طلبك، وتكملي بياناتك هناك.</div>';

        document.getElementById('checkoutBtn').addEventListener('click', function () { showForm(); });
    }

    function showForm() {
        var foot = document.getElementById('cartFoot');
        var body = document.getElementById('cartBody');
        var t = totals();
        body.innerHTML =
            '<div class="field"><label for="fName">الاسم</label><input id="fName" autocomplete="name" placeholder="اسمك"></div>' +
            '<div class="field"><label for="fPhone">الموبايل</label><input id="fPhone" inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx"></div>' +
            '<div class="field"><label for="fGov">المحافظة</label><select id="fGov"><option value="">اختاري المحافظة</option>' +
                D.governorates.map(function (g) { return '<option>' + g + '</option>'; }).join('') + '</select></div>' +
            '<div class="field"><label for="fAddr">العنوان</label><input id="fAddr" autocomplete="street-address" placeholder="الشارع والعمارة والدور"></div>' +
            '<p class="note" id="formErr" style="color:#8a3a2a;margin-top:10px"></p>';

        foot.innerHTML = '<div class="totals"><div class="grand"><span>الإجمالي</span><span>' + money(t.total) + '</span></div></div>' +
            '<button class="btn" id="sendBtn">أكملي الطلب على واتساب</button>' +
            '<button class="btn-line" id="backBtn" style="margin-top:8px">رجوع للسلة</button>';

        document.getElementById('backBtn').addEventListener('click', paintDrawer);
        document.getElementById('sendBtn').addEventListener('click', sendOrder);
        document.getElementById('fName').focus();
    }

    function sendOrder() {
        var name = document.getElementById('fName').value.trim();
        var phone = document.getElementById('fPhone').value.trim();
        var gov = document.getElementById('fGov').value;
        var addr = document.getElementById('fAddr').value.trim();
        var err = document.getElementById('formErr');
        var t = totals();

        if (name.length < 2) { err.textContent = 'اكتبي الاسم.'; return; }
        if (!/^01[0-9]{9}$/.test(phone)) { err.textContent = 'رقم الموبايل لازم يكون ١١ رقم ويبدأ بـ ٠١.'; return; }
        if (!gov) { err.textContent = 'اختاري المحافظة.'; return; }
        if (addr.length < 8) { err.textContent = 'اكتبي العنوان بالتفصيل.'; return; }
        if (t.missing) { err.textContent = 'فيه منتج من غير سعر، كملي الطلب معانا على واتساب.'; }

        var lines = ['طلب جديد من Nutréa', ''];
        Object.keys(cart).forEach(function (id) {
            var p = byId(id);
            var price = hasPrice(p) ? money(p.price * cart[id]) : 'السعر على واتساب';
            lines.push('• ' + p.name + ' — ' + p.size + ' × ' + ar(cart[id]) + ' = ' + price);
        });
        lines.push('');
        if (!t.missing) {
            lines.push('المجموع: ' + money(t.subtotal));
            if (t.discount) lines.push('خصم أول أوردر: − ' + money(t.discount));
            lines.push('الشحن: ' + (t.freeShip ? 'مجاني' : 'بيتحدد حسب المحافظة'));
            lines.push('الإجمالي: ' + money(t.total));
            lines.push('');
        }
        lines.push('الاسم: ' + name);
        lines.push('الموبايل: ' + phone);
        lines.push('المحافظة: ' + gov);
        lines.push('العنوان: ' + addr);

        window.open(waLink(lines.join('\n')), '_blank', 'noopener');
    }

    /* ---------- drawers ---------- */
    function openDrawer(id) {
        document.getElementById(id).classList.add('open');
        document.getElementById('scrim').classList.add('open');
        document.getElementById(id).setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }
    function closeDrawers() {
        ['menu', 'cart'].forEach(function (id) {
            var d = document.getElementById(id);
            if (d) { d.classList.remove('open'); d.setAttribute('aria-hidden', 'true'); }
        });
        document.getElementById('scrim').classList.remove('open');
        document.body.style.overflow = '';
    }

    /* ---------- home ---------- */
    function renderHome() {
        var hero = document.getElementById('hero');
        var p1 = D.products[0];
        hero.innerHTML =
            '<img src="assets/img/p2.jpg" alt="' + p1.name + '">' +
            '<div class="hero-body">' +
                '<div class="t-14 muted">العناية بالجسم</div>' +
                '<h1>' + p1.name + '</h1>' +
                '<p class="t-16">' + p1.desc + '</p>' +
                (hasPrice(p1) ? '<div class="price">' + money(p1.price) + '</div>' : '') +
            '</div>' +
            '<div class="hero-cta">' +
                (hasPrice(p1)
                    ? '<button class="btn" data-add="' + p1.id + '">أضيفي للسلة</button>' +
                      '<a class="link" href="' + waLink('عايزة أطلب ' + p1.name) + '" target="_blank" rel="noopener">أو اطلبي على واتساب</a>'
                    : '<a class="btn" href="' + waLink('عايزة أعرف سعر ' + p1.name) + '" target="_blank" rel="noopener">اطلبي على واتساب</a>' +
                      '<a class="link" href="#shop">شوفي التشكيلة</a>') +
            '</div>';

        /* bundle */
        var b = D.bundle;
        var items = b.items.map(byId);
        var bPrice = items.reduce(function (s, p) { return hasPrice(p) ? s + p.price : s; }, 0);
        var bMissing = items.some(function (p) { return !hasPrice(p); });
        document.getElementById('bundleBody').innerHTML =
            '<p class="t-16 muted" style="margin-top:4px">' + b.line + '</p>' +
            '<div class="bundle-strip">' + items.map(function (p) {
                return '<img src="' + p.img + '" alt="' + p.name + '">';
            }).join('') + '</div>' +
            '<div class="bundle-in">' +
                '<h3>' + b.name + '</h3>' +
                '<ul>' + items.map(function (p) {
                    return '<li><span>' + p.name + '</span><b>' + p.size + '</b></li>';
                }).join('') + '</ul>' +
                (bMissing ? '' : '<div class="price">' + money(bPrice) + '</div>') +
                '<a class="btn" style="margin-top:20px" href="' + waLink('عايزة أطلب ' + b.name) + '" target="_blank" rel="noopener">اطلبي الباكدج على واتساب</a>' +
            '</div>';

        /* shelf */
        var chips = [{ id: 'all', label: 'الكل' }, { id: 'body', label: 'الجسم' }, { id: 'face', label: 'الوجه والشفايف' }];
        var chipBox = document.getElementById('chips');
        chipBox.innerHTML = chips.map(function (c, i) {
            return '<button class="chip" data-cat="' + c.id + '" aria-pressed="' + (i === 0) + '">' + c.label + '</button>';
        }).join('');

        paintShelf('all', '');

        chipBox.addEventListener('click', function (e) {
            var btn = e.target.closest('.chip');
            if (!btn) return;
            Array.prototype.forEach.call(chipBox.children, function (c) { c.setAttribute('aria-pressed', 'false'); });
            btn.setAttribute('aria-pressed', 'true');
            paintShelf(btn.dataset.cat, '');
        });

        /* routine */
        document.getElementById('steps').innerHTML = D.routine.map(function (s) {
            return '<a class="step" href="product.html?id=' + s.product + '">' +
                '<img src="' + s.img + '" alt="' + s.title + '">' +
                '<div class="txt"><div class="t-20 serif">' + s.title + '</div>' +
                '<div class="when">' + s.when + '</div></div>' +
                '<div class="num">' + s.step + '</div>' +
            '</a>';
        }).join('');

        /* why */
        document.getElementById('whyBody').innerHTML = D.why.map(function (w) {
            return '<div><h3>' + w.title + '</h3><p class="t-14 muted">' + w.line + '</p></div>';
        }).join('');

        /* faq */
        document.getElementById('faqBody').innerHTML = D.faq.map(function (f) {
            return '<details><summary>' + f.q +
                '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>' +
                '</summary><p>' + f.a + '</p></details>';
        }).join('');
    }

    function paintShelf(cat, q) {
        var list = D.products.filter(function (p) {
            var okCat = cat === 'all' || p.cat === cat;
            var okQ = !q || p.name.indexOf(q) > -1 || p.desc.indexOf(q) > -1;
            return okCat && okQ;
        });
        document.getElementById('shelf').innerHTML = list.map(function (p) {
            return '<a class="card" href="product.html?id=' + p.id + '">' +
                '<img src="' + p.img + '" alt="' + p.name + '">' +
                '<div class="name">' + p.name + '</div>' +
                '<div class="meta">' + p.size + '</div>' +
                (hasPrice(p) ? '<div class="price">' + money(p.price) + '</div>' : '') +
            '</a>';
        }).join('');
        document.getElementById('count').textContent = ar(list.length) + ' منتجات';
    }

    /* ---------- product page ---------- */
    function renderProduct() {
        var id = params.get('id') || 'p1';
        var p = byId(id) || D.products[0];
        document.title = p.name + ' | Nutréa';
        var box = document.getElementById('pdp');
        box.innerHTML =
            '<img class="pdp-img" src="' + p.img + '" alt="' + p.name + '">' +
            '<div class="pdp">' +
                '<h1>' + p.name + '</h1>' +
                '<p class="desc t-16 muted">' + p.desc + '</p>' +
                (hasPrice(p) ? '<div class="price">' + money(p.price) + '</div>' : '') +
                (hasPrice(p)
                    ? '<button class="btn" data-add="' + p.id + '">أضيفي للسلة</button>' +
                      '<a class="link" href="' + waLink('عايزة أطلب ' + p.name) + '" target="_blank" rel="noopener">أو اطلبي على واتساب</a>'
                    : '<a class="btn" href="' + waLink('عايزة أعرف سعر ' + p.name) + '" target="_blank" rel="noopener">اسألي عن السعر على واتساب</a>') +
            '</div>' +
            '<div class="promises">' +
                '<div><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M2.5 10h19"/></svg><span class="t-16">الدفع عند الاستلام</span></div>' +
                '<div><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 7h11v10h-11z"/><path d="M13.5 10h4l3.5 3.5V17h-7.5z"/><circle cx="6.5" cy="18.5" r="1.6"/><circle cx="17" cy="18.5" r="1.6"/></svg><span class="t-16">توصيل لكل المحافظات</span></div>' +
                '<div><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-3.2-6.4"/><path d="M20.5 4.5V9H16"/></svg><span class="t-16">شحن مجاني فوق ' + money(FREE) + '</span></div>' +
                '<div><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-3.2-6.4"/><path d="M20.5 4.5V9H16"/></svg><span class="t-16">استبدال خلال ١٤ يوم</span></div>' +
            '</div>' +
            '<div class="acc">' +
                '<details><summary>طريقة الاستخدام<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></summary><p>' + p.how + '</p></details>' +
                '<details><summary>المقاس<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></summary><p>' + p.size + '</p></details>' +
                '<details><summary>الشحن والاستبدال<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></summary><p>توصيل لكل المحافظات. الاستبدال خلال ١٤ يوم والمنتج مقفول. <a class="link" href="returns.html">التفاصيل</a></p></details>' +
            '</div>';
    }

    /* ---------- wire up ---------- */
    buildChrome();

    var searchRow = null;
    document.addEventListener('click', function (e) {
        var add = e.target.closest('[data-add]');
        if (add) { addToCart(add.dataset.add); return; }

        var inc = e.target.closest('[data-inc]');
        if (inc) { setQty(inc.dataset.inc, cart[inc.dataset.inc] + 1); return; }
        var dec = e.target.closest('[data-dec]');
        if (dec) { setQty(dec.dataset.dec, cart[dec.dataset.dec] - 1); return; }
        var del = e.target.closest('[data-del]');
        if (del) { setQty(del.dataset.del, 0); return; }

        if (e.target.closest('#cartBtn') || e.target.closest('#tabCart')) { openDrawer('cart'); return; }
        if (e.target.closest('#menuBtn')) { openDrawer('menu'); return; }
        if (e.target.closest('[data-close]')) { closeDrawers(); return; }
        if (e.target.id === 'scrim') { closeDrawers(); return; }

        if (e.target.closest('#searchBtn')) {
            if (PAGE !== 'home') { location.href = 'index.html#shop'; return; }
            if (searchRow) { searchRow.remove(); searchRow = null; return; }
            searchRow = el('<div class="chips" style="padding-top:12px"><input id="q" placeholder="دوّري على منتج" style="flex:1;height:40px;border:1px solid var(--line);background:var(--paper);font-family:Tajawal,sans-serif;font-size:14px;padding:0 12px"></div>');
            document.getElementById('shelf').before(searchRow);
            var q = searchRow.querySelector('input');
            q.addEventListener('input', function () {
                var active = document.querySelector('.chip[aria-pressed="true"]');
                paintShelf(active ? active.dataset.cat : 'all', q.value.trim());
            });
            q.focus();
        }
    });

    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawers(); });

    if (PAGE === 'product') renderProduct(); else renderHome();

    /* WhatsApp links */
    ['tabWa', 'helpWa', 'footWa', 'docWa'].forEach(function (id) {
        var a = document.getElementById(id);
        if (a) a.href = waLink('مرحبا، عايزة أسأل عن منتجات Nutréa');
    });

    paintCart();

    if (DEMO === 'cart') {
        cart = { p1: 2, p4: 1 };
        saveCart();
        paintCart();
        setTimeout(function () { openDrawer('cart'); }, 150);
    }
})();
