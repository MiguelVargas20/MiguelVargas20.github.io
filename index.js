/* =========================================
   Miguel Vargas — Portafolio
   Menú móvil, animaciones al hacer scroll y formulario de contacto.
   ========================================= */

"use strict";

const CONTACT_EMAIL = "andresvarg150@gmail.com";
// FormSubmit reenvía el formulario al correo. La primera vez envía un
// correo de activación a esa dirección que hay que confirmar.
// Código que FormSubmit asignó al formulario (oculta el correo a los bots)
const FORM_ENDPOINT = "https://formsubmit.co/ajax/fed29c1534e9428e7dfeeea4ea0a6179";


// ===== MENÚ MÓVIL =====
const navToggle = document.getElementById("navToggle");
const mainNav   = document.getElementById("mainNav");

function setMenu(open) {
  mainNav.classList.toggle("open", open);
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
}

navToggle.addEventListener("click", () => {
  setMenu(navToggle.getAttribute("aria-expanded") !== "true");
});

mainNav.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => setMenu(false));
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") setMenu(false);
});

document.addEventListener("click", (e) => {
  if (!mainNav.contains(e.target) && !navToggle.contains(e.target)) setMenu(false);
});


// ===== SECCIÓN ACTIVA EN EL MENÚ =====
const navLinks = [...mainNav.querySelectorAll('a[href^="#"]')];
const sections = navLinks
  .map(link => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });

  sections.forEach(section => observer.observe(section));
}


// ===== ENCABEZADO CON SOMBRA AL BAJAR =====
const siteHeader = document.getElementById("siteHeader");
const onScroll = () => siteHeader.classList.toggle("scrolled", window.scrollY > 8);
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();


// ===== APARICIÓN AL HACER SCROLL =====
// El CSS oculta .reveal y los hijos de .stagger solo si hay animaciones;
// aquí se les pone .in cuando entran en pantalla.
const revealTargets = document.querySelectorAll(".reveal, .stagger");

// Navegadores sin sibling-index(): el índice de cada hijo para el escalonado.
if (!CSS.supports("animation-delay: calc(sibling-index() * 0.1s)")) {
  document.querySelectorAll(".stagger").forEach(group => {
    [...group.children].forEach((el, index) => el.style.setProperty("--sibling-index", index + 1));
  });
}

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("in");
      obs.unobserve(entry.target);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

  revealTargets.forEach(el => revealObserver.observe(el));
} else {
  revealTargets.forEach(el => el.classList.add("in"));
}


// ===== PAUSAR ANIMACIONES =====
const motionToggle = document.getElementById("motionToggle");
motionToggle.addEventListener("click", () => {
  const paused = document.documentElement.classList.toggle("motion-paused");
  motionToggle.textContent = paused ? "Reanudar animaciones" : "Pausar animaciones";
});

// Si el sistema pide reducir movimiento no hay nada que pausar.
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const syncMotionToggle = () => { motionToggle.hidden = reducedMotion.matches; };
reducedMotion.addEventListener("change", syncMotionToggle);
syncMotionToggle();


// ===== LOGOS DE HABILIDADES: ORDEN DE APARICIÓN =====
document.querySelectorAll(".tech-list").forEach(list => {
  [...list.children].forEach((li, i) => li.style.setProperty("--i", i));
});


// ===== LUZ QUE SIGUE AL CURSOR EN LAS TARJETAS =====
if (window.matchMedia("(hover: hover)").matches) {
  document.querySelectorAll(".spotlight").forEach(card => {
    let frame = 0;
    card.addEventListener("pointermove", (e) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
        frame = 0;
      });
    });
  });
}


