/* Simple persistent cart */
const Cart = {
  key: "creatronics_cart",
  get() {
    try { return JSON.parse(localStorage.getItem(this.key)) || []; }
    catch { return []; }
  },
  save(items) {
    localStorage.setItem(this.key, JSON.stringify(items));
    this.notify();
  },
  add(productId, color, size, qty = 1) {
    const items = this.get();
    const key = `${productId}__${color}__${size || ""}`;
    const existing = items.find(i => i.key === key);
    if (existing) existing.qty += qty;
    else items.push({ key, productId, color, size, qty });
    this.save(items);
  },
  update(key, qty) {
    let items = this.get();
    if (qty <= 0) items = items.filter(i => i.key !== key);
    else {
      const item = items.find(i => i.key === key);
      if (item) item.qty = qty;
    }
    this.save(items);
  },
  remove(key) {
    this.save(this.get().filter(i => i.key !== key));
  },
  clear() { this.save([]); },
  count() { return this.get().reduce((s, i) => s + i.qty, 0); },
  subtotal() {
    return this.get().reduce((s, i) => {
      const p = getProduct(i.productId);
      return s + (p ? p.price * i.qty : 0);
    }, 0);
  },
  listeners: [],
  onChange(fn) { this.listeners.push(fn); },
  notify() { this.listeners.forEach(fn => fn()); }
};
