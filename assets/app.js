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


  var SHAPES = {
    dropper: function (a, b) {
      return '<rect x="50" y="22" width="20" height="12" rx="3" fill="#33382f"/>' +
        '<rect x="58" y="14" width="4" height="9" rx="2" fill="#33382f"/>' +
        '<rect x="45" y="33" width="30" height="58" rx="11" fill="' + a + '"/>' +
        '<rect x="50" y="52" width="20" height="22" rx="3" fill="#fdfaf2" opacity=".92"/>' +
        '<rect x="53" y="58" width="14" height="2.4" rx="1.2" fill="' + a + '" opacity=".55"/>' +
        '<rect x="53" y="64" width="10" height="2.4" rx="1.2" fill="' + a + '" opacity=".35"/>';
    },
    jar: function (a, b) {
      return '<rect x="31" y="40" width="58" height="14" rx="5" fill="#33382f"/>' +
        '<rect x="35" y="52" width="50" height="40" rx="12" fill="' + a + '"/>' +
        '<rect x="44" y="62" width="32" height="20" rx="3" fill="#fdfaf2" opacity=".92"/>' +
        '<rect x="48" y="68" width="24" height="2.4" rx="1.2" fill="' + a + '" opacity=".55"/>';
    },
    pump: function (a, b) {
      return '<rect x="55" y="14" width="26" height="6" rx="3" fill="#33382f"/>' +
        '<rect x="55" y="18" width="6" height="12" rx="3" fill="#33382f"/>' +
        '<rect x="51" y="29" width="16" height="9" rx="3" fill="#33382f"/>' +
        '<rect x="41" y="36" width="36" height="55" rx="10" fill="' + a + '"/>' +
        '<rect x="47" y="54" width="24" height="22" rx="3" fill="#fdfaf2" opacity=".92"/>' +
        '<rect x="51" y="60" width="16" height="2.4" rx="1.2" fill="' + a + '" opacity=".55"/>';
    },
    bottle: function (a, b) {
      return '<rect x="53" y="18" width="14" height="12" rx="3" fill="#33382f"/>' +
        '<path d="M50 30h20l6 10v47a6 6 0 0 1-6 6H50a6 6 0 0 1-6-6V40z" fill="' + a + '"/>' +
        '<rect x="49" y="54" width="22" height="22" rx="3" fill="#fdfaf2" opacity=".92"/>' +
        '<rect x="53" y="60" width="14" height="2.4" rx="1.2" fill="' + a + '" opacity=".55"/>';
    },
    tube: function (a, b) {
      return '<rect x="52" y="16" width="16" height="10" rx="4" fill="#33382f"/>' +
        '<path d="M47 26h26l4 58a8 8 0 0 1-8 8H51a8 8 0 0 1-8-8z" fill="' + a + '"/>' +
        '<rect x="48" y="52" width="24" height="22" rx="3" fill="#fdfaf2" opacity=".92"/>' +
        '<rect x="52" y="58" width="16" height="2.4" rx="1.2" fill="' + a + '" opacity=".55"/>';
    },
    sun: function (a, b) {
      return '<circle cx="60" cy="58" r="26" fill="' + a + '"/>' +
        '<g stroke="' + a + '" stroke-width="4" stroke-linecap="round">' +
        '<line x1="60" y1="16" x2="60" y2="24"/><line x1="60" y1="92" x2="60" y2="100"/>' +
        '<line x1="18" y1="58" x2="26" y2="58"/><line x1="94" y1="58" x2="102" y2="58"/>' +
        '<line x1="31" y1="29" x2="37" y2="35"/><line x1="83" y1="81" x2="89" y2="87"/>' +
        '<line x1="89" y1="29" x2="83" y2="35"/><line x1="37" y1="81" x2="31" y2="87"/></g>' +
        '<circle cx="60" cy="58" r="12" fill="#fdfaf2" opacity=".9"/>';
    }
  };

  function art(p) {
    var colors = p.colors || ["#3f7d5e", "#dcece0"];
    var shape = SHAPES[p.art] || SHAPES.bottle;
    return '<svg class="art" viewBox="0 0 120 120" role="img" aria-label="' + p.name + '" xmlns="http://www.w3.org/2000/svg">' +
      '<circle cx="60" cy="60" r="46" fill="' + colors[1] + '"/>' +
      shape(colors[0], colors[1]) + '</svg>';
  }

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
        '<div class="card-media"><span class="badge">منتج تجريبي</span>' + art(p) + '</div>' +
        '<div class="card-body">' +
        '<h3>' + p.name + '</h3>' +
        '<p>' + p.desc + '</p>' +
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
        '<div class="line-thumb">' + art(p) + '</div>' +
        '<div class="line-info"><strong>' + p.name + '</strong><span>' + money(p.price) + '</span>' +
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
  document.getElementById("year").textContent = new Date().getFullYear();

  renderProducts();
  renderCart();
})();
