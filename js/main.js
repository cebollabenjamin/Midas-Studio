// =====================================================================
// MIDAS STUDIO — main.js
// =====================================================================
// EDITABLE CONSTANTS ---------------------------------------------------
// El sistema de reserva propio (booking.js) maneja los botones
// [data-booking-link] — ya no se usa un link externo de AgendaPro aquí.

// Número de WhatsApp del local (formato internacional, sin espacios ni "+").
const WHATSAPP_NUMBER = "56966131993";
const WHATSAPP_MESSAGE = "Hola Midas Studio, quiero agendar una hora.";
// -----------------------------------------------------------------------

document.addEventListener("DOMContentLoaded", () => {
  wireWhatsappLinks();
  setupHeaderScroll();
  setupMobileNav();
  setupServicesTabs();
  setupServicesAccordion();
  document.getElementById("year").textContent = new Date().getFullYear();
});

function wireWhatsappLinks() {
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
  document.querySelectorAll("[data-whatsapp-link], #whatsappFloat").forEach((el) => {
    el.setAttribute("href", url);
  });
}

function setupHeaderScroll() {
  const header = document.getElementById("siteHeader");
  const onScroll = () => {
    header.classList.toggle("header--scrolled", window.scrollY > 40);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

function setupMobileNav() {
  const toggle = document.getElementById("navToggle");
  const nav = document.getElementById("siteNav");

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggle.classList.toggle("is-active", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      toggle.classList.remove("is-active");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

function setupServicesTabs() {
  const tabs = document.querySelectorAll(".services-tab");
  const panels = document.querySelectorAll(".services-panel");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("is-active"));
      panels.forEach((p) => p.classList.remove("is-active"));

      tab.classList.add("is-active");
      const target = tab.getAttribute("data-tab");
      document.querySelector(`.services-panel[data-panel="${target}"]`).classList.add("is-active");
    });
  });
}

function setupServicesAccordion() {
  document.querySelectorAll(".services-group__header").forEach((header) => {
    header.addEventListener("click", () => {
      header.closest(".services-group").classList.toggle("is-open");
    });
  });
}