// ===== DEMO DE MERCAYA (PUNTO DE VENTA SIMULADO) =====
const pos = document.getElementById("mercaya-demo");
if (pos) {
  // Productos de ejemplo. Precios en COP con IVA incluido, como en MercaYa.
  const PRODUCTS = [
    { code: "101", name: "Gaseosa cola 400 ml", price: 2500, iva: 19, color: "#dc2626", tag: "GC" },
    { code: "102", name: "Leche entera 1 L",    price: 4800, iva: 0,  color: "#2563eb", tag: "LE" },
    { code: "103", name: "Pan tajado 450 g",    price: 6500, iva: 5,  color: "#d97706", tag: "PT" },
  ];
  const money = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
  const fmt = (n) => money.format(Math.round(n));
  const $ = (id) => document.getElementById(id);

  const el = {
    scan: $("posScan"), code: $("posCode"), hint: $("posHint"), products: $("posProducts"),
    cart: $("posCart"), lines: $("posLines"), empty: $("posEmpty"),
    base: $("posBase"), iva: $("posIva"), total: $("posTotal"), pay: $("posPay"), clear: $("posClear"),
    checkout: $("posCheckout"), back: $("posBack"), due: $("posDue"), cash: $("posCash"),
    quick: $("posQuick"), change: $("posChange"), confirm: $("posConfirm"),
    ticketWrap: $("posTicketWrap"), ticket: $("posTicket"), again: $("posNew"),
  };

  let cart = [];      // [{ product, qty }]
  let saleNumber = 1;

  const bump = (node) => { node.classList.remove("bump"); void node.offsetWidth; node.classList.add("bump"); };

  function setHint(text, isError = false) {
    el.hint.textContent = text;
    el.hint.classList.toggle("error", isError);
    el.scan.classList.toggle("error", isError);
    if (isError) setTimeout(() => el.scan.classList.remove("error"), 450);
  }

  function totals() {
    let total = 0, base = 0;
    cart.forEach(({ product, qty }) => {
      const line = product.price * qty;
      total += line;
      base += line / (1 + product.iva / 100);
    });
    return { total, base, iva: total - base };
  }

  function render(newCode) {
    el.lines.innerHTML = "";
    cart.forEach(({ product, qty }) => {
      const li = document.createElement("li");
      li.className = "pos-line" + (product.code === newCode ? " new" : "");
      li.innerHTML = `
        <span class="pl-name"></span>
        <span class="pl-total">${fmt(product.price * qty)}</span>
        <span class="pl-qty">
          <button type="button" data-act="minus" aria-label="Quitar una unidad">−</button>
          <output aria-label="Cantidad">${qty}</output>
          <button type="button" data-act="plus" aria-label="Agregar una unidad">+</button>
        </span>
        <span class="pl-unit">${fmt(product.price)} c/u${product.iva ? ` · IVA ${product.iva}%` : " · Exento"}</span>`;
      li.querySelector(".pl-name").textContent = product.name;
      li.querySelector('[data-act="minus"]').addEventListener("click", () => changeQty(product.code, -1));
      li.querySelector('[data-act="plus"]').addEventListener("click", () => changeQty(product.code, 1));
      el.lines.appendChild(li);
      if (product.code === newCode) li.scrollIntoView({ block: "nearest" });
    });
    const t = totals();
    el.base.textContent = fmt(t.base);
    el.iva.textContent = fmt(t.iva);
    el.total.textContent = fmt(t.total);
    el.empty.hidden = cart.length > 0;
    el.pay.disabled = cart.length === 0;
    el.pay.textContent = cart.length ? `Cobrar ${fmt(t.total)}` : "Cobrar";
    if (newCode) bump(el.total);
  }

  function add(code, qty = 1) {
    const product = PRODUCTS.find(p => p.code === code);
    if (!product) { setHint(`El código ${code} no existe. Prueba con 101, 102 o 103.`, true); return; }
    const line = cart.find(l => l.product.code === code);
    if (line) line.qty += qty; else cart.push({ product, qty });
    render(code);
    setHint(`${qty > 1 ? qty + " × " : ""}${product.name} agregado · Total ${fmt(totals().total)}`);
  }

  function changeQty(code, delta) {
    const line = cart.find(l => l.product.code === code);
    if (!line) return;
    line.qty += delta;
    if (line.qty <= 0) cart = cart.filter(l => l !== line);
    render();
  }

  function show(panel) {
    [el.cart, el.checkout, el.ticketWrap].forEach(p => { p.hidden = p !== panel; });
  }

  // Botones de productos
  PRODUCTS.forEach(p => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "pos-product";
    b.innerHTML = `<span class="pp-swatch" style="background:${p.color}" aria-hidden="true">${p.tag}</span>
      <span class="pp-name"></span><span class="pp-meta">${fmt(p.price)} · cód. ${p.code}</span><span class="pp-add" aria-hidden="true">+</span>`;
    b.querySelector(".pp-name").textContent = p.name;
    b.addEventListener("click", () => { add(p.code); if (!el.cart.hidden) return; show(el.cart); });
    el.products.appendChild(b);
  });

  // Lector: "101" agrega uno, "3*101" agrega tres
  el.scan.addEventListener("submit", (e) => {
    e.preventDefault();
    const raw = el.code.value.trim();
    if (!raw) { if (cart.length) openCheckout(); return; }
    const m = raw.match(/^(\d+)\s*\*\s*(\d+)$/);
    const qty = m ? Math.min(parseInt(m[1], 10), 99) : 1;
    const code = m ? m[2] : raw;
    if (!/^\d+$/.test(code) || qty < 1) { setHint("Escribe un código numérico, por ejemplo 102 o 2*102.", true); return; }
    show(el.cart);
    add(code, qty);
    el.code.value = "";
  });

  el.clear.addEventListener("click", () => { cart = []; render(); setHint("Venta vaciada."); });

  // Cobro
  const parseCash = () => parseInt(el.cash.value.replace(/\D/g, ""), 10) || 0;

  function updateChange() {
    const { total } = totals();
    const cash = parseCash();
    const diff = cash - total;
    el.change.parentElement.classList.toggle("short", diff < 0);
    el.change.parentElement.firstChild.textContent = diff < 0 ? "Faltan " : "Vueltas ";
    el.change.textContent = fmt(Math.abs(diff));
    el.confirm.disabled = cash < total;
  }

  function openCheckout() {
    const { total } = totals();
    el.due.textContent = fmt(total);
    el.cash.value = "";
    el.quick.innerHTML = "";
    const options = [total, ...[10000, 20000, 50000, 100000].filter(v => v > total)].slice(0, 4);
    options.forEach((v, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = i === 0 ? `Exacto ${fmt(v)}` : fmt(v);
      b.addEventListener("click", () => { el.cash.value = fmt(v); updateChange(); });
      el.quick.appendChild(b);
    });
    updateChange();
    show(el.checkout);
    el.cash.focus({ preventScroll: true });
  }

  el.pay.addEventListener("click", openCheckout);
  el.back.addEventListener("click", () => show(el.cart));
  el.cash.addEventListener("input", () => {
    const n = parseCash();
    el.cash.value = n ? fmt(n) : "";
    updateChange();
  });

  el.confirm.addEventListener("click", () => {
    const t = totals();
    const cash = parseCash();
    const now = new Date();
    const cufe = Array.from(crypto.getRandomValues(new Uint8Array(24)), b => b.toString(16).padStart(2, "0")).join("");
    const rows = cart.map(({ product, qty }) => `
      <div class="tk-row"><span>${qty} x ${escapeHtml(product.name)}</span><span>${fmt(product.price * qty)}</span></div>`).join("");
    el.ticket.innerHTML = `
      <h4>MERCAYA</h4>
      <p class="tk-center">Tienda de ejemplo · Bogotá</p>
      <p class="tk-center">Venta N.º ${String(saleNumber).padStart(5, "0")} · ${now.toLocaleDateString("es-CO")} ${now.toLocaleTimeString("es-CO", { hour: "2-digit", minute: "2-digit" })}</p>
      <div class="tk-sep"></div>
      ${rows}
      <div class="tk-sep"></div>
      <div class="tk-row"><span>Subtotal</span><span>${fmt(t.base)}</span></div>
      <div class="tk-row"><span>IVA</span><span>${fmt(t.iva)}</span></div>
      <div class="tk-row tk-big"><span>TOTAL</span><span>${fmt(t.total)}</span></div>
      <div class="tk-row"><span>Efectivo</span><span>${fmt(cash)}</span></div>
      <div class="tk-row tk-big"><span>Cambio</span><span>${fmt(cash - t.total)}</span></div>
      <div class="tk-fe">
        ${fakeQr(cufe)}
        <p><strong>Factura electrónica (ejemplo)</strong>CUFE: ${cufe.slice(0, 24)}…<br>Representación gráfica de ejemplo</p>
      </div>
      <p class="tk-ok">✓ Venta registrada</p>`;
    saleNumber += 1;
    show(el.ticketWrap);
  });

  el.again.addEventListener("click", () => {
    cart = [];
    render();
    setHint("Nueva venta lista. Toca un producto o escribe su código.");
    show(el.cart);
    el.code.focus({ preventScroll: true });
  });

  render();
}

