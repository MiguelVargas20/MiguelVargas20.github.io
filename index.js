/* =========================================
   Miguel Vargas — Portafolio
   Menú móvil, animaciones al hacer scroll y formulario de contacto.
   ========================================= */

"use strict";

const CONTACT_EMAIL = "andresvarg150@gmail.com";
// FormSubmit reenvía el formulario al correo. La primera vez envía un
// correo de activación a esa dirección que hay que confirmar.
const FORM_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;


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
    setStatus(
      `No se pudo enviar el mensaje. Puedes escribirme directamente a ` +
      `<a href="${mailtoLink()}">${CONTACT_EMAIL}</a>.`,
      "error"
    );
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Enviar mensaje";
  }
});
