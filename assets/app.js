/* ============================================================
   Nutréa — منطق المتجر
   الأسعار والمنتجات في data.js · النصوص في assets/i18n.js
   ============================================================ */
(function () {
  "use strict";

  var D = window.NUTREA;
  var ITEMS = D.products.concat(D.bundles);
  var MAP = {};
  ITEMS.forEach(function (it) { MAP[it.id] = it; });

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function nf(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  /* ---------- اللغة ---------- */
  var lang = "ar";
  try { if (localStorage.getItem("nutrea-lang") === "en") lang = "en"; } catch (e) {}

  function t(key, vars) {
    var dict = window.T[lang] || {};
    var s = dict[key] != null ? dict[key] : (window.T.ar[key] != null ? window.T.ar[key] : key);
    if (vars) Object.keys(vars).forEach(function (k) { s = s.replace("{" + k + "}", vars[k]); });
    return s;
  }
  function L(o) { return o ? (o[lang] || o.ar || o.en || "") : ""; }
  function money(n) { return lang === "ar" ? nf(n) + " ج.م" : "EGP " + nf(n); }

  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    $$("[data-i18n]").forEach(function (el) { el.textContent = t(el.getAttribute("data-i18n")); });
    $$("[data-i18n-ph]").forEach(function (el) { el.setAttribute("placeholder", t(el.getAttribute("data-i18n-ph"))); });
    var lbl = $("#langSwitchLabel");
    if (lbl) lbl.textContent = lang === "ar" ? "English" : "العربية";
    var hl = $("#hdrLang");
    if (hl) {
      hl.textContent = lang === "ar" ? "EN" : "ع";
      hl.setAttribute("aria-label", lang === "ar" ? "Switch to English" : "التبديل للعربية");
      hl.setAttribute("lang", lang === "ar" ? "en" : "ar");
    }
    var hours = $("#ftrHours");
    if (hours) hours.textContent = L(D.contact.hours);
    var y = $("#year"); if (y) y.textContent = new Date().getFullYear();
    var bc = $("#brandCount"); if (bc) bc.textContent = t("nProducts", { n: ITEMS.length });
  }

  /* ---------- السلة ---------- */
  var CKEY = "nutrea-cart-v2";
  var cart = {};
  try { cart = JSON.parse(localStorage.getItem(CKEY)) || {}; } catch (e) { cart = {}; }
  Object.keys(cart).forEach(function (k) { if (!MAP[k] || !cart[k]) delete cart[k]; });

  function saveCart() { try { localStorage.setItem(CKEY, JSON.stringify(cart)); } catch (e) {} }
  function cartQty() { return Object.keys(cart).reduce(function (n, k) { return n + cart[k]; }, 0); }
  function cartTotal() {
    return Object.keys(cart).reduce(function (s, k) { return s + (MAP[k] ? MAP[k].price * cart[k] : 0); }, 0);
  }
  function cartLines() {
    return Object.keys(cart).map(function (k) { return { item: MAP[k], qty: cart[k] }; }).filter(function (x) { return x.item; });
  }
  function setQty(id, qty) {
    if (!MAP[id]) return;
    if (qty <= 0) delete cart[id]; else cart[id] = qty;
    saveCart(); syncBadges(); renderCart(); renderCartShip();
  }
  function addToCart(id, qty) {
    if (!MAP[id] || MAP[id].inStock === false) return;
    cart[id] = (cart[id] || 0) + (qty || 1);
    saveCart(); syncBadges(); renderCart(); renderCartShip();
    toast(t("added") + " · " + L(MAP[id].name));
  }

  function syncBadges() {
    var n = cartQty();
    ["#cartBadge", "#cartBadgeTab"].forEach(function (sel) {
      var b = $(sel); if (!b) return;
      b.textContent = n; b.hidden = n === 0;
    });
  }

  var freeOver = D.offers.freeShippingOver;

  /* ---------- توست ---------- */
  var toastTimer = null;
  function toast(msg) {
    var el = $("#toast"); if (!el) return;
    el.textContent = msg; el.hidden = false;
    requestAnimationFrame(function () { el.classList.add("show"); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("show");
      setTimeout(function () { el.hidden = true; }, 240);
    }, 2100);
  }

  /* ---------- الراوتر ---------- */
  function parseRoute() {
    var h = (location.hash || "#/").replace(/^#/, "");
    if (!h || h === "/") return { name: "home" };
    var m = h.match(/^\/c\/([a-z-]+)/);
    if (m) return { name: "cat", slug: m[1] };
    if (h.indexOf("/checkout") === 0) return { name: "checkout" };
    if (h.indexOf("/account") === 0) return { name: "account" };
    return { name: "home" };
  }

  var view = null;

  function render() {
    var r = parseRoute();
    view = $("#view");
    if (!view) return;
    if (r.name === "cat") renderCategory(r.slug);
    else if (r.name === "checkout") renderCheckout();
    else if (r.name === "account") renderAccount();
    else renderHome();

    setActiveNav(r);
    view.classList.remove("fade-in");
    void view.offsetWidth;
    view.classList.add("fade-in");
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }

  function setActiveNav(r) {
    $$("#hdrNav a").forEach(function (a) {
      a.classList.toggle("is-active", r.name === "cat" && a.getAttribute("data-nav") === r.slug);
    });
    $$("#tabbar .tab").forEach(function (a) {
      var tab = a.getAttribute("data-tab");
      a.classList.toggle("is-active", (tab === "shop" && r.name === "cat") || (tab === "account" && r.name === "account"));
    });
  }

  /* ---------- كارت منتج ---------- */
  function cardHTML(item) {
    var name = esc(L(item.name));
    var bundleTag = item.cat === "bundles" ? '<span class="card-tag">' + (lang === "ar" ? "باندل" : "Bundle") + "</span>" : "";
    return '<article class="card">' +
      '<div class="card-media">' +
        '<img src="' + item.img + '" alt="' + name + '" loading="lazy" width="640" height="640">' +
        bundleTag +
        '<button class="card-eye" type="button" data-quick="' + item.id + '" aria-label="' + esc(t("quickView")) + '">' +
          '<svg class="ic"><use href="#i-eye"/></svg></button>' +
      "</div>" +
      '<div class="card-body">' +
        '<h3 class="card-name">' + name + "</h3>" +
        '<p class="card-size">' + esc(L(item.size)) + "</p>" +
        '<p class="card-price">' + money(item.price) + "</p>" +
        '<div class="card-add"><button class="btn btn-solid" type="button" data-add="' + item.id + '">' +
          (item.inStock === false ? esc(t("outOfStock")) : esc(t("addToCart"))) + "</button></div>" +
      "</div></article>";
  }

  function gridHTML(list) {
    if (!list.length) {
      return '<div class="empty-state"><p>' + esc(t("emptyFilter")) + "</p>" +
        '<button class="btn btn-ghost" type="button" id="emptyReset">' + esc(t("resetFilters")) + "</button></div>";
    }
    return '<div class="grid">' + list.map(cardHTML).join("") + "</div>";
  }

  /* ---------- الرئيسية ---------- */
  function renderHome() {
    document.title = "Nutréa — " + (lang === "ar" ? "عناية بالجسم بمكونات واضحة" : "Body care with clear ingredients");
    var best = D.products.slice().sort(function (a, b) { return a.rank - b.rank; }).slice(0, 4);
    var cats = D.categories;
    var html = "";

    html += '<section class="hero"><div class="wrap"><div class="hero-card">' +
      '<div class="hero-media"><img src="img/hero.jpg" alt="' + esc(lang === "ar" ? "مجموعة منتجات Nutréa" : "The Nutréa collection") + '" width="1152" height="864">' +
        '<span class="hero-tag"><svg class="ic"><use href="#i-truck"/></svg>' + esc(t("heroTag")) + "</span></div>" +
      '<div class="hero-copy">' +
        '<span class="eyebrow">' + esc(t("heroEyebrow")) + "</span>" +
        "<h1>" + esc(t("heroTitle")) + "</h1>" +
        "<p>" + esc(t("heroText")) + "</p>" +
        '<div class="hero-actions">' +
          '<a class="btn btn-solid" href="#/c/all">' + esc(t("heroCta")) + "</a>" +
          '<a class="btn btn-ghost" href="#/c/bundles">' + esc(t("heroCta2")) + "</a>" +
        "</div></div></div></div></section>";

    html += '<div class="wrap"><div class="trust">' +
      trustItem("i-truck", t("trustFree"), t("trustFreeSub")) +
      trustItem("i-cash", t("trustCod"), t("trustCodSub")) +
      trustItem("i-wa", t("trustWa"), t("trustWaSub")) +
      trustItem("i-leaf", t("trustMade"), t("trustMadeSub")) +
      "</div></div>";

    html += '<section class="sec"><div class="wrap">' +
      '<div class="sec-head"><div><h2>' + esc(t("secCats")) + "</h2><p>" + esc(t("secCatsSub")) + "</p></div></div>" +
      '<div class="cat-row">' + cats.map(function (c) {
        return '<a class="cat-card" href="#/c/' + c.id + '"><img src="' + c.img + '" alt="' + esc(L(c)) + '" loading="lazy">' +
          "<span>" + esc(L(c)) + "</span></a>";
      }).join("") + "</div></div></section>";

    html += '<section class="sec"><div class="wrap">' +
      '<div class="sec-head"><div><h2>' + esc(t("secBest")) + "</h2><p>" + esc(t("secBestSub")) + "</p></div>" +
      '<a class="sec-link" href="#/c/all">' + esc(t("viewAll")) + '<svg class="ic"><use href="#i-arrow"/></svg></a></div>' +
      gridHTML(best) + "</div></section>";

    html += '<section class="sec"><div class="wrap">' +
      '<div class="sec-head"><div><h2>' + esc(t("secBundles")) + "</h2><p>" + esc(t("secBundlesSub")) + "</p></div>" +
      '<a class="sec-link" href="#/c/bundles">' + esc(t("viewAll")) + '<svg class="ic"><use href="#i-arrow"/></svg></a></div>' +
      gridHTML(D.bundles) + "</div></section>";

    html += '<section class="sec"><div class="wrap"><div class="editorial">' +
      '<img src="img/editorial-2.jpg" alt="" loading="lazy">' +
      '<div class="editorial-copy"><span class="eyebrow" style="color:rgba(246,238,223,.7)">Nutréa</span>' +
      "<h2>" + esc(t("editorialTitle")) + "</h2><p>" + esc(t("editorialText")) + "</p></div>" +
      "</div></div></section>";

    html += '<div class="spacer"></div>';
    view.innerHTML = html;
  }

  function trustItem(icon, title, sub) {
    return '<div class="trust-item"><svg class="ic"><use href="#' + icon + '"/></svg>' +
      "<div><b>" + esc(title) + "</b><span>" + esc(sub) + "</span></div></div>";
  }

  /* ---------- صفحة القسم ---------- */
  var catState = { slug: "all", sort: "featured", inStock: false, min: null, max: null };

  function catTitle(slug) {
    if (slug === "body") return t("catBody");
    if (slug === "face") return t("catFace");
    if (slug === "bundles") return t("catBundles");
    return t("catAll");
  }

  function itemsFor(slug) {
    if (slug === "all") return ITEMS.slice();
    return ITEMS.filter(function (i) { return i.cat === slug; });
  }

  function sortList(list, key) {
    var arr = list.slice();
    var byName = function (a, b) { return L(a.name).localeCompare(L(b.name), lang === "ar" ? "ar" : "en"); };
    if (key === "best") arr.sort(function (a, b) { return a.rank - b.rank; });
    else if (key === "az") arr.sort(byName);
    else if (key === "za") arr.sort(function (a, b) { return byName(b, a); });
    else if (key === "price-asc") arr.sort(function (a, b) { return a.price - b.price; });
    else if (key === "price-desc") arr.sort(function (a, b) { return b.price - a.price; });
    else if (key === "date") arr.sort(function (a, b) { return String(b.added).localeCompare(String(a.added)); });
    return arr;
  }

  function applyFilters(list) {
    var out = list.filter(function (i) {
      if (catState.inStock && i.inStock === false) return false;
      if (catState.min != null && i.price < catState.min) return false;
      if (catState.max != null && i.price > catState.max) return false;
      return true;
    });
    return sortList(out, catState.sort);
  }

  function renderCategory(slug) {
    if (catState.slug !== slug) {
      catState.slug = slug;
      catState.min = null; catState.max = null;
    }
    document.title = catTitle(slug) + " — Nutréa";
    var all = itemsFor(slug);
    var prices = all.map(function (i) { return i.price; });
    var lo = Math.min.apply(null, prices), hi = Math.max.apply(null, prices);
    var list = applyFilters(all);
    var isFiltered = catState.inStock || catState.min != null || catState.max != null;

    var html = '<div class="wrap">' +
      '<section class="cat-hero">' +
        '<nav class="crumbs"><a href="#/">' + esc(t("home")) + '</a><span class="sep">/</span><b>' + esc(catTitle(slug)) + "</b></nav>" +
        "<h1>" + esc(catTitle(slug)) + "</h1>" +
        '<div class="cat-pills">' +
          '<span class="pill pill-count">' + esc(t("nProducts", { n: all.length })) + "</span>" +
          (freeOver ? '<span class="pill pill-ship"><svg class="ic"><use href="#i-check"/></svg>' +
            esc(t("freeShipPill", { n: nf(freeOver) })) + "</span>" : "") +
        "</div></section>" +
      '<div class="toolbar">' +
        '<button class="toolbar-btn' + (isFiltered ? " is-on" : "") + '" type="button" id="openFilter">' +
          '<svg class="ic"><use href="#i-filter"/></svg>' + esc(t("filter")) + "</button>" +
        '<button class="toolbar-sort' + (catState.sort !== "featured" ? " is-on" : "") + '" type="button" id="openSort">' +
          esc(sortLabel(catState.sort)) + '<svg class="ic"><use href="#i-chev"/></svg></button>' +
      "</div>" +
      gridHTML(list) +
      '<div class="spacer"></div></div>';

    view.innerHTML = html;

    var of = $("#openFilter"); if (of) of.addEventListener("click", openFilter);
    var os = $("#openSort"); if (os) os.addEventListener("click", openSort);
    var er = $("#emptyReset"); if (er) er.addEventListener("click", resetFilters);
  }

  function sortLabel(key) {
    var map = {
      featured: t("sortFeatured"), best: t("sortBest"), az: t("sortAZ"), za: t("sortZA"),
      "price-asc": t("sortPriceAsc"), "price-desc": t("sortPriceDesc"), date: t("sortDate")
    };
    return map[key] || t("sortFeatured");
  }

  /* ---------- الترتيب ---------- */
  function buildSortList() {
    var keys = ["featured", "best", "az", "za", "price-asc", "price-desc", "date"];
    var box = $("#sortList"); if (!box) return;
    box.innerHTML = keys.map(function (k) {
      return '<button class="sheet-opt' + (catState.sort === k ? " is-active" : "") + '" type="button" data-sort="' + k + '">' +
        "<span>" + esc(sortLabel(k)) + '</span><svg class="ic"><use href="#i-check"/></svg></button>';
    }).join("");
  }
  function openSort() {
    buildSortList();
    openLayer($("#sortSheet"), true);
  }

  /* ---------- الفلتر ---------- */
  function openFilter() {
    var all = itemsFor(catState.slug);
    var prices = all.map(function (i) { return i.price; });
    var lo = Math.floor(Math.min.apply(null, prices) / 10) * 10;
    var hi = Math.ceil(Math.max.apply(null, prices) / 10) * 10;
    var rMin = $("#rMin"), rMax = $("#rMax");
    rMin.min = rMax.min = lo;
    rMin.max = rMax.max = hi;
    rMin.value = catState.min != null ? catState.min : lo;
    rMax.value = catState.max != null ? catState.max : hi;
    $("#fInStock").checked = !!catState.inStock;
    updateRangeUI();
    openLayer($("#filterPanel"), true);
  }
  function updateRangeUI() {
    var rMin = $("#rMin"), rMax = $("#rMax");
    var lo = +rMin.min, hi = +rMin.max;
    var a = +rMin.value, b = +rMax.value;
    if (a > b) { var tmp = a; a = b; b = tmp; }
    var fill = $("#rangeFill");
    var startPct = ((a - lo) / (hi - lo)) * 100;
    var endPct = ((b - lo) / (hi - lo)) * 100;
    if (fill) {
      fill.style.insetInlineStart = startPct + "%";
      fill.style.width = (endPct - startPct) + "%";
    }
    var lbl = $("#rangeText");
    if (lbl) lbl.textContent = money(a) + " — " + money(b);
  }
  function applyFilter() {
    var rMin = $("#rMin"), rMax = $("#rMax");
    var a = +rMin.value, b = +rMax.value;
    if (a > b) { var tmp = a; a = b; b = tmp; }
    catState.inStock = $("#fInStock").checked;
    catState.min = a > +rMin.min ? a : null;
    catState.max = b < +rMax.max ? b : null;
    closeAll();
    renderCategory(catState.slug);
  }
  function resetFilters() {
    catState.inStock = false; catState.min = null; catState.max = null;
    closeAll();
    renderCategory(catState.slug);
  }

  /* ---------- عرض سريع ---------- */
  function openQuick(id) {
    var it = MAP[id]; if (!it) return;
    var box = $("#quickCard");
    var inc = "";
    if (it.includes && it.includes.length) {
      inc = '<div class="qv-block"><h4>' + esc(t("includes")) + '</h4><div class="qv-includes">' +
        it.includes.map(function (k) { return "<span>" + esc(L(MAP[k].name)) + "</span>"; }).join("") + "</div></div>";
    }
    box.innerHTML =
      '<div class="qv-media"><img src="' + it.img + '" alt="' + esc(L(it.name)) + '">' +
        '<button class="qv-close" type="button" data-close aria-label="' + esc(t("filterTitle")) + '"><svg class="ic"><use href="#i-close"/></svg></button></div>' +
      '<div class="qv-body">' +
        "<h3>" + esc(L(it.name)) + "</h3>" +
        '<p class="qv-price">' + money(it.price) + "</p>" +
        '<p class="qv-desc">' + esc(L(it.desc)) + "</p>" +
        inc +
        '<div class="qv-block"><h4>' + esc(t("size")) + "</h4><p>" + esc(L(it.size)) + "</p></div>" +
        (it.how ? '<div class="qv-block"><h4>' + (lang === "ar" ? "طريقة الاستخدام" : "How to use") + "</h4><p>" + esc(L(it.how)) + "</p></div>" : "") +
        '<div class="qv-row"><span class="stepper"><button type="button" data-qv-minus aria-label="-"><svg class="ic"><use href="#i-minus"/></svg></button>' +
          '<span id="qvQty">1</span><button type="button" data-qv-plus aria-label="+"><svg class="ic"><use href="#i-plus"/></svg></button></span>' +
          '<button class="btn btn-solid" type="button" data-qv-add="' + it.id + '">' + esc(it.inStock === false ? t("outOfStock") : t("addToCart")) + "</button></div>" +
      "</div>";
    openLayer($("#quickView"), false);
  }

  /* ---------- الطبقات ---------- */
  var openEls = [];
  function openLayer(el, withScrim) {
    if (!el) return;
    el.classList.add("open");
    el.setAttribute("aria-hidden", "false");
    if (withScrim) { var s = $("#scrim"); s.hidden = false; requestAnimationFrame(function () { s.classList.add("show"); }); }
    document.body.classList.add("locked");
    openEls.push(el);
  }
  function closeAll() {
    openEls.forEach(function (el) {
      el.classList.remove("open");
      el.setAttribute("aria-hidden", "true");
    });
    openEls = [];
    var s = $("#scrim");
    if (s) { s.classList.remove("show"); setTimeout(function () { if (!openEls.length) s.hidden = true; }, 260); }
    document.body.classList.remove("locked");
  }
  function openMenu() { openLayer($("#menuDrawer"), true); }
  function openCart() { renderCart(); renderCartShip(); openLayer($("#cartDrawer"), true); }

  /* ---------- كارِت ---------- */
  function renderCartShip() {
    var box = $("#cartShip"); if (!box) return;
    if (!freeOver || !cartQty()) { box.innerHTML = ""; return; }
    var total = cartTotal();
    var left = freeOver - total;
    var pct = Math.min(100, Math.round((total / freeOver) * 100));
    box.innerHTML = '<div class="ship-bar">' +
      (left > 0 ? esc(t("shipLeft", { n: money(left) })) : '<b style="color:var(--olive)">' + esc(t("shipFree")) + "</b>") +
      '<div class="ship-rail"><div class="ship-fill" style="width:' + pct + '%"></div></div></div>';
  }

  function renderCart() {
    var body = $("#cartBody"), foot = $("#cartFoot");
    if (!body || !foot) return;
    var lines = cartLines();
    if (!lines.length) {
      body.innerHTML = '<div class="cart-empty"><svg class="ic"><use href="#i-cart"/></svg>' +
        "<h4>" + esc(t("cartEmpty")) + "</h4><p>" + esc(t("cartEmptySub")) + "</p>" +
        '<button class="btn btn-olive" type="button" data-close>' + esc(t("cartStart")) + "</button></div>";
      foot.innerHTML = "";
      return;
    }
    body.innerHTML = lines.map(function (l) {
      return '<div class="cart-item">' +
        '<img src="' + l.item.img + '" alt="">' +
        "<div>" +
          '<div class="cart-item-name">' + esc(L(l.item.name)) + "</div>" +
          '<div class="cart-item-size">' + esc(L(l.item.size)) + "</div>" +
          '<div class="stepper"><button type="button" data-dec="' + l.item.id + '" aria-label="-"><svg class="ic"><use href="#i-minus"/></svg></button>' +
          "<span>" + l.qty + '</span><button type="button" data-inc="' + l.item.id + '" aria-label="+"><svg class="ic"><use href="#i-plus"/></svg></button></div>' +
        "</div>" +
        '<div class="cart-item-side"><span class="cart-item-price">' + money(l.item.price * l.qty) + "</span>" +
          '<button class="cart-remove" type="button" data-del="' + l.item.id + '" aria-label="' + esc(t("remove")) + '"><svg class="ic"><use href="#i-trash"/></svg></button></div>' +
      "</div>";
    }).join("");

    var total = cartTotal();
    foot.innerHTML = '<div class="sum-row"><span>' + esc(t("subtotal")) + "</span><b>" + money(total) + "</b></div>" +
      '<p class="sum-note">' + esc(freeOver && total >= freeOver ? t("shipFree") : t("shipTbd")) + "</p>" +
      '<a class="btn btn-solid" href="#/checkout" data-close>' + esc(t("checkout")) + "</a>";
  }

  /* ---------- البحث ---------- */
  function buildSearch() {
    var sel = $("#searchCat");
    if (sel) {
      sel.innerHTML = '<option value="all">' + esc(t("searchAllCats")) + "</option>" +
        D.categories.map(function (c) { return '<option value="' + c.id + '">' + esc(L(c)) + "</option>"; }).join("");
    }
    var chips = $("#searchChips");
    if (chips) {
      var quick = [
        { label: t("catBody"), href: "#/c/body" },
        { label: t("catFace"), href: "#/c/face" },
        { label: t("catBundles"), href: "#/c/bundles" },
        { label: lang === "ar" ? "بودي باتر" : "Body butter", q: "butter" },
        { label: lang === "ar" ? "سيروم" : "Serum", q: "serum" },
        { label: lang === "ar" ? "ليب بالم" : "Lip balm", q: "balm" },
        { label: lang === "ar" ? "هدايا" : "Gifts", href: "#/c/bundles" }
      ];
      chips.innerHTML = quick.map(function (c) {
        return c.href
          ? '<a class="chip" href="' + c.href + '" data-close>' + esc(c.label) + "</a>"
          : '<button class="chip" type="button" data-chip="' + esc(c.q) + '">' + esc(c.label) + "</button>";
      }).join("");
    }
  }

  function runSearch(q) {
    var box = $("#searchResults"); if (!box) return;
    var sel = $("#searchCat");
    var cat = sel ? sel.value : "all";
    var term = String(q || "").trim().toLowerCase();
    var list = ITEMS.filter(function (i) {
      if (cat !== "all" && i.cat !== cat) return false;
      if (!term) return false;
      var hay = (L(i.name) + " " + (i.name.en || "") + " " + (i.name.ar || "") + " " + L(i.short)).toLowerCase();
      return hay.indexOf(term) !== -1;
    }).slice(0, 8);

    if (!term) { box.innerHTML = ""; return; }
    if (!list.length) { box.innerHTML = '<p style="font-size:13.5px;color:var(--muted)">' + esc(t("searchNoRes")) + "</p>"; return; }
    box.innerHTML = list.map(function (i) {
      return '<button class="sr-item" type="button" data-quick="' + i.id + '" data-close>' +
        '<img src="' + i.img + '" alt="">' +
        "<span><b>" + esc(L(i.name)) + "</b><span>" + esc(L(i.size)) + "</span></span>" +
        "<em>" + money(i.price) + "</em></button>";
    }).join("");
  }

  /* ---------- إتمام الطلب ---------- */
  var GOVS = [
    ["القاهرة", "Cairo"], ["الجيزة", "Giza"], ["الإسكندرية", "Alexandria"], ["القليوبية", "Qalyubia"],
    ["الشرقية", "Sharqia"], ["الدقهلية", "Dakahlia"], ["الغربية", "Gharbia"], ["المنوفية", "Monufia"],
    ["البحيرة", "Beheira"], ["كفر الشيخ", "Kafr El Sheikh"], ["دمياط", "Damietta"], ["بورسعيد", "Port Said"],
    ["الإسماعيلية", "Ismailia"], ["السويس", "Suez"], ["شمال سيناء", "North Sinai"], ["جنوب سيناء", "South Sinai"],
    ["الفيوم", "Fayoum"], ["بني سويف", "Beni Suef"], ["المنيا", "Minya"], ["أسيوط", "Asyut"],
    ["سوهاج", "Sohag"], ["قنا", "Qena"], ["الأقصر", "Luxor"], ["أسوان", "Aswan"],
    ["البحر الأحمر", "Red Sea"], ["الوادي الجديد", "New Valley"], ["مطروح", "Matrouh"]
  ];
  var DKEY = "nutrea-draft-v1";
  var OKEY = "nutrea-orders-v1";
  var pending = null;
  var doneRef = null;
  var payMethod = "cod";

  function payLabel(m) {
    return m === "instapay" ? t("payInstapay") : m === "vodafone" ? t("payVodafone") : t("payCod");
  }
  function nextRef() {
    var d = new Date();
    function p2(n) { return (n < 10 ? "0" : "") + n; }
    return "NT-" + String(d.getFullYear()).slice(2) + p2(d.getMonth() + 1) + p2(d.getDate()) + "-" + p2(d.getHours()) + p2(d.getMinutes());
  }
  function waLink(text) {
    return "https://wa.me/" + D.contact.whatsapp + "?text=" + encodeURIComponent(text);
  }
  function readDraft() { try { return JSON.parse(sessionStorage.getItem(DKEY)) || {}; } catch (e) { return {}; } }
  function saveDraft() {
    var d = {};
    ["name", "phone", "gov", "address", "note"].forEach(function (k) {
      var f = $("#f_" + k); if (f) d[k] = f.value;
    });
    try { sessionStorage.setItem(DKEY, JSON.stringify(d)); } catch (e) {}
  }
  function readOrders() {
    try { var a = JSON.parse(localStorage.getItem(OKEY)); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function saveOrders(a) { try { localStorage.setItem(OKEY, JSON.stringify(a)); } catch (e) {} }

  function orderMessage(ref, cust, method) {
    var out = [];
    out.push(t("msgTitle"));
    out.push(t("msgRef") + ref);
    out.push("");
    cartLines().forEach(function (l) {
      out.push("• " + L(l.item.name) + " × " + l.qty + " — " + money(l.item.price * l.qty));
    });
    var total = cartTotal();
    out.push("");
    out.push(t("msgSubtotal") + money(total));
    out.push(t("msgShipping") + (freeOver && total >= freeOver ? t("shipFree") : t("shipTbd")));
    out.push("");
    out.push(t("msgName") + cust.name);
    out.push(t("msgPhone") + cust.phone);
    out.push(t("msgGov") + cust.gov);
    out.push(t("msgAddr") + cust.address);
    if (cust.note) out.push(t("msgNote") + cust.note);
    out.push(t("msgPay") + payLabel(method));
    return out.join("\n");
  }

  function renderCheckout() {
    document.title = t("coTitle") + " — Nutréa";
    if (!cartQty() && !pending && !doneRef) {
      view.innerHTML = '<div class="wrap page"><div class="page-head"><h1>' + esc(t("coTitle")) + "</h1></div>" +
        '<div class="empty-state"><p>' + esc(t("coEmpty")) + "</p>" +
        '<a class="btn btn-olive" href="#/c/all">' + esc(t("cartStart")) + "</a></div></div>";
      return;
    }
    if (!cartQty() && doneRef) { renderDoneOnly(); return; }

    var d = readDraft();
    var total = cartTotal();
    var govOpts = '<option value="">' + esc(t("coGovPh")) + "</option>" + GOVS.map(function (g) {
      return '<option value="' + esc(lang === "ar" ? g[0] : g[1]) + '">' + esc(lang === "ar" ? g[0] : g[1]) + "</option>";
    }).join("");

    var html = '<div class="wrap page">' +
      '<div class="page-head"><h1>' + esc(t("coTitle")) + "</h1><p>" + esc(t("coSub")) + "</p></div>" +
      '<div class="co-grid">' +
        '<form class="panel-card" id="orderForm" novalidate>' +
          '<div class="field"><label for="f_name">' + esc(t("coName")) + "</label>" +
            '<input id="f_name" name="name" type="text" autocomplete="name" value="' + esc(d.name || "") + '">' +
            '<span class="err" id="err_name" hidden></span></div>' +
          '<div class="field-2">' +
            '<div class="field"><label for="f_phone">' + esc(t("coPhone")) + "</label>" +
              '<input id="f_phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" dir="ltr" value="' + esc(d.phone || "") + '">' +
              '<span class="err" id="err_phone" hidden></span></div>' +
            '<div class="field"><label for="f_gov">' + esc(t("coGov")) + "</label>" +
              '<select id="f_gov" name="gov">' + govOpts + "</select>" +
              '<span class="err" id="err_gov" hidden></span></div>' +
          "</div>" +
          '<div class="field"><label for="f_address">' + esc(t("coAddress")) + "</label>" +
            '<textarea id="f_address" name="address" rows="2">' + esc(d.address || "") + "</textarea>" +
            '<span class="err" id="err_address" hidden></span></div>' +
          '<div class="field"><label for="f_note">' + esc(t("coNote")) + "</label>" +
            '<input id="f_note" name="note" type="text" value="' + esc(d.note || "") + '"></div>' +
          '<div class="field"><label>' + esc(t("coPay")) + "</label>" +
            '<div class="pay-opts">' +
              '<label class="pay-opt is-on" data-pay="cod"><input type="radio" name="pay" value="cod" checked>' +
                "<span>" + esc(t("payCod")) + "<small>" + esc(lang === "ar" ? "تدفع للمندوب عند الاستلام" : "Pay the courier on delivery") + "</small></span></label>" +
              '<label class="pay-opt" data-pay="instapay"><input type="radio" name="pay" value="instapay">' +
                "<span>" + esc(t("payInstapay")) + "<small>" + esc(lang === "ar" ? "على " + D.contact.instapay : "To " + D.contact.instapay) + "</small></span></label>" +
              '<label class="pay-opt" data-pay="vodafone"><input type="radio" name="pay" value="vodafone">' +
                "<span>" + esc(t("payVodafone")) + "<small>" + esc(lang === "ar" ? "على " + D.contact.vodafoneCash : "To " + D.contact.vodafoneCash) + "</small></span></label>" +
            "</div></div>" +
          '<button class="btn btn-solid btn-block" type="submit">' + esc(t("coSend")) + "</button>" +
          '<p class="sum-ship" style="margin-top:10px">' + esc(t("coAgree")) + "</p>" +
        "</form>" +
        '<aside class="co-side">' +
          '<div class="panel-card"><h2>' + esc(t("coSummary")) + "</h2>" +
            '<div class="sum-list">' + cartLines().map(function (l) {
              return '<div class="sum-item"><img src="' + l.item.img + '" alt="">' +
                "<span><b>" + esc(L(l.item.name)) + "</b><span>" + esc(L(l.item.size)) + " · × " + l.qty + "</span></span>" +
                "<em>" + money(l.item.price * l.qty) + "</em></div>";
            }).join("") + "</div>" +
            '<div class="sum-total"><span>' + esc(t("subtotal")) + "</span><b>" + money(total) + "</b></div>" +
            '<p class="sum-ship">' + esc(freeOver && total >= freeOver ? t("shipFree") : t("shipTbd")) + "</p>" +
          "</div>" +
          '<div id="handoffZone"></div>' +
        "</aside>" +
      "</div></div>";

    view.innerHTML = html;
    if (d.gov) { var g = $("#f_gov"); if (g) g.value = d.gov; }
    wireCheckout();
    if (pending) showPending(pending.ref, pending.text);
  }

  function wireCheckout() {
    var form = $("#orderForm");
    if (!form) return;
    form.addEventListener("input", saveDraft);
    form.addEventListener("change", saveDraft);
    form.addEventListener("submit", function (e) { e.preventDefault(); submitOrder(); });
    $$(".pay-opt").forEach(function (o) {
      o.addEventListener("click", function () {
        $$(".pay-opt").forEach(function (x) { x.classList.remove("is-on"); });
        o.classList.add("is-on");
      });
    });
  }

  function showErr(key, msg) {
    var e = $("#err_" + key), f = $("#f_" + key);
    if (e) { e.textContent = msg || ""; e.hidden = !msg; }
    if (f && f.parentNode) f.parentNode.classList.toggle("invalid", !!msg);
  }
  function normPhone(v) {
    var d = String(v || "").replace(/[^\d]/g, "");
    if (d.indexOf("0020") === 0) d = d.slice(4);
    else if (d.indexOf("20") === 0 && d.length > 10) d = d.slice(2);
    if (d.length === 10 && d.charAt(0) !== "0") d = "0" + d;
    return d;
  }
  function validPhone(p) { return /^01[0125]\d{8}$/.test(p); }

  function collectCustomer() {
    var name = ($("#f_name").value || "").trim();
    var phone = normPhone($("#f_phone").value);
    var gov = $("#f_gov").value || "";
    var address = ($("#f_address").value || "").trim();
    var note = ($("#f_note").value || "").trim();
    var ok = true;
    showErr("name", name.length < 2 ? t("errName") : ""); if (name.length < 2) ok = false;
    showErr("phone", validPhone(phone) ? "" : t("errPhone")); if (!validPhone(phone)) ok = false;
    showErr("gov", gov ? "" : t("errGov")); if (!gov) ok = false;
    showErr("address", address.length < 6 ? t("errAddress") : ""); if (address.length < 6) ok = false;
    if (!ok) {
      var bad = $("#orderForm .field.invalid input, #orderForm .field.invalid select, #orderForm .field.invalid textarea");
      if (bad) { try { bad.focus({ preventScroll: true }); bad.scrollIntoView({ block: "center" }); } catch (e) {} }
      return null;
    }
    $("#f_phone").value = phone;
    return { name: name, phone: phone, gov: gov, address: address, note: note };
  }

  function submitOrder() {
    if (!cartQty()) return;
    var cust = collectCustomer();
    if (!cust) return;
    var pay = ($('input[name="pay"]:checked') || {}).value || "cod";
    payMethod = pay;
    pending = { ref: nextRef(), text: "", cust: cust, pay: pay };
    pending.text = orderMessage(pending.ref, cust, pay);
    window.open(waLink(pending.text), "_blank");
    showPending(pending.ref, pending.text);
  }

  function showPending(ref, text) {
    var zone = $("#handoffZone"); if (!zone) return;
    zone.innerHTML = '<div class="handoff">' +
      "<h3>" + esc(t("pendingTitle")) + "</h3>" +
      "<p>" + esc(t("pendingText")) + "</p>" +
      '<div class="ref">' + esc(ref) + "</div>" +
      '<div class="handoff-actions">' +
        '<a class="btn btn-solid" href="' + waLink(text) + '" target="_blank" rel="noopener">' + esc(t("pendingOpen")) + "</a>" +
        '<button class="btn btn-olive" type="button" id="confirmSent">' + esc(t("pendingConfirm")) + "</button>" +
      "</div>" +
      '<p class="hint">' + esc(t("pendingHint")) + "</p></div>";
    var btn = $("#confirmSent");
    if (btn) btn.addEventListener("click", confirmSent);
    try { zone.scrollIntoView({ block: "center" }); } catch (e) {}
  }

  function confirmSent() {
    if (!pending || !pending.cust) return;
    var orders = readOrders();
    orders.unshift({
      ref: pending.ref,
      at: new Date().toISOString(),
      items: cartLines().map(function (l) { return { name: L(l.item.name), qty: l.qty }; }),
      total: cartTotal()
    });
    saveOrders(orders);
    doneRef = pending.ref;
    pending = null;
    cart = {}; saveCart(); syncBadges(); renderCart(); renderCartShip();
    try { sessionStorage.removeItem(DKEY); } catch (e) {}
    renderCheckout();
    var zone = $("#handoffZone");
    if (zone) { try { zone.scrollIntoView({ block: "center" }); } catch (e) {} }
  }

  function renderDoneOnly() {
    view.innerHTML = '<div class="wrap page"><div class="page-head"><h1>' + esc(t("doneTitle")) + "</h1></div>" +
      '<div class="handoff done-card"><span class="ok-ic"><svg class="ic"><use href="#i-check"/></svg></span>' +
      "<h3>" + esc(t("doneTitle")) + "</h3><p>" + esc(t("doneText")) + "</p>" +
      '<div class="ref">' + esc(doneRef) + "</div>" +
      '<div class="handoff-actions"><a class="btn btn-olive" href="#/account">' + esc(t("doneOrders")) + "</a>" +
      '<a class="btn btn-ghost" href="#/c/all">' + esc(t("continueShopping")) + "</a></div></div></div>";
  }

  /* ---------- حسابي ---------- */
  function renderAccount() {
    document.title = t("accTitle") + " — Nutréa";
    var orders = readOrders();
    var html = '<div class="wrap page"><div class="page-head"><h1>' + esc(t("accTitle")) + "</h1><p>" + esc(t("accSub")) + "</p></div>";
    if (!orders.length) {
      html += '<div class="empty-state"><p>' + esc(t("accEmpty")) + "</p>" +
        '<a class="btn btn-olive" href="#/c/all">' + esc(t("cartStart")) + "</a></div>";
    } else {
      html += orders.slice(0, 20).map(function (o) {
        var when = "";
        try {
          when = new Date(o.at).toLocaleDateString(lang === "ar" ? "ar-EG" : "en-GB", { day: "numeric", month: "long" });
        } catch (e) {}
        var follow = waLink(t("waOrder") + " " + o.ref);
        return '<div class="ord-card"><div><span class="ord-ref">' + esc(o.ref) + "</span>" +
          '<span class="ord-meta">' + esc(when) + " · " + (o.items || []).length + " " + esc(t("ordItems")) +
          " · " + money(o.total || 0) + "</span>" +
          '<span class="ord-status">' + esc(t("ordStatus")) + "</span></div>" +
          '<a class="ord-follow" href="' + follow + '" target="_blank" rel="noopener">' + esc(t("ordFollow")) +
          '<svg class="ic"><use href="#i-wa"/></svg></a></div>';
      }).join("");
      html += '<button class="btn btn-ghost" type="button" id="clearOrders">' + esc(t("accClear")) + "</button>";
    }
    html += '<div class="note-card"><b>' + esc(t("accLogin")) + "</b> — " + esc(t("accLoginNote")) + "</div>";
    html += '<div class="spacer"></div></div>';
    view.innerHTML = html;
    var cl = $("#clearOrders");
    if (cl) cl.addEventListener("click", function () {
      saveOrders([]); renderAccount();
    });
  }

  /* ---------- الأحداث ---------- */
  function wireStatic() {
    var mb = $("#menuBtn"); if (mb) mb.addEventListener("click", openMenu);
    var cb = $("#cartBtn"); if (cb) cb.addEventListener("click", openCart);
    var tc = $("#tabCart"); if (tc) tc.addEventListener("click", openCart);
    var sb = $("#searchBtn"); if (sb) sb.addEventListener("click", openSearch);
    var ts = $("#tabSearch"); if (ts) ts.addEventListener("click", openSearch);
    var ls = $("#langSwitch"); if (ls) ls.addEventListener("click", toggleLang);
    var hls = $("#hdrLang"); if (hls) hls.addEventListener("click", toggleLang);

    var scrim = $("#scrim"); if (scrim) scrim.addEventListener("click", closeAll);

    $$("[data-close]").forEach(function (b) {
      b.addEventListener("click", function (e) {
        if (b.tagName === "A") { closeAll(); return; }
        e.preventDefault(); closeAll();
      });
    });

    document.addEventListener("click", function (e) {
      var el;
      if ((el = e.target.closest("[data-add]"))) { e.preventDefault(); addToCart(el.getAttribute("data-add"), 1); return; }
      if ((el = e.target.closest("[data-quick]"))) { e.preventDefault(); closeAll(); openQuick(el.getAttribute("data-quick")); return; }
      if ((el = e.target.closest("[data-sort]"))) {
        catState.sort = el.getAttribute("data-sort");
        closeAll();
        renderCategory(catState.slug);
        return;
      }
      if ((el = e.target.closest("[data-inc]"))) { var id = el.getAttribute("data-inc"); setQty(id, (cart[id] || 0) + 1); return; }
      if ((el = e.target.closest("[data-dec]"))) { var id2 = el.getAttribute("data-dec"); setQty(id2, (cart[id2] || 0) - 1); return; }
      if ((el = e.target.closest("[data-del]"))) { setQty(el.getAttribute("data-del"), 0); return; }
      if ((el = e.target.closest("[data-chip]"))) { var q = el.getAttribute("data-chip"); $("#searchInput").value = q; runSearch(q); return; }
      if ((el = e.target.closest("[data-qv-plus]"))) {
        var qv = $("#qvQty"); qv.textContent = Math.min(20, +qv.textContent + 1); return;
      }
      if ((el = e.target.closest("[data-qv-minus]"))) {
        var qv2 = $("#qvQty"); qv2.textContent = Math.max(1, +qv2.textContent - 1); return;
      }
      if ((el = e.target.closest("[data-qv-add]"))) {
        var pid = el.getAttribute("data-qv-add");
        var qn = +($("#qvQty") || {}).textContent || 1;
        addToCart(pid, qn); closeAll(); return;
      }
      if (e.target.closest(".modal") && !e.target.closest(".modal-card")) { closeAll(); }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeAll();
    });

    var ap = $("#applyFilter"); if (ap) ap.addEventListener("click", applyFilter);
    var rf = $("#resetFilter"); if (rf) rf.addEventListener("click", resetFilters);
    ["#rMin", "#rMax"].forEach(function (s) {
      var el = $(s); if (el) el.addEventListener("input", updateRangeUI);
    });

    var si = $("#searchInput");
    if (si) {
      si.addEventListener("input", function () { runSearch(si.value); });
      si.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); runSearch(si.value); } });
    }
    var sc = $("#searchCat"); if (sc) sc.addEventListener("change", function () { runSearch(($("#searchInput") || {}).value); });
    var sg = $("#searchGo"); if (sg) sg.addEventListener("click", function () { runSearch(($("#searchInput") || {}).value); });

    window.addEventListener("hashchange", function () { closeAll(); render(); });
  }

  function openSearch() {
    buildSearch();
    var si = $("#searchInput");
    openLayer($("#searchOverlay"), false);
    setTimeout(function () { if (si) si.focus(); }, 260);
  }

  function toggleLang() {
    lang = lang === "ar" ? "en" : "ar";
    try { localStorage.setItem("nutrea-lang", lang); } catch (e) {}
    closeAll();
    applyLang();
    buildSearch();
    wireWaLinks();
    render();
    renderCart();
  }

  function wireWaLinks() {
    var hello = waLink(t("waHello") + " — " + (lang === "ar" ? "منتج من الموقع" : "a product from the site"));
    ["#waFab", "#menuWa", "#menuWa2", "#ftrWa"].forEach(function (sel) {
      var a = $(sel);
      if (a) { a.setAttribute("href", hello); a.setAttribute("target", "_blank"); a.setAttribute("rel", "noopener"); }
    });
    $$("[data-social]").forEach(function (a) {
      var k = a.getAttribute("data-social");
      var url = D.contact.social[k];
      if (url) { a.setAttribute("href", url); a.setAttribute("target", "_blank"); a.setAttribute("rel", "noopener"); }
    });
  }

  /* ---------- بدء ---------- */
  applyLang();
  buildSearch();
  wireWaLinks();
  wireStatic();
  syncBadges();
  renderCart();
  renderCartShip();
  render();
})();
