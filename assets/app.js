(function () {
  var shop = window.SHOP || { products: [], currency: "ج.م", whatsapp: "" };
  var cur = shop.currency;
  var grid = document.getElementById("productGrid");
  var cartBtn = document.getElementById("cartBtn");
  var cartCount = document.getElementById("cartCount");
  var drawer = document.getElementById("cartDrawer");
  var overlay = document.getElementById("overlay");
  var cartItems = document.getElementById("cartItems");
  var cartTotal = document.getElementById("cartTotal");
  var checkoutBtn = document.getElementById("checkoutBtn");
  var contactBtn = document.getElementById("contactBtn");
  var KEY = "nutrea-cart-v1";


  function money(n) { return n.toLocaleString("ar-EG") + " " + cur; }
  function load() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function save(c) { localStorage.setItem(KEY, JSON.stringify(c)); }
  var cart = load();

  function find(id) {
    for (var i = 0; i < shop.products.length; i++) if (shop.products[i].id === id) return shop.products[i];
    return null;
  }

  function renderProducts() {
    var html = shop.products.map(function (p) {
      return '<article class="card">' +
        '<div class="card-media"><span class="badge">منتج تجريبي</span>' +
        '<img src="' + p.img + '" alt="' + p.name + '" loading="lazy"></div>' +
        '<div class="card-body">' +
        '<h3>' + p.name + '</h3>' +
        '<p class="desc">' + p.desc + '</p>' +
        '<div class="card-foot"><span class="price">' + money(p.price) + '<small>' + p.note + '</small></span>' +
        '<button class="add-btn" data-add="' + p.id + '">أضف للسلة</button></div>' +
        '</div></article>';
    }).join("");
    grid.innerHTML = html;
  }

  function totals() {
    var count = 0, total = 0;
    Object.keys(cart).forEach(function (id) {
      var p = find(id); if (!p) return;
      count += cart[id]; total += p.price * cart[id];
    });
    return { count: count, total: total };
  }

  function renderCart() {
    var t = totals();
    cartCount.textContent = t.count;
    cartTotal.textContent = money(t.total);
    var ids = Object.keys(cart).filter(function (id) { return find(id) && cart[id] > 0; });
    if (!ids.length) {
      cartItems.innerHTML = '<p class="empty">السلة فاضية. اختار منتج وابدأ.</p>';
      checkoutBtn.setAttribute("aria-disabled", "true");
      return;
    }
    checkoutBtn.removeAttribute("aria-disabled");
    cartItems.innerHTML = ids.map(function (id) {
      var p = find(id);
      return '<div class="line">' +
        '<div class="line-thumb"><img src="' + p.img + '" alt=""></div>' +
        '<div class="line-info"><strong>' + p.name + '</strong><span class="lp">' + money(p.price) + '</span>' +
        '<div class="qty"><button data-dec="' + id + '" aria-label="تقليل">−</button>' +
        '<span>' + cart[id] + '</span>' +
        '<button data-inc="' + id + '" aria-label="زيادة">+</button></div></div></div>';
    }).join("");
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

  grid.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-add]");
    if (!btn) return;
    var id = btn.getAttribute("data-add");
    cart[id] = (cart[id] || 0) + 1;
    save(cart); renderCart(); openCart();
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
    var lines = ["طلب من موقع Nutréa:"];
    var total = 0;
    Object.keys(cart).forEach(function (id) {
      var p = find(id); if (!p) return;
      lines.push("• " + p.name + " × " + cart[id] + " = " + money(p.price * cart[id]));
      total += p.price * cart[id];
    });
    if (lines.length === 1) return;
    lines.push("الإجمالي: " + money(total));
    window.open(waLink(lines.join("\n")), "_blank");
  });

  contactBtn.href = waLink("أهلاً، عايز أسأل عن منتجات Nutréa");
  var waNumber = document.getElementById("waNumber");
  if (waNumber) {
    waNumber.href = waLink("أهلاً، عايز أسأل عن منتجات Nutréa");
    waNumber.textContent = "0" + String(shop.whatsapp).replace(/^20/, "");
  }
  document.getElementById("year").textContent = new Date().getFullYear();

  /* لينكات السوشيال: لحد ما اللينكات الحقيقية توصل مش بتعمل تنقل */
  Array.prototype.slice.call(document.querySelectorAll(".social-btn")).forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (a.getAttribute("aria-disabled") === "true") e.preventDefault();
    });
  });

  /* شريط الأقسام: يحدد القسم الظاهر ويحرّك الشريط نفسه */
  var navBar = document.getElementById("sectionNav");
  if (navBar) {
    var navLinks = Array.prototype.slice.call(navBar.querySelectorAll("a"));
    var secIds = ["why", "products", "how", "faq", "contact"];
    var current = "top";
    function setActive(id) {
      if (id === current) return;
      current = id;
      navLinks.forEach(function (a) {
        var on = a.getAttribute("data-sec") === id;
        a.classList.toggle("active", on);
        if (on) {
          var left = a.offsetLeft - (navBar.clientWidth - a.offsetWidth) / 2;
          navBar.scrollTo({ left: left, behavior: "smooth" });
        }
      });
    }
    function onScroll() {
      var y = window.scrollY + 150;
      var cur = "top";
      secIds.forEach(function (id) {
        var el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top + window.scrollY <= y) cur = id;
      });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = "contact";
      setActive(cur);
    }
    navBar.addEventListener("click", function (e) {
      var a = e.target.closest("a");
      if (!a) return;
      setActive(a.getAttribute("data-sec"));
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  renderProducts();
  renderCart();
})();
