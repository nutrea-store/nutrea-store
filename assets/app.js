(function () {
  var shop = window.SHOP || { products: [], whatsapp: "" };
  var D = window.I18N || { ar: {}, en: {} };
  var LKEY = "nutrea-lang-v1";
  var CKEY = "nutrea-cart-v1";

  var lang = "ar";
  try { var savedLang = localStorage.getItem(LKEY); if (savedLang === "en" || savedLang === "ar") lang = savedLang; } catch (e) {}

  function t(k) {
    var d = D[lang] || D.ar;
    if (d && d[k] !== undefined) return d[k];
    return (D.ar && D.ar[k] !== undefined) ? D.ar[k] : "";
  }
  function isRTL() { return document.documentElement.getAttribute("dir") !== "ltr"; }
  function money(n) {
    return isRTL() ? (n.toLocaleString("ar-EG") + " " + t("currency"))
                   : (t("currency") + " " + n.toLocaleString("en-US"));
  }
  function pname(p) { return isRTL() ? p.name : (p.name_en || p.name); }
  function pdesc(p) { return isRTL() ? p.desc : (p.desc_en || p.desc); }
  function pnote(p) { return isRTL() ? p.note : (p.note_en || p.note); }

  var grid = document.getElementById("productGrid");
  var cartBtn = document.getElementById("cartBtn");
  var cartCount = document.getElementById("cartCount");
  var drawer = document.getElementById("cartDrawer");
  var overlay = document.getElementById("overlay");
  var cartItems = document.getElementById("cartItems");
  var cartTotal = document.getElementById("cartTotal");
  var checkoutBtn = document.getElementById("checkoutBtn");
  var contactBtn = document.getElementById("contactBtn");
  var langBtn = document.getElementById("langBtn");
  var langLabel = document.getElementById("langLabel");

  function load() {
    try { return JSON.parse(localStorage.getItem(CKEY)) || {}; } catch (e) { return {}; }
  }
  function save(c) { try { localStorage.setItem(CKEY, JSON.stringify(c)); } catch (e) {} }
  var cart = load();

  /* ---------- خصم أول طلب: النسبة من window.SHOP.firstOrderPercent (فاضي = مفيش خصم) ----------
     الخصم لصاحب الجهاز مرة واحدة: بعد ما يبعت أول أوردر على واتساب بيتقفل من المتصفح ده. */
  var OKEY = "nutrea-ordered-v1";
  var OFFERS = (window.SHOP && window.SHOP.offers) || {};
  var FO_CFG = (function () {
    var v = OFFERS.firstOrderPercent;
    return (typeof v === "number" && v > 0 && v < 100) ? v : null;
  })();
  var FS_CFG = (typeof OFFERS.freeShippingOver === "number" && OFFERS.freeShippingOver > 0)
    ? OFFERS.freeShippingOver : null;
  function numText(n) { return isRTL() ? Number(n).toLocaleString("ar-EG") : String(n); }
  function shippingFree(subtotal) { return !!(FS_CFG && subtotal >= FS_CFG); }
  function hasOrdered() {
    try { return localStorage.getItem(OKEY) === "1"; } catch (e) { return false; }
  }
  function foPct() { return (!FO_CFG || hasOrdered()) ? null : FO_CFG; }
  function pctText() {
    var v = foPct() || FO_CFG || 0;
    return isRTL() ? Number(v).toLocaleString("ar-EG") : String(v);
  }
  function discountOf(total) {
    var pc = foPct();
    return pc ? Math.round(total * pc / 100) : 0;
  }

  /* ---------- طريقة الدفع المختارة في السلة ---------- */
  var PKEY = "nutrea-pay-v1";
  var payMethod = (function () {
    try { return localStorage.getItem(PKEY) === "insta" ? "insta" : "cash"; } catch (e) { return "cash"; }
  })();
  function savePay(v) { try { localStorage.setItem(PKEY, v); } catch (e) {} }
  function payLabel(m) { return m === "insta" ? t("payInsta") : t("payCash"); }
  function renderPayChoice() {
    var wrap = document.getElementById("payChoice");
    if (!wrap) return;
    Array.prototype.forEach.call(wrap.querySelectorAll("[data-pay]"), function (b) {
      var on = b.getAttribute("data-pay") === payMethod;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function splitKey(key) {
    var parts = String(key).split("::");
    return { id: parts[0], size: parts[1] || null };
  }
  function find(id) {
    var base = splitKey(id).id;
    for (var i = 0; i < shop.products.length; i++) if (shop.products[i].id === base) return shop.products[i];
    return null;
  }
  function sizeLabel(p, size) {
    if (!size || !p || !p.sizes) return "";
    for (var i = 0; i < p.sizes.length; i++) if (p.sizes[i].id === size) return t(p.sizes[i].labelKey);
    return "";
  }
  function lineName(key) {
    var p = find(key); if (!p) return "";
    var lab = sizeLabel(p, splitKey(key).size);
    return lab ? (pname(p) + " · " + lab) : pname(p);
  }

  /* ---------- النصوص الثابتة ---------- */
  function applyStatic() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-html]"), function (el) {
      el.innerHTML = t(el.getAttribute("data-i18n-html"));
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-aria]"), function (el) {
      el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria")));
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-title]"), function (el) {
      el.setAttribute("title", t(el.getAttribute("data-i18n-title")));
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-alt]"), function (el) {
      el.setAttribute("alt", t(el.getAttribute("data-i18n-alt")));
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-ph]"), function (el) {
      el.setAttribute("placeholder", t(el.getAttribute("data-i18n-ph")));
    });
    localizeStepNumbers();
  }
  function localizeStepNumbers() {
    var ar = ["١", "٢", "٣", "٤", "٥", "٦"];
    var en = ["1", "2", "3", "4", "5", "6"];
    Array.prototype.forEach.call(document.querySelectorAll(".steps"), function (ol) {
      Array.prototype.forEach.call(ol.querySelectorAll(".step-n"), function (el, i) {
        el.textContent = isRTL() ? ar[i] : en[i];
      });
    });
  }

  /* ---------- المنتجات ---------- */
  /* المقاس بيتكتب تحت اسم المنتج على طول: اختيار لو فيه أكتر من مقاس،
     أو سطر ثابت لو المنتج مقاس واحد. */
  function sizesBlock(p) {
    var fixed = p.sizeLabelKey ? '<p class="size-fixed">' + t(p.sizeLabelKey) + '</p>' : '';
    if (!p.sizes || !p.sizes.length) return fixed;
    if (p.sizes.length === 1) {
      return fixed + '<p class="size-fixed">' + t(p.sizes[0].labelKey) + '</p>';
    }
    return fixed + '<div class="sizes">' + p.sizes.map(function (sz, i) {
      return '<button type="button" class="size-opt' + (i === 0 ? ' active' : '') + '" data-size-opt="' + p.id + '" data-size="' + sz.id + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '">' + t(sz.labelKey) + '</button>';
    }).join("") + '</div>';
  }
  function firstSize(p) {
    return (p.sizes && p.sizes.length) ? p.sizes[0].id : "";
  }
  function cartKey(p) {
    var sz = firstSize(p);
    return sz ? (p.id + "::" + sz) : p.id;
  }

  function cardHtml(p) {
    return '<article class="card" data-opt-group="' + p.id + '" data-cat="' + (p.cat || "body") + '">' +
      '<div class="card-media" data-open="' + p.id + '" role="button" tabindex="0">' +
      '<img src="' + p.img + '" alt="' + pname(p) + '" loading="lazy"></div>' +
      '<div class="card-body">' +
      '<h3 data-open="' + p.id + '">' + pname(p) + '</h3>' +
      sizesBlock(p) +
      '<p class="desc">' + pdesc(p) + '</p>' +
      '<button class="more" type="button" data-open="' + p.id + '">' + t("moreLabel") + '</button>' +
      '<div class="card-foot"><span class="price">' + (p.price == null ? t("priceSoon") : money(p.price)) +
      (p.note ? '<small>' + pnote(p) + '</small>' : '') + '</span>' +
      '<button class="add-btn" data-add="' + p.id + '" data-size="' + firstSize(p) + '">' + t("addToCart") + '</button></div>' +
      '</div></article>';
  }

  var HERO_ID = "p1";                  // البودي باتر
  var bundlePick = {};                 // المقاس المختار جوه الباندل لكل منتج
  var BUNDLES = [
    { key: "golden", ids: ["p4", "p1", "p3", "p2", "p5", "p6"], img: "assets/img/bundle3.jpg?v=1", titleKey: "bundle0Title", descKey: "bundle0Desc", altKey: "bundle0Alt" },
    { key: "spa",  ids: ["p4", "p1", "p3", "p2"], img: "assets/img/daily-spa-ritual.jpg?v=1",  titleKey: "bundleTitle",  descKey: "bundleDesc",  altKey: "bundleAlt" },
    { key: "glow", ids: ["p5", "p6"],             img: "assets/img/bundle2.jpg?v=1", titleKey: "bundle2Title", descKey: "bundle2Desc", altKey: "bundle2Alt" }
  ];

  function renderProducts() {
    var hero = find(HERO_ID) || shop.products[0];
    var rest = shop.products.filter(function (p) { return p !== hero; });
    grid.innerHTML = rest.map(cardHtml).join("");

    var fw = document.getElementById("featuredProduct");
    if (fw && hero) {
      fw.setAttribute("data-cat", hero.cat || "body");
      fw.innerHTML = '<figure class="featured-media" data-open="' + hero.id + '" role="button" tabindex="0">' +
        '<img src="' + hero.img + '" alt="' + pname(hero) + '" loading="lazy"></figure>' +
        '<div class="featured-body" data-opt-group="' + hero.id + '">' +
        '<p class="eyebrow">' + t("featuredLabel") + '</p>' +
        '<h3>' + pname(hero) + '</h3>' +
        sizesBlock(hero) +
        '<p class="featured-desc">' + pdesc(hero) + '</p>' +
        '<p class="featured-price">' + (hero.price == null ? t("priceSoon") : money(hero.price)) +
        (hero.note ? ' <small>' + pnote(hero) + '</small>' : '') + '</p>' +
        '<div class="featured-actions">' +
        '<button class="btn btn-accent" data-add="' + hero.id + '" data-size="' + firstSize(hero) + '">' + t("addToCart") + '</button>' +
        '<button class="btn btn-line" type="button" data-open="' + hero.id + '">' + t("moreLabel") + '</button>' +
        '</div></div>';
    }

    var bw = document.getElementById("bundles");
    if (bw) {
      bw.innerHTML = BUNDLES.map(function (b, bi) {
        var items = b.ids.map(find).filter(Boolean);
        return '<section class="bundle">' +
          '<div class="bundle-inner">' +
          '<figure class="bundle-media"><img src="' + b.img + '" alt="' + t(b.altKey) + '" loading="lazy"></figure>' +
          '<div class="bundle-body">' +
          '<p class="eyebrow">' + t("bundleEyebrow") + '</p>' +
          '<h3>' + t(b.titleKey) + '</h3>' +
          '<p class="muted">' + t(b.descKey) + '</p>' +
          '<ul class="bundle-list">' + items.map(function (p) {
            var lab = "", pills = "";
            if (p.sizeLabelKey) {
              lab = '<small class="bundle-size">' + t(p.sizeLabelKey) + '</small>';
            }
            if (p.sizes && p.sizes.length === 1 && !p.sizeLabelKey) {
              lab = '<small class="bundle-size">' + t(p.sizes[0].labelKey) + '</small>';
            } else if (p.sizes && p.sizes.length > 1) {
              var chosen = bundlePick[p.id] || p.sizes[0].id;
              pills = '<div class="sizes bundle-sizes" data-bundle-group="' + p.id + '">' +
                p.sizes.map(function (sz) {
                  var on = (sz.id === chosen);
                  return '<button type="button" class="size-opt' + (on ? ' active' : '') + '" data-bundle-opt="' + p.id + '" data-size="' + sz.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' + t(sz.labelKey) + '</button>';
                }).join("") + '</div>';
            }
            return '<li><span class="bundle-name">' + pname(p) + '</span>' + lab + pills + '</li>';
          }).join("") + '</ul>' +
          '<p class="featured-price">' + t("priceSoon") + '</p>' +
          '<button class="btn ' + (bi === 0 ? 'btn-accent' : 'btn-dark') + '" data-bundle="' + b.key + '">' + t("bundleAdd") + '</button>' +
          '</div></div></section>';
      }).join("");
    }
  }

  /* ---------- صفحة المنتج (شيت التفاصيل) ---------- */
  var sheetEl = document.getElementById("productSheet");
  var sheetBody = document.getElementById("sheetBody");
  var sheetTitle = document.getElementById("sheetTitle");
  var sheetOverlay = document.getElementById("sheetOverlay");

  function openSheet(id) {
    var p = find(id); if (!p || !sheetEl) return;
    var det = isRTL() ? (p.detail || p.detail_en) : (p.detail_en || p.detail);
    sheetTitle.textContent = pname(p);
    sheetBody.innerHTML =
      '<div data-opt-group="' + p.id + '">' +
      '<figure class="sheet-media"><img src="' + p.img + '" alt="' + pname(p) + '"></figure>' +
      '<div class="sheet-inner">' +
      sizesBlock(p) +
      '<p class="sheet-short">' + pdesc(p) + '</p>' +
      '<p class="sheet-price">' + (p.price == null ? t("priceSoon") : money(p.price)) + '</p>' +
      (det ? '<div class="sheet-detail">' +
        '<section><h4>' + t("pdFn") + '</h4><p>' + det.fn + '</p></section>' +
        '<section><h4>' + t("pdWhy") + '</h4><p>' + det.why + '</p></section>' +
        '<section><h4>' + t("pdHow") + '</h4><p>' + det.how + '</p></section>' +
        '</div>' : '') +
      '<button class="btn btn-dark btn-block" data-add="' + p.id + '" data-size="' + firstSize(p) + '">' + t("addToCart") + '</button>' +
      '</div></div>';
    sheetEl.classList.add("open");
    sheetEl.setAttribute("aria-hidden", "false");
    if (sheetOverlay) { sheetOverlay.hidden = false; }
    document.body.classList.add("sheet-open");
  }
  function closeSheet() {
    if (!sheetEl) return;
    sheetEl.classList.remove("open");
    sheetEl.setAttribute("aria-hidden", "true");
    if (sheetOverlay) sheetOverlay.hidden = true;
    document.body.classList.remove("sheet-open");
  }
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    var op = e.target.closest("[data-open]");
    if (op) { e.preventDefault(); openSheet(op.getAttribute("data-open")); return; }
    if (e.target === sheetOverlay || e.target.closest("#closeSheet")) { closeSheet(); }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeSheet();
    if ((e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest("[data-open]")) {
      e.preventDefault(); openSheet(e.target.getAttribute("data-open"));
    }
  });

  /* ---------- فلاتر الكتالوج ---------- */
  var CATS = { p1: "body", p2: "body", p3: "body", p4: "body", p5: "face", p6: "face" };
  var currentFilter = "all";
  function applyFilter(cat) {
    currentFilter = cat || "all";
    var fw = document.getElementById("featuredProduct");
    var gridEl = document.getElementById("productGrid");
    var bundlesEl = document.getElementById("bundles");
    var label = document.querySelector(".support-label");
    var showAll = currentFilter === "all";
    var showBundles = showAll || currentFilter === "bundles";
    if (bundlesEl) bundlesEl.hidden = !showBundles;
    if (gridEl) gridEl.hidden = currentFilter === "bundles";
    if (label) label.hidden = currentFilter === "bundles";
    if (fw) fw.hidden = !(showAll || currentFilter === "body");
    if (gridEl) {
      Array.prototype.forEach.call(gridEl.querySelectorAll(".card"), function (c) {
        var pid = c.getAttribute("data-opt-group");
        var cat2 = CATS[pid] || "body";
        c.hidden = !(showAll || cat2 === currentFilter);
      });
    }
    Array.prototype.forEach.call(document.querySelectorAll("#catalogFilters .chip"), function (b) {
      var on = b.getAttribute("data-filter") === currentFilter;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    var chip = e.target.closest("#catalogFilters .chip");
    if (!chip) return;
    applyFilter(chip.getAttribute("data-filter"));
  });

  /* ---------- السلة ---------- */
  function totals() {
    var count = 0, total = 0;
    Object.keys(cart).forEach(function (id) {
      var p = find(id); if (!p) return;
      count += cart[id];
      if (p.price != null) total += p.price * cart[id];
    });
    var discount = discountOf(total);
    return { count: count, total: total, discount: discount, net: total - discount, freeShip: shippingFree(total) };
  }
  function renderCart() {
    renderPayChoice();
    var tt = totals();
    cartCount.textContent = isRTL() ? tt.count.toLocaleString("ar-EG") : String(tt.count);
    cartCount.hidden = (tt.count === 0);
    if (cartBtn) cartBtn.classList.toggle("has-items", tt.count > 0);
    var showDisc = !!(foPct() && tt.total > 0 && tt.count > 0);
    var subRow = document.getElementById("subtotalRow");
    var dRow = document.getElementById("discountRow");
    if (subRow) subRow.hidden = !showDisc;
    if (dRow) dRow.hidden = !showDisc;
    if (showDisc) {
      document.getElementById("cartSubtotal").textContent = money(tt.total);
      document.getElementById("discountLabel").textContent = t("discountLabel").replace("{p}", pctText());
      document.getElementById("discountAmount").textContent = "−" + money(tt.discount);
    }
    var shipRow = document.getElementById("shippingRow");
    var showShip = !!(FS_CFG && tt.total > 0 && tt.count > 0);
    if (shipRow) shipRow.hidden = !showShip;
    if (showShip) {
      document.getElementById("cartShippingVal").textContent = tt.freeShip ? t("shipFree") : t("shipTbd");
    }
    cartTotal.textContent = tt.count === 0 ? "—" : (tt.total > 0 ? money(tt.net) : t("priceTba"));
    var ids = Object.keys(cart).filter(function (id) { return find(id) && cart[id] > 0; });
    if (!ids.length) {
      cartItems.innerHTML = '<p class="empty">' + t("cartEmpty") + '</p>';
      checkoutBtn.setAttribute("aria-disabled", "true");
      setFormVisible(false);
      updateInsta();
      return;
    }
    checkoutBtn.removeAttribute("aria-disabled");
    setFormVisible(true);
    if (cartItems) cartItems.hidden = false;
    cartItems.innerHTML = ids.map(function (id) {
      var p = find(id);
      return '<div class="line">' +
        '<div class="line-thumb"><img src="' + p.img + '" alt=""></div>' +
        '<div class="line-info"><strong>' + lineName(id) + '</strong><span class="lp">' + (p.price == null ? t("priceSoon") : money(p.price)) + '</span>' +
        '<div class="qty"><button data-dec="' + id + '" aria-label="' + t("dec") + '">−</button>' +
        '<span>' + (isRTL() ? cart[id].toLocaleString("ar-EG") : cart[id]) + '</span>' +
        '<button data-inc="' + id + '" aria-label="' + t("inc") + '">+</button></div>' +
        (p.price == null ? '' : '<span class="line-total">' + t("lineTotal") + money(p.price * cart[id]) + '</span>') +
        '</div></div>';
    }).join("");
    updateInsta();
  }

  function openCart() {
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
    overlay.hidden = false;
  }
  function closeCart() {
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
    overlay.hidden = true;
  }

  function waLink(text) {
    return "https://wa.me/" + shop.whatsapp + "?text=" + encodeURIComponent(text);
  }

  /* ---------- إنستاباي: خيار الدفع التاني بعد الكاش ---------- */
  var INSTA = "01099558025";

  function orderLines(method) {
    var m = method || payMethod;
    var lines = [t("orderIntro")];
    var total = 0;
    Object.keys(cart).forEach(function (id) {
      var p = find(id); if (!p) return;
      var q = isRTL() ? cart[id].toLocaleString("ar-EG") : cart[id];
      lines.push("• " + lineName(id) + " × " + q + (p.price != null ? " = " + money(p.price * cart[id]) : ""));
      if (p.price != null) total += p.price * cart[id];
    });
    if (lines.length === 1) return null;
    if (foPct() && total > 0) {
      var disc = discountOf(total);
      lines.push(t("orderSubtotal") + money(total));
      lines.push(t("orderDiscount").replace("{p}", pctText()) + money(disc));
      lines.push(t("orderTotal") + money(total - disc));
    } else {
      lines.push(total > 0 ? (t("orderTotal") + money(total)) : t("priceNote"));
    }
    if (FS_CFG && total > 0) {
      lines.push(t("orderShipping") + (shippingFree(total) ? t("shipFree") : t("shipTbd")));
    }
    lines.push(t("payMethodLine") + payLabel(m));
    return lines;
  }
  function instaMessage() {
    var lines = orderLines("insta");
    if (!lines) return t("instaAlone").replace("{num}", INSTA);
    lines.push(t("instaLine").replace("{num}", INSTA));
    return lines.join("\n");
  }
  function updateInsta() {
    var href = waLink(instaMessage());
    Array.prototype.forEach.call(document.querySelectorAll("[data-insta-wa]"), function (a) {
      a.href = href;
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-insta-num]"), function (el) {
      el.textContent = INSTA;
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-copy]"), function (el) {
      el.setAttribute("data-copy", INSTA);
    });
  }
  function copyText(txt, btn) {
    var ok = false;
    function done() {
      if (ok) return;
      ok = true;
      btn.textContent = t("payCopied");
      setTimeout(function () { btn.textContent = t("payCopy"); }, 1800);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try { navigator.clipboard.writeText(txt).then(done, fallback); } catch (e) { fallback(); }
      setTimeout(function () { if (!ok) fallback(); }, 700);
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = txt;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      done();
    }
  }
  document.addEventListener("click", function (e) {
    var pb = e.target.closest ? e.target.closest("[data-pay]") : null;
    if (pb) {
      e.preventDefault();
      payMethod = pb.getAttribute("data-pay") === "insta" ? "insta" : "cash";
      savePay(payMethod);
      renderPayChoice();
      updateInsta();
      return;
    }
    var b = e.target.closest ? e.target.closest("[data-copy]") : null;
    if (!b) return;
    e.preventDefault();
    copyText(b.getAttribute("data-copy"), b);
  });

  function updateContact() {
    var href = waLink(t("waHello"));
    if (contactBtn) contactBtn.href = href;
    Array.prototype.forEach.call(document.querySelectorAll("[data-wa-order]"), function (a) { a.href = href; });
    var waNumber = document.getElementById("waNumber");
    if (waNumber) {
      waNumber.href = href;
      waNumber.textContent = "0" + String(shop.whatsapp).replace(/^20/, "");
    }
  }

  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    var bopt = e.target.closest("[data-bundle-opt]");
    if (bopt) {
      var bgrp = bopt.closest("[data-bundle-group]");
      bundlePick[bopt.getAttribute("data-bundle-opt")] = bopt.getAttribute("data-size");
      if (bgrp) {
        Array.prototype.forEach.call(bgrp.querySelectorAll("[data-bundle-opt]"), function (o) {
          o.classList.toggle("active", o === bopt);
          o.setAttribute("aria-pressed", o === bopt ? "true" : "false");
        });
      }
      return;
    }
    var opt = e.target.closest("[data-size-opt]");
    if (opt) {
      var grp = opt.closest("[data-opt-group]") || opt.closest(".card");
      if (grp) {
        Array.prototype.forEach.call(grp.querySelectorAll("[data-size-opt]"), function (o) {
          o.classList.toggle("active", o === opt);
          o.setAttribute("aria-pressed", o === opt ? "true" : "false");
        });
        var addBtn = grp.querySelector("[data-add]");
        if (addBtn) addBtn.setAttribute("data-size", opt.getAttribute("data-size"));
      }
      return;
    }
    var btn = e.target.closest("[data-add]");
    if (btn) {
      var pid = btn.getAttribute("data-add");
      var size = btn.getAttribute("data-size");
      var id = size ? (pid + "::" + size) : pid;
      cart[id] = (cart[id] || 0) + 1;
      save(cart); renderCart(); openCart();
      return;
    }
    var bun = e.target.closest("[data-bundle]");
    if (bun) {
      var bk = bun.getAttribute("data-bundle");
      var bundle = BUNDLES.filter(function (b) { return b.key === bk; })[0];
      (bundle ? bundle.ids : []).forEach(function (bid) {
        var bp = find(bid); if (!bp) return;
        var key = (bp.sizes && bp.sizes.length > 1)
          ? (bid + "::" + (bundlePick[bid] || bp.sizes[0].id))
          : cartKey(bp);
        cart[key] = (cart[key] || 0) + 1;
      });
      save(cart); renderCart(); openCart();
    }
  });

  cartItems.addEventListener("click", function (e) {
    var inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]");
    if (inc) { var i = inc.getAttribute("data-inc"); cart[i] = (cart[i] || 0) + 1; }
    if (dec) { var d = dec.getAttribute("data-dec"); cart[d] = (cart[d] || 0) - 1; if (cart[d] <= 0) delete cart[d]; }
    if (inc || dec) { save(cart); renderCart(); }
  });

  cartBtn.addEventListener("click", openCart);
  document.getElementById("closeCart").addEventListener("click", closeCart);
  overlay.addEventListener("click", closeCart);

  checkoutBtn.addEventListener("click", function (e) {
    e.preventDefault();
    submitOrder();
  });

  /* ===================== أوردر منظم: فورم + رقم أوردر + طلباتي ===================== */
  var GOVS = [
    ["القاهرة", "Cairo"], ["الجيزة", "Giza"], ["الإسكندرية", "Alexandria"],
    ["القليوبية", "Qalyubia"], ["الدقهلية", "Dakahlia"], ["الشرقية", "Sharqia"],
    ["الغربية", "Gharbia"], ["المنوفية", "Monufia"], ["البحيرة", "Beheira"],
    ["كفر الشيخ", "Kafr El Sheikh"], ["دمياط", "Damietta"], ["بورسعيد", "Port Said"],
    ["الإسماعيلية", "Ismailia"], ["السويس", "Suez"], ["شمال سيناء", "North Sinai"],
    ["جنوب سيناء", "South Sinai"], ["الفيوم", "Fayoum"], ["بني سويف", "Beni Suef"],
    ["المنيا", "Minya"], ["أسيوط", "Asyut"], ["سوهاج", "Sohag"],
    ["قنا", "Qena"], ["الأقصر", "Luxor"], ["أسوان", "Aswan"],
    ["البحر الأحمر", "Red Sea"], ["الوادي الجديد", "New Valley"], ["مطروح", "Matrouh"]
  ];
  var DKEY = "nutrea-order-draft-v1";
  var ORDERS_KEY = "nutrea-orders-v1";
  var SEQ_KEY = "nutrea-order-seq-v1";
  var orderForm = document.getElementById("orderForm");
  var orderDone = document.getElementById("orderDone");
  var orderPending = document.getElementById("orderPending");
  var myOrdersBox = document.getElementById("myOrders");
  var myOrdersList = document.getElementById("myOrdersList");
  var lastOrder = null;

  function el(id) { return document.getElementById(id); }
  function setFormVisible(on) { if (orderForm) orderForm.hidden = !on; }
  function pad4(n) { var s = String(n); while (s.length < 4) s = "0" + s; return s; }

  function normPhone(v) {
    var d = String(v || "").replace(/[^\d]/g, "");
    if (d.indexOf("0020") === 0) d = d.slice(4);
    else if (d.indexOf("20") === 0 && d.length >= 12) d = d.slice(2);
    if (d.length === 10 && d.charAt(0) === "1") d = "0" + d;
    return d;
  }
  function validPhone(d) { return /^01[0125][0-9]{8}$/.test(d); }

  function renderGovs() {
    var sel = el("f_gov");
    if (!sel) return;
    var keep = sel.value;
    sel.innerHTML = '<option value="">' + t("fGovPh") + '</option>' + GOVS.map(function (g) {
      var lab = isRTL() ? g[0] : g[1];
      return '<option value="' + g[0] + '">' + lab + '</option>';
    }).join("");
    if (keep) sel.value = keep;
  }

  function readDraft() { try { return JSON.parse(sessionStorage.getItem(DKEY)) || {}; } catch (e) { return {}; } }
  function saveDraft() {
    var d = {};
    ["name", "phone", "gov", "address", "note"].forEach(function (k) {
      var f = el("f_" + k); if (f) d[k] = f.value;
    });
    try { sessionStorage.setItem(DKEY, JSON.stringify(d)); } catch (e) {}
  }
  var draftRestored = false;
  function restoreDraft() {
    if (draftRestored) return;
    var d = readDraft();
    ["name", "phone", "gov", "address", "note"].forEach(function (k) {
      var f = el("f_" + k); if (f && d[k]) f.value = d[k];
    });
    draftRestored = true;
  }

  function readOrders() {
    try { var a = JSON.parse(localStorage.getItem(ORDERS_KEY)); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function saveOrders(a) { try { localStorage.setItem(ORDERS_KEY, JSON.stringify(a)); } catch (e) {} }
  function nextRef() {
    var d = new Date();
    function p2(n) { return (n < 10 ? "0" : "") + n; }
    return "NT-" + String(d.getFullYear()).slice(2) + p2(d.getMonth() + 1) + p2(d.getDate()) +
      "-" + p2(d.getHours()) + p2(d.getMinutes());
  }
  function cartSignature() {
    return Object.keys(cart).sort().map(function (k) { return k + "x" + cart[k]; }).join("|");
  }

  function orderItems() {
    var out = [];
    Object.keys(cart).forEach(function (id) {
      var p = find(id); if (!p || !cart[id]) return;
      var unit = (p.price == null ? null : p.price);
      out.push({ key: id, name: lineName(id), qty: cart[id], unit: unit, line: (unit == null ? null : unit * cart[id]) });
    });
    return out;
  }
  function summaryTotals() {
    var items = orderItems(), sub = 0, priced = false;
    items.forEach(function (it) { if (it.line != null) { sub += it.line; priced = true; } });
    var disc = priced ? discountOf(sub) : 0;
    var net = sub - disc;
    var freeShip = !!(priced && FS_CFG && sub >= FS_CFG);
    var fee = null;
    if (priced) {
      if (freeShip) fee = 0;
      else if (typeof OFFERS.shippingFee === "number") fee = OFFERS.shippingFee;
    }
    var total = (priced && fee != null) ? net + fee : null;
    return { items: items, sub: sub, priced: priced, disc: disc, net: net, freeShip: freeShip, fee: fee, total: total };
  }
  function shippingText(s) {
    if (!s.priced) return t("shipTbd");
    if (s.freeShip) return t("shipFree");
    return s.fee == null ? t("shipTbd") : money(s.fee);
  }

  function orderMessage(ref, cust, method) {
    var s = summaryTotals();
    var L = [];
    L.push(t("msgTitle"));
    L.push(t("msgRef") + ref);
    L.push("");
    s.items.forEach(function (it) {
      L.push(numText(it.qty) + " × " + it.name + " — " + (it.unit == null ? t("priceSoon") : money(it.line)));
    });
    L.push("");
    L.push(t("orderSubtotal") + (s.priced ? money(s.sub) : t("priceTba")));
    if (s.priced && foPct()) L.push(t("orderDiscount").replace("{p}", pctText()) + money(s.disc));
    L.push(t("orderShipping") + shippingText(s));
    L.push(t("orderTotal") + (s.total != null ? money(s.total) : t("priceTba")));
    L.push("");
    L.push(t("msgName") + cust.name);
    L.push(t("msgPhone") + cust.phone);
    L.push(t("msgGov") + cust.gov);
    L.push(t("msgAddr") + cust.address);
    if (cust.note) L.push(t("msgNote") + cust.note);
    L.push(t("payMethodLine") + payLabel(method));
    return L.join("\n");
  }

  function showErr(k, msg) {
    var e = el("err_" + k), f = el("f_" + k);
    if (e) { e.textContent = msg || ""; e.hidden = !msg; }
    if (f && f.parentNode) f.parentNode.classList.toggle("invalid", !!msg);
  }
  function collectCustomer() {
    var name = (el("f_name").value || "").trim();
    var phone = normPhone(el("f_phone").value);
    var gov = el("f_gov").value || "";
    var address = (el("f_address").value || "").trim();
    var note = (el("f_note").value || "").trim();
    var ok = true;
    showErr("name", name.length < 2 ? t("errName") : ""); if (name.length < 2) ok = false;
    showErr("phone", validPhone(phone) ? "" : t("errPhone")); if (!validPhone(phone)) ok = false;
    showErr("gov", gov ? "" : t("errGov")); if (!gov) ok = false;
    showErr("address", address.length < 6 ? t("errAddress") : ""); if (address.length < 6) ok = false;
    if (!ok) return null;
    el("f_phone").value = phone;
    return { name: name, phone: phone, gov: gov, address: address, note: note };
  }

  function showPending(ref, text) {
    if (orderPending) {
      el("pendingRef").textContent = ref;
      var re = el("reopenWa");
      if (re) re.href = waLink(text);
      orderPending.hidden = false;
      if (orderDone) orderDone.hidden = true;
      try { orderPending.scrollIntoView({ block: "nearest" }); } catch (e) {}
    }
  }
  function showDone(ref) {
    if (!orderDone) return;
    el("orderRef").textContent = ref;
    orderDone.hidden = false;
    if (orderPending) orderPending.hidden = true;
    try { orderDone.scrollIntoView({ block: "nearest" }); } catch (e) {}
  }
  function clearForm() {
    ["name", "phone", "gov", "address", "note"].forEach(function (k) {
      var f = el("f_" + k); if (f) { f.value = ""; showErr(k, ""); }
    });
    draftRestored = true;
    try { sessionStorage.removeItem(DKEY); } catch (e) {}
  }

  function renderOrders() {
    if (!myOrdersBox || !myOrdersList) return;
    var list = readOrders();
    if (!list.length) { myOrdersBox.hidden = true; myOrdersList.innerHTML = ""; return; }
    myOrdersBox.hidden = false;
    myOrdersList.innerHTML = list.slice(0, 8).map(function (o) {
      var d = "";
      try { d = new Date(o.at).toLocaleDateString(isRTL() ? "ar-EG" : "en-GB", { day: "numeric", month: "long" }); } catch (e) {}
      var n = (o.items || []).length;
      var amount = (o.total != null) ? money(o.total) : t("priceTba");
      var ping = waLink(t("msgFollowUp") + o.ref);
      return '<div class="ord"><div class="ord-main"><span class="ord-ref">' + o.ref + '</span>' +
        '<span class="ord-meta">' + d + ' · ' + numText(n) + " " + t("ordItems") + ' · ' + amount + '</span>' +
        '<span class="ord-status">' + t("ordStatusSent") + '</span></div>' +
        '<div class="ord-side"><a href="' + ping + '" target="_blank" rel="noopener">' + t("ordFollowUp") + '</a></div></div>';
    }).join("");
  }

  var pending = null;   // { ref, sig, text, cust } — في الذاكرة بس، مش بيتخزن
  function submitOrder() {
    if (!Object.keys(cart).length) return;
    var cust = collectCustomer();
    if (!cust) {
      var bad = orderForm && orderForm.querySelector(".field.invalid input, .field.invalid select, .field.invalid textarea");
      if (bad) { try { bad.focus({ preventScroll: true }); bad.scrollIntoView({ block: "center" }); } catch (e) {} }
      return;
    }
    var sig = cartSignature();
    if (!pending || pending.sig !== sig) pending = { ref: nextRef(), sig: sig };
    var text = orderMessage(pending.ref, cust, payMethod);
    pending.text = text; pending.cust = cust;
    window.open(waLink(text), "_blank");
    showPending(pending.ref, text);
  }

  function confirmSent() {
    if (!pending || !pending.cust) return;
    var s = summaryTotals();
    var orders = readOrders();
    orders.unshift({
      ref: pending.ref, at: new Date().toISOString(), status: "sent",
      items: s.items.map(function (it) { return { name: it.name, qty: it.qty }; }),
      total: s.total
    });
    saveOrders(orders);
    try { localStorage.setItem(OKEY, "1"); } catch (e) {}
    var ref = pending.ref;
    pending = null;
    cart = {}; save(cart);
    clearForm();
    renderCart(); renderOrders(); renderBar();
    showDone(ref);
  }

  if (orderForm) {
    orderForm.addEventListener("input", saveDraft);
    orderForm.addEventListener("change", saveDraft);
    orderForm.addEventListener("submit", function (e) { e.preventDefault(); submitOrder(); });
  }
  var confirmBtn = el("confirmSent");
  if (confirmBtn) confirmBtn.addEventListener("click", confirmSent);
  var clearSavedBtn = el("clearSaved");
  if (clearSavedBtn) {
    clearSavedBtn.addEventListener("click", function () {
      try { localStorage.removeItem(ORDERS_KEY); localStorage.removeItem(SEQ_KEY); } catch (e) {}
      renderOrders();
    });
  }
  var copyRefBtn = el("copyRef");
  if (copyRefBtn) {
    copyRefBtn.addEventListener("click", function () {
      var ref = el("orderRef").textContent || "";
      function done() { copyRefBtn.textContent = t("orderCopied"); setTimeout(function () { copyRefBtn.textContent = t("orderCopy"); }, 1600); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ref).then(done, done);
      else done();
    });
  }

  /* ---------- شريط الإعلان: رسالتين بيتبدلوا ---------- */
  var barTimer = null;
  function renderBar() {
    var msgEl = document.getElementById("barMsg");
    if (!msgEl) return;
    var bar = document.querySelector(".demo-bar");
    if (barTimer) { clearInterval(barTimer); barTimer = null; }
    var msgs = [];
    if (foPct()) msgs.push(t("discountBar").replace("{p}", pctText()));
    if (FS_CFG) msgs.push(t("freeShipBar").replace("{n}", numText(FS_CFG)));
    if (!msgs.length) msgs.push(t("demoBar"));
    msgs = msgs.filter(function (m) { return (m || "").trim(); });
    if (!msgs.length) return;
    if (msgs.length < 2) {
      if (bar) bar.classList.remove("has-rotate");
      msgEl.textContent = msgs[0];
      return;
    }
    if (bar) bar.classList.add("has-rotate");
    var i = 0;
    msgEl.textContent = msgs[0];
    barTimer = setInterval(function () {
      i = (i + 1) % msgs.length;
      msgEl.classList.add("fade");
      setTimeout(function () {
        msgEl.textContent = msgs[i];
        msgEl.classList.remove("fade");
      }, 260);
    }, 6000);
  }

  /* ---------- كارت الترحيب: بيظهر أول زيارة بس ---------- */
  var WKEY = "nutrea-welcome-v1";
  var welcomeEl = document.getElementById("welcomeCard");
  var welcomeShown = false;
  try { localStorage.removeItem(WKEY); } catch (e) {}
  function welcomeSeen() {
    try { return sessionStorage.getItem(WKEY) === "1"; } catch (e) { return false; }
  }
  function markWelcome() { try { sessionStorage.setItem(WKEY, "1"); } catch (e) {} }
  function hideWelcome() {
    if (!welcomeEl || welcomeEl.hidden) return;
    welcomeEl.classList.remove("show");
    markWelcome();
    setTimeout(function () { welcomeEl.hidden = true; }, 340);
  }
  function renderWelcome() {
    if (!welcomeEl) return;
    var msgs = [];
    if (foPct()) msgs.push(t("discountBar").replace("{p}", pctText()));
    if (FS_CFG) msgs.push(t("freeShipBar").replace("{n}", numText(FS_CFG)));
    var l1 = document.getElementById("welcomeLine1");
    var l2 = document.getElementById("welcomeLine2");
    if (!msgs.length || welcomeSeen()) { welcomeEl.hidden = true; return; }
    l1.textContent = msgs[0];
    l2.textContent = msgs[1] || "";
    l2.hidden = !msgs[1];
    if (welcomeShown) { welcomeEl.classList.add("show"); return; }
    welcomeShown = true;
    welcomeEl.hidden = false;
    setTimeout(function () {
      if (!welcomeEl.hidden) welcomeEl.classList.add("show");
    }, 900);
  }
  if (welcomeEl) {
    var wClose = document.getElementById("welcomeClose");
    if (wClose) wClose.addEventListener("click", function (e) { e.preventDefault(); hideWelcome(); });
    var wCta = document.getElementById("welcomeCta");
    if (wCta) wCta.addEventListener("click", function (e) {
      e.preventDefault();
      hideWelcome();
      var prod = document.getElementById("products");
      if (prod) prod.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
    });
    document.addEventListener("click", function (e) {
      if (welcomeEl.hidden) return;
      if (welcomeEl.contains(e.target)) return;
      hideWelcome();
    });
  }

  document.getElementById("year").textContent = new Date().getFullYear();

  /* لينكات السوشيال: لحد ما اللينكات الحقيقية توصل مش بتعمل تنقل */
  Array.prototype.slice.call(document.querySelectorAll(".social-btn")).forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (a.getAttribute("aria-disabled") === "true") e.preventDefault();
    });
  });

  /* ================= pager: كل قسم صفحة، بتتقلب بالعرض ================= */
  var pager = document.getElementById("home");
  var panels = Array.prototype.slice.call(pager.querySelectorAll(".panel"));
  var navBar = document.getElementById("sectionNav");
  var navLinks = navBar ? Array.prototype.slice.call(navBar.querySelectorAll("a")) : [];
  var dotsWrap = document.getElementById("pagerDots");
  var dots = [];
  var current = -1;

  function indexOfId(id) {
    for (var i = 0; i < panels.length; i++) if (panels[i].id === id) return i;
    return -1;
  }
  function labelFor(p) {
    for (var i = 0; i < navLinks.length; i++) {
      if (navLinks[i].getAttribute("data-sec") === p.id) return navLinks[i].textContent.replace(/\s+/g, " ").trim();
    }
    return p.id;
  }
  function labelDots() {
    dots.forEach(function (d, i) {
      d.setAttribute("aria-label", t("goTo") + " " + labelFor(panels[i]));
    });
  }
  if (dotsWrap) {
    panels.forEach(function (p, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "dot";
      b.addEventListener("click", function () { goTo(i); });
      dotsWrap.appendChild(b);
      dots.push(b);
    });
  }
  function centerPill(a) {
    if (!navBar) return;
    if (isRTL()) {
      var left = a.offsetLeft - (navBar.clientWidth - a.offsetWidth) / 2;
      navBar.scrollTo({ left: left, behavior: "smooth" });
    } else {
      var nr = navBar.getBoundingClientRect(), ar = a.getBoundingClientRect();
      var delta = (ar.left - nr.left) - (nr.width - ar.width) / 2;
      navBar.scrollTo({ left: navBar.scrollLeft + delta, behavior: "smooth" });
    }
  }
  function setActive(i) {
    if (i === current || !panels[i]) return;
    if (current > -1 && panels[current]) panels[current].scrollTop = 0;
    current = i;
    var id = panels[i].id;
    navLinks.forEach(function (a) {
      var on = a.getAttribute("data-sec") === id;
      a.classList.toggle("active", on);
      if (on) centerPill(a);
    });
    dots.forEach(function (d, k) {
      d.classList.toggle("active", k === i);
      if (k === i) d.setAttribute("aria-current", "true"); else d.removeAttribute("aria-current");
    });
    panels.forEach(function (p, k) { p.classList.toggle("is-active", k === i); });
  }
  function activeIndex() {
    var w = pager.clientWidth || 1;
    var i = Math.round(Math.abs(pager.scrollLeft) / w);
    if (i < 0) i = 0;
    if (i > panels.length - 1) i = panels.length - 1;
    return i;
  }
  function goTo(i) {
    if (i < 0 || i >= panels.length) return;
    panels[i].scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
  }

  var tick = false;
  pager.addEventListener("scroll", function () {
    if (tick) return;
    tick = true;
    requestAnimationFrame(function () { tick = false; setActive(activeIndex()); });
  }, { passive: true });

  document.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var target = a.getAttribute("href").slice(1);
    var i = indexOfId(target);
    if (i > -1) { e.preventDefault(); goTo(i); return; }
    // هدف جوه سيكشن (زي الباكدجات): نروح للسيكشن الأول وبعدها ننزل للبلوك
    var el = document.getElementById(target);
    if (!el) return;
    var owner = el.closest ? el.closest(".panel") : null;
    var oi = owner ? indexOfId(owner.id) : -1;
    if (oi < 0) return;
    e.preventDefault();
    goTo(oi);
    setTimeout(function () {
      var top = el.getBoundingClientRect().top - owner.getBoundingClientRect().top + owner.scrollTop - 16;
      owner.scrollTo({ top: top, behavior: "smooth" });
    }, 420);
  });

  document.addEventListener("keydown", function (e) {
    var step;
    if (e.key === "ArrowRight") step = isRTL() ? -1 : 1;
    else if (e.key === "ArrowLeft") step = isRTL() ? 1 : -1;
    else return;
    var base = current < 0 ? 0 : current;
    goTo(Math.max(0, Math.min(panels.length - 1, base + step)));
  });

  window.addEventListener("resize", function () {
    var i = current < 0 ? 0 : current;
    if (panels[i]) panels[i].scrollIntoView({ behavior: "auto", inline: "start", block: "nearest" });
  });

  /* ================= اللغة ================= */
  function setLang(l) {
    lang = (l === "en") ? "en" : "ar";
    try { localStorage.setItem(LKEY, lang); } catch (e) {}
    var h = document.documentElement;
    h.setAttribute("lang", lang);
    h.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    document.title = t("pageTitle");
    var md = document.querySelector('meta[name="description"]');
    if (md) md.setAttribute("content", t("metaDesc"));
    applyStatic();
    if (langLabel) langLabel.textContent = t("langLabel");
    if (langBtn) langBtn.setAttribute("aria-label", t("langAria"));
    renderBar();
    renderWelcome();
    renderProducts();
    renderCart();
    renderGovs();
    restoreDraft();
    renderOrders();
    updateContact();
    updateInsta();
    labelDots();
    var i = current < 0 ? 0 : current;
    requestAnimationFrame(function () {
      if (panels[i]) panels[i].scrollIntoView({ behavior: "auto", inline: "start", block: "nearest" });
      navLinks.forEach(function (a) { if (a.classList.contains("active")) centerPill(a); });
    });
  }
  if (langBtn) {
    langBtn.addEventListener("click", function () { setLang(isRTL() ? "en" : "ar"); });
  }

  pager.classList.add("js-ready");
  setLang(lang);
  setActive(0);
})();
