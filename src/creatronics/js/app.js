/* creatronics — multi-view + cart + checkout */
(function () {
  const views = {
    home: document.getElementById("view-home"),
    product: document.getElementById("view-product"),
    success: document.getElementById("view-success"),
    shipping: document.getElementById("view-shipping"),
    returns: document.getElementById("view-returns"),
    contact: document.getElementById("view-contact")
  };

  const productGrid = document.getElementById("productGrid");
  const pdpContent = document.getElementById("pdpContent");
  const cartDrawer = document.getElementById("cartDrawer");
  const cartOverlay = document.getElementById("cartOverlay");
  const cartBody = document.getElementById("cartBody");
  const cartFooter = document.getElementById("cartFooter");
  const cartCount = document.getElementById("cartCount");
  const toastEl = document.getElementById("toast");

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    setTimeout(() => toastEl.classList.remove("show"), 2800);
  }

  function showView(name) {
    Object.values(views).forEach(v => v.classList.add("hidden"));
    if (views[name]) views[name].classList.remove("hidden");
    window.scrollTo(0, 0);
  }

  // Navigation
  document.addEventListener("click", e => {
    const nav = e.target.closest("[data-nav]");
    if (nav) {
      e.preventDefault();
      const target = nav.dataset.nav;
      if (target === "home") {
        showView("home");
        // If link has href to a section, scroll there after a tick
        const href = nav.getAttribute("href");
        if (href && href.startsWith("#") && href.length > 1) {
          setTimeout(() => {
            const el = document.querySelector(href);
            if (el) el.scrollIntoView({ behavior: "smooth" });
          }, 50);
        }
      } else if (target === "shipping") showView("shipping");
      else if (target === "returns") showView("returns");
      else if (target === "contact") showView("contact");
    }
  });

  function renderProducts() {
    productGrid.innerHTML = PRODUCTS.map(p => `
      <article class="product-card">
        <div class="thumb" data-product="${p.id}">
          <img src="${p.images[0]}" alt="${p.name}" />
          ${p.badge ? `<span class="badge">${p.badge}</span>` : ""}
        </div>
        <div class="meta">
          <h3 data-product="${p.id}">${p.name}</h3>
          <p class="price">${formatPrice(p.price)} ${p.compareAt ? `<span class="old">${formatPrice(p.compareAt)}</span>` : ""}</p>
          <p class="desc">${p.description}</p>
          <div class="color-options" data-product="${p.id}">
            ${p.colors.map((c, i) => `
              <button class="swatch ${i === 0 ? "active" : ""}" style="background:${c.hex}" data-color="${c.name}" title="${c.name}"></button>
            `).join("")}
          </div>
          ${p.sizes.length > 1 ? `
            <div class="size-options" data-product="${p.id}">
              ${p.sizes.map((s, i) => `<button class="size-btn ${i === 0 ? "active" : ""}" data-size="${s}">${s}</button>`).join("")}
            </div>
          ` : ""}
          <div class="qty-selector" data-product="${p.id}">
            <button class="qty-dec" type="button">−</button>
            <span class="qty-val">1</span>
            <button class="qty-inc" type="button">+</button>
          </div>
          <div class="button-row">
            <button class="btn btn-primary btn-sm add-btn" data-id="${p.id}">Add to cart</button>
            <button class="btn btn-secondary btn-sm buy-now-btn" data-id="${p.id}">Buy now</button>
          </div>
        </div>
      </article>
    `).join("");

    bindProductInteractions();
  }

  function bindProductInteractions() {
    // Color
    document.querySelectorAll(".color-options").forEach(group => {
      group.querySelectorAll(".swatch").forEach(swatch => {
        swatch.addEventListener("click", e => {
          e.stopPropagation();
          group.querySelectorAll(".swatch").forEach(s => s.classList.remove("active"));
          swatch.classList.add("active");
        });
      });
    });
    // Size
    document.querySelectorAll(".size-options").forEach(group => {
      group.querySelectorAll(".size-btn").forEach(btn => {
        btn.addEventListener("click", e => {
          e.stopPropagation();
          group.querySelectorAll(".size-btn").forEach(b => b.classList.remove("active"));
          btn.classList.add("active");
        });
      });
    });
    // Quantity on cards
    document.querySelectorAll(".qty-selector").forEach(group => {
      const val = group.querySelector(".qty-val");
      group.querySelector(".qty-dec").addEventListener("click", e => {
        e.stopPropagation();
        let n = parseInt(val.textContent) || 1;
        if (n > 1) val.textContent = n - 1;
      });
      group.querySelector(".qty-inc").addEventListener("click", e => {
        e.stopPropagation();
        let n = parseInt(val.textContent) || 1;
        val.textContent = n + 1;
      });
    });
    // Product click → detail (only on image and title)
    document.querySelectorAll(".thumb[data-product], h3[data-product]").forEach(el => {
      el.style.cursor = "pointer";
      el.addEventListener("click", () => openProduct(el.dataset.product));
    });
    // Add to cart
    document.querySelectorAll(".add-btn").forEach(btn => {
      btn.addEventListener("click", e => {
        e.stopPropagation();
        const id = btn.dataset.id;
        addFromCard(id);
        toast("Added to cart");
        openCart();
      });
    });
    // Buy now
    document.querySelectorAll(".buy-now-btn").forEach(btn => {
      btn.addEventListener("click", e => {
        e.stopPropagation();
        const id = btn.dataset.id;
        Cart.clear();
        addFromCard(id);
        startCheckout();
      });
    });
  }

  function addFromCard(id) {
    const colorGroup = document.querySelector(`.color-options[data-product="${id}"]`);
    const sizeGroup = document.querySelector(`.size-options[data-product="${id}"]`);
    const qtyGroup = document.querySelector(`.qty-selector[data-product="${id}"]`);
    const color = colorGroup?.querySelector(".swatch.active")?.dataset.color || getProduct(id).colors[0].name;
    const size = sizeGroup?.querySelector(".size-btn.active")?.dataset.size || getProduct(id).sizes[0];
    const qty = parseInt(qtyGroup?.querySelector(".qty-val")?.textContent) || 1;
    Cart.add(id, color, size, qty);
  }

  function openProduct(id) {
    const p = getProduct(id);
    if (!p) return;
    let activeImg = 0;
    let activeColor = 0;
    let activeSize = 0;

    function paint() {
      pdpContent.innerHTML = `
        <div class="pdp-grid">
          <div class="gallery">
            <div class="gallery-main"><img src="${p.images[activeImg]}" alt="${p.name}" /></div>
            <div class="gallery-thumbs">
              ${p.images.map((img, i) => `<button class="${i === activeImg ? "active" : ""}" data-img="${i}"><img src="${img}" alt="" /></button>`).join("")}
            </div>
          </div>
          <div class="pdp-info">
            <button class="back-link" data-nav="home">← Back to shop</button>
            <h1>${p.fullName}</h1>
            <p class="tagline">${p.tagline}</p>
            <div class="pdp-price">${formatPrice(p.price)} ${p.compareAt ? `<span class="old">${formatPrice(p.compareAt)}</span>` : ""}</div>
            <p class="pdp-desc">${p.longDescription}</p>

            <div class="option-group">
              <label>Color — ${p.colors[activeColor].name}</label>
              <div class="swatches">
                ${p.colors.map((c, i) => `<button class="swatch ${i === activeColor ? "active" : ""}" style="background:${c.hex}" data-color="${i}"></button>`).join("")}
              </div>
            </div>

            ${p.sizes.length > 1 ? `
              <div class="option-group">
                <label>Model</label>
                <div class="size-options">
                  ${p.sizes.map((s, i) => `<button class="size-btn ${i === activeSize ? "active" : ""}" data-size="${i}">${s}</button>`).join("")}
                </div>
              </div>
            ` : ""}

            <div class="option-group">
              <label>Quantity</label>
              <div class="qty-selector" id="pdpQty">
                <button class="qty-dec" type="button">−</button>
                <span class="qty-val">1</span>
                <button class="qty-inc" type="button">+</button>
              </div>
            </div>

            <div class="button-row" style="margin-top:20px">
              <button class="btn btn-primary" id="pdpAdd">Add to cart</button>
              <button class="btn btn-secondary" id="pdpBuy">Buy now</button>
            </div>

            <div class="pdp-features">
              ${p.features.map(f => `<div class="feature"><span>✓</span> ${f}</div>`).join("")}
            </div>
          </div>
        </div>
      `;

      pdpContent.querySelectorAll("[data-img]").forEach(btn => {
        btn.onclick = () => { activeImg = +btn.dataset.img; paint(); };
      });
      pdpContent.querySelectorAll("[data-color]").forEach(btn => {
        btn.onclick = () => { activeColor = +btn.dataset.color; paint(); };
      });
      pdpContent.querySelectorAll("[data-size]").forEach(btn => {
        btn.onclick = () => { activeSize = +btn.dataset.size; paint(); };
      });
      const pdpQty = pdpContent.querySelector("#pdpQty");
      if (pdpQty) {
        const val = pdpQty.querySelector(".qty-val");
        pdpQty.querySelector(".qty-dec").onclick = () => {
          let n = parseInt(val.textContent) || 1;
          if (n > 1) val.textContent = n - 1;
        };
        pdpQty.querySelector(".qty-inc").onclick = () => {
          let n = parseInt(val.textContent) || 1;
          val.textContent = n + 1;
        };
      }

      pdpContent.querySelector("#pdpAdd").onclick = () => {
        const qty = parseInt(pdpContent.querySelector("#pdpQty .qty-val")?.textContent) || 1;
        Cart.add(p.id, p.colors[activeColor].name, p.sizes[activeSize], qty);
        toast("Added to cart");
        openCart();
      };
      pdpContent.querySelector("#pdpBuy").onclick = () => {
        const qty = parseInt(pdpContent.querySelector("#pdpQty .qty-val")?.textContent) || 1;
        Cart.clear();
        Cart.add(p.id, p.colors[activeColor].name, p.sizes[activeSize], qty);
        startCheckout();
      };
    }

    paint();
    showView("product");
  }

  function renderCart() {
    const items = Cart.get();
    cartCount.textContent = Cart.count();
    cartCount.classList.toggle("visible", Cart.count() > 0);

    if (!items.length) {
      cartBody.innerHTML = `<div class="cart-empty"><p>Your cart is empty</p></div>`;
      cartFooter.innerHTML = "";
      return;
    }

    cartBody.innerHTML = items.map(item => {
      const p = getProduct(item.productId);
      if (!p) return "";
      const variant = [item.color, item.size].filter(Boolean).join(" · ");
      return `
        <div class="cart-item" data-key="${item.key}">
          <img src="${p.images[0]}" alt="" />
          <div class="cart-item-info">
            <h4>${p.name}</h4>
            <p class="variant">${variant}</p>
            <p class="price">${formatPrice(p.price)}</p>
          </div>
          <div class="qty">
            <button data-action="dec">−</button>
            <span>${item.qty}</span>
            <button data-action="inc">+</button>
            <button class="remove" data-action="remove">Remove</button>
          </div>
        </div>
      `;
    }).join("");

    const sub = Cart.subtotal();
    cartFooter.innerHTML = `
      <div class="subtotal"><span>Subtotal</span><span>${formatPrice(sub)}</span></div>
      <button class="btn btn-primary btn-full" id="checkoutBtn">Checkout</button>
      <p class="note">Secure checkout via Stripe</p>
    `;

    cartBody.querySelectorAll(".cart-item").forEach(el => {
      const key = el.dataset.key;
      el.querySelector('[data-action="inc"]').onclick = () => {
        const item = Cart.get().find(i => i.key === key);
        Cart.update(key, (item?.qty || 1) + 1);
        renderCart();
      };
      el.querySelector('[data-action="dec"]').onclick = () => {
        const item = Cart.get().find(i => i.key === key);
        Cart.update(key, (item?.qty || 1) - 1);
        renderCart();
      };
      el.querySelector('[data-action="remove"]').onclick = () => {
        Cart.remove(key);
        renderCart();
      };
    });

    document.getElementById("checkoutBtn")?.addEventListener("click", startCheckout);
  }

  async function startCheckout() {
    const items = Cart.get();
    if (!items.length) return;

    const btn = document.getElementById("checkoutBtn") || document.querySelector("#pdpBuy");
    if (btn) { btn.textContent = "Redirecting…"; btn.disabled = true; }

    try {
      const res = await fetch("/.netlify/functions/create-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items })
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        toast(data.error || "Checkout failed");
        if (btn) { btn.textContent = "Checkout"; btn.disabled = false; }
      }
    } catch (err) {
      console.error(err);
      toast("Could not start checkout. Check console.");
      if (btn) { btn.textContent = "Checkout"; btn.disabled = false; }
    }
  }

  function openCart() {
    renderCart();
    cartDrawer.classList.add("open");
    cartOverlay.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeCart() {
    cartDrawer.classList.remove("open");
    cartOverlay.classList.remove("open");
    document.body.style.overflow = "";
  }

  document.getElementById("cartBtn").addEventListener("click", openCart);
  document.getElementById("closeCart").addEventListener("click", closeCart);
  cartOverlay.addEventListener("click", closeCart);

  Cart.onChange(renderCart);

  // Success redirect
  if (new URLSearchParams(location.search).get("success") === "true") {
    Cart.clear();
    showView("success");
    history.replaceState({}, "", location.pathname);
  } else {
    showView("home");
  }

  renderProducts();
  renderCart();

  window.addEventListener("scroll", () => {
    document.getElementById("header").classList.toggle("scrolled", window.scrollY > 8);
  });
})();