// QR de ejemplo para el ticket (patrón aleatorio, no se puede escanear)
function fakeQr(seed) {
  const N = 25;
  let x = parseInt(seed.slice(0, 8), 16) || 1;
  const rnd = () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 4294967296; };
  const inFinder = (r, c) => [[0, 0], [0, N - 7], [N - 7, 0]].some(([fr, fc]) => r >= fr - 1 && r <= fr + 7 && c >= fc - 1 && c <= fc + 7);
  let cells = "";
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
    if (!inFinder(r, c) && rnd() > 0.52) cells += `M${c} ${r}h1v1h-1z`;
  }
  const finder = ([fr, fc]) => `M${fc} ${fr}h7v7h-7zM${fc + 1} ${fr + 1}v5h5v-5zM${fc + 2} ${fr + 2}h3v3h-3z`;
  const finders = [[0, 0], [0, N - 7], [N - 7, 0]].map(finder).join("");
  return `<svg viewBox="-1 -1 ${N + 2} ${N + 2}" role="img" aria-label="Código QR de ejemplo"><rect x="-1" y="-1" width="${N + 2}" height="${N + 2}" fill="#fff"/><path d="${finders}" fill="#111827" fill-rule="evenodd"/><path d="${cells}" fill="#111827"/></svg>`;
}


// ===== PANEL DE GOLDEN BOOKING: BARRAS QUE CAMBIAN =====
const dbBars = document.getElementById("dbBars");
if (dbBars && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const bars = [...dbBars.querySelectorAll("span")];
  const total = document.getElementById("dbTotal");
  let visible = false;
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(dbBars);
  setInterval(() => {
    if (!visible || document.hidden || document.documentElement.classList.contains("motion-paused")) return;
    let sum = 0;
    bars.forEach(bar => {
      const s = 0.2 + Math.random() * 0.78;
      sum += s;
      bar.style.setProperty("--s", s.toFixed(2));
    });
    if (total) total.textContent = Math.round(sum * 14);
  }, 2600);
}


function escapeHtml(s) {
  return s.replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}


// ===== AÑO DEL PIE DE PÁGINA =====
document.getElementById("year").textContent = new Date().getFullYear();


// ===== FORMULARIO DE CONTACTO =====
const form      = document.getElementById("contactForm");
const submitBtn = document.getElementById("submitBtn");
const statusEl  = document.getElementById("formStatus");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const rules = {
  nombre:  (v) => v.length >= 2  ? "" : "Escribe tu nombre.",
  email:   (v) => EMAIL_RE.test(v) ? "" : "Escribe un correo válido, por ejemplo nombre@correo.com.",
  mensaje: (v) => v.length >= 10 ? "" : "El mensaje debe tener al menos 10 caracteres.",
};

function validateField(name) {
  const input = form.elements[name];
  const error = rules[name](input.value.trim());
  const field = input.closest(".form-field");
  field.classList.toggle("invalid", Boolean(error));
  input.setAttribute("aria-invalid", String(Boolean(error)));
  document.getElementById(`${name}-error`).textContent = error;
  return !error;
}

Object.keys(rules).forEach(name => {
  form.elements[name].addEventListener("blur", () => validateField(name));
  form.elements[name].addEventListener("input", () => {
    if (form.elements[name].closest(".form-field").classList.contains("invalid")) validateField(name);
  });
});

function setStatus(message, type) {
  statusEl.className = `form-status ${type || ""}`.trim();
  statusEl.innerHTML = message;
}

function mailtoLink() {
  const subject = form.elements.asunto.value.trim() || "Contacto desde el portafolio";
  const body = `${form.elements.mensaje.value.trim()}\n\n— ${form.elements.nombre.value.trim()} (${form.elements.email.value.trim()})`;
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

// Envío sin JavaScript: FormSubmit vuelve a la página con ?enviado=1
if (new URLSearchParams(location.search).has("enviado")) {
  setStatus("¡Gracias! Tu mensaje fue enviado. Te responderé pronto.", "ok");
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const valid = Object.keys(rules).map(validateField).every(Boolean);
  if (!valid) {
    setStatus("Revisa los campos marcados.", "error");
    form.querySelector(".invalid input, .invalid textarea")?.focus();
    return;
  }

  // Si el campo trampa tiene contenido, es un bot: no se envía nada.
  if (form.elements._honey.value) return;

  submitBtn.disabled = true;
  submitBtn.textContent = "Enviando…";
  setStatus("", "");

  try {
    const response = await fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        nombre:   form.elements.nombre.value.trim(),
        email:    form.elements.email.value.trim(),
        asunto:   form.elements.asunto.value.trim() || "(sin asunto)",
        mensaje:  form.elements.mensaje.value.trim(),
        _subject: form.elements._subject.value,
        _replyto: form.elements.email.value.trim(),
        _template: "table",
        _captcha: "false",
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || String(data.success) === "false") throw new Error(data.message || "Error de envío");

    form.reset();
    setStatus("¡Gracias! Tu mensaje fue enviado. Te responderé pronto.", "ok");
  } catch (err) {
    const reason = String(err && err.message || "");
    const needsActivation = /activat/i.test(reason);
    console.warn("FormSubmit:", reason);
    setStatus(
      (needsActivation
        ? `El formulario aún no está activado. Mientras tanto, escríbeme a `
        : `No se pudo enviar el mensaje${reason && reason !== "Error de envío" ? ` (${escapeHtml(reason)})` : ""}. Puedes escribirme directamente a `) +
      `<a href="${mailtoLink()}">${CONTACT_EMAIL}</a>.`,
      "error"
    );
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Enviar mensaje";
  }
});
