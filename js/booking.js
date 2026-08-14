// =====================================================================
// MIDAS STUDIO — Sistema de reserva propio (reemplaza AgendaPro)
// Requiere que js/supabase-config.js se cargue antes que este archivo.
// =====================================================================

const DATE_WINDOW_SIZE = 7;
const MONTH_NAMES = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
const DAY_ABBREV = ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];

let bookingState = { service: null, date: null, startTime: null, endTime: null, barberId: null, barberName: null };
let dateWindowStart = 0;

document.addEventListener("DOMContentLoaded", () => {
  // IMPORTANTE: wireOpenTriggers() debe ir ANTES de cloneServiceCatalog().
  // Los 35 botones "Reservar hora"/"Agendar servicio" ya existentes en la
  // página reciben su listener aquí; el catálogo clonado dentro del modal
  // se crea después, así que sus propios botones (iguales en HTML) nunca
  // quedan enganchados a este mismo listener — evita que "Agendar servicio"
  // dentro del modal vuelva a abrir el modal recursivamente.
  wireOpenTriggers();
  cloneServiceCatalog();
  wireModalChrome();
  wireDateStripNav();
  wireBackLinks();
  wireForm();
});

// ---------------------------------------------------------------------
// Apertura / cierre del modal
// ---------------------------------------------------------------------
function wireOpenTriggers() {
  document.querySelectorAll("[data-booking-link]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      const card = el.closest(".service-card");
      openBookingModal(card ? extractServiceFromCard(card) : null);
    });
  });
}

function openBookingModal(preselectedService) {
  resetBookingState(preselectedService);
  const overlay = document.getElementById("bookingOverlay");
  overlay.hidden = false;
  document.body.style.overflow = "hidden";

  if (preselectedService) {
    applySelectedService(preselectedService);
    dateWindowStart = 0;
    renderDateStrip();
    goToBookingStep("datetime");
  } else {
    goToBookingStep("service");
  }
}

function closeBookingModal() {
  document.getElementById("bookingOverlay").hidden = true;
  document.body.style.overflow = "";
}

function resetBookingState(preselectedService) {
  bookingState = {
    service: preselectedService || null,
    date: null,
    startTime: null,
    endTime: null,
    barberId: null,
    barberName: null,
  };
  dateWindowStart = 0;
  const form = document.getElementById("bookingForm");
  if (form) form.reset();
  const errorEl = document.getElementById("bookingFormError");
  if (errorEl) errorEl.hidden = true;
  const slotsEl = document.getElementById("bookingSlots");
  if (slotsEl) slotsEl.innerHTML = '<p class="booking-empty">Elige una fecha para ver los horarios disponibles.</p>';
}

function wireModalChrome() {
  const overlay = document.getElementById("bookingOverlay");
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeBookingModal();
  });
  document.getElementById("bookingClose").addEventListener("click", closeBookingModal);
  document.getElementById("bookingCloseSuccess").addEventListener("click", closeBookingModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !overlay.hidden) closeBookingModal();
  });
}

function wireBackLinks() {
  document.querySelectorAll("[data-back]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const panel = btn.closest(".booking-panel").dataset.panel;
      if (panel === "barber") goToBookingStep("datetime");
      if (panel === "contact") goToBookingStep("barber");
    });
  });
}

// ---------------------------------------------------------------------
// Paso 0 — Servicio (clon del catálogo ya cargado en la página)
// ---------------------------------------------------------------------
function cloneServiceCatalog() {
  const source = document.getElementById("servicios");
  const target = document.getElementById("bookingServiceCatalog");
  if (!source || !target) return;

  const tabs = source.querySelector(".services-tabs");
  const panels = source.querySelectorAll(".services-panel");
  if (tabs) target.appendChild(tabs.cloneNode(true));
  panels.forEach((panel) => target.appendChild(panel.cloneNode(true)));

  // Re-implementa (a escala local) el cambio de pestañas y el acordeón,
  // ya que clonar nodos no copia los listeners de main.js.
  target.querySelectorAll(".services-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      target.querySelectorAll(".services-tab").forEach((t) => t.classList.remove("is-active"));
      target.querySelectorAll(".services-panel").forEach((p) => p.classList.remove("is-active"));
      tab.classList.add("is-active");
      target.querySelector(`.services-panel[data-panel="${tab.dataset.tab}"]`).classList.add("is-active");
    });
  });
  target.querySelectorAll(".services-group__header").forEach((header) => {
    header.addEventListener("click", () => header.closest(".services-group").classList.toggle("is-open"));
  });

  // Selección de servicio: clic en cualquier parte de la tarjeta.
  target.addEventListener("click", (e) => {
    const card = e.target.closest(".service-card");
    if (!card) return;
    e.preventDefault();
    applySelectedService(extractServiceFromCard(card));
    dateWindowStart = 0;
    renderDateStrip();
    goToBookingStep("datetime");
  });
}

function extractServiceFromCard(card) {
  const name = card.querySelector("h4")?.textContent.trim() || "Servicio";
  const priceText = card.querySelector(".price")?.textContent || "0";
  const price = parseInt(priceText.replace(/[^\d]/g, ""), 10) || 0;
  const metaText = card.querySelector(".meta")?.textContent || "";
  return { name, price, durationMinutes: parseDurationMinutes(metaText) };
}

function parseDurationMinutes(text) {
  let minutes = 0;
  const h = text.match(/(\d+)\s*h/);
  const m = text.match(/(\d+)\s*min/);
  if (h) minutes += parseInt(h[1], 10) * 60;
  if (m) minutes += parseInt(m[1], 10);
  return minutes || 45;
}

function applySelectedService(service) {
  bookingState.service = service;
  const label = document.getElementById("bookingSelectedServiceLabel");
  if (label) {
    label.textContent = `${service.name} · ${formatDuration(service.durationMinutes)} · $${service.price.toLocaleString("es-CL")}`;
  }
}

function formatDuration(minutes) {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

// ---------------------------------------------------------------------
// Paso 1 — Fecha y hora
// ---------------------------------------------------------------------
function wireDateStripNav() {
  document.getElementById("bookingDatePrev").addEventListener("click", () => {
    dateWindowStart = Math.max(0, dateWindowStart - DATE_WINDOW_SIZE);
    renderDateStrip();
  });
  document.getElementById("bookingDateNext").addEventListener("click", () => {
    dateWindowStart += DATE_WINDOW_SIZE;
    renderDateStrip();
  });
}

function renderDateStrip() {
  const container = document.getElementById("bookingDateDays");
  container.innerHTML = "";
  const today = new Date();
  let firstVisibleDate = null;

  for (let i = 0; i < DATE_WINDOW_SIZE; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() + dateWindowStart + i);
    if (i === 0) firstVisibleDate = d;
    const iso = toISODate(d);
    const isSunday = d.getDay() === 0;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "booking-day" + (isSunday ? " is-disabled" : "") + (iso === bookingState.date ? " is-selected" : "");
    btn.disabled = isSunday;
    btn.innerHTML = `<span>${DAY_ABBREV[d.getDay()]}</span><strong>${d.getDate()}</strong>`;
    btn.addEventListener("click", () => selectBookingDate(iso));
    container.appendChild(btn);
  }

  document.getElementById("bookingMonthLabel").textContent = MONTH_NAMES[firstVisibleDate.getMonth()];
  document.getElementById("bookingDatePrev").disabled = dateWindowStart <= 0;
}

function toISODate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

async function selectBookingDate(iso) {
  bookingState.date = iso;
  bookingState.startTime = null;
  renderDateStrip();

  const slotsEl = document.getElementById("bookingSlots");
  slotsEl.innerHTML = '<p class="booking-empty">Cargando horarios…</p>';

  const { data, error } = await supabaseClient.rpc("get_available_slots", {
    p_date: iso,
    p_duration_minutes: bookingState.service.durationMinutes,
  });

  if (error) {
    slotsEl.innerHTML = '<p class="booking-empty">No pudimos cargar los horarios. Intenta de nuevo.</p>';
    return;
  }
  if (!data || data.length === 0) {
    slotsEl.innerHTML = '<p class="booking-empty">No hay horarios disponibles ese día. Elige otra fecha.</p>';
    return;
  }
  renderSlots(data);
}

function renderSlots(slots) {
  const groups = { "Mañana": [], "Tarde": [], "Noche": [] };
  slots.forEach((s) => { if (groups[s.period]) groups[s.period].push(s); });

  const slotsEl = document.getElementById("bookingSlots");
  slotsEl.innerHTML = "";

  Object.entries(groups).forEach(([period, items]) => {
    if (!items.length) return;
    const block = document.createElement("div");
    block.className = "booking-slot-group";
    const heading = document.createElement("h4");
    heading.textContent = period;
    block.appendChild(heading);

    const wrap = document.createElement("div");
    wrap.className = "booking-slot-group__items";
    items.forEach((s) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "booking-slot-chip";
      btn.textContent = formatTime(s.start_time);
      btn.addEventListener("click", () => selectBookingSlot(s.start_time, s.end_time));
      wrap.appendChild(btn);
    });
    block.appendChild(wrap);
    slotsEl.appendChild(block);
  });
}

function formatTime(t) {
  const [hStr, mStr] = t.split(":");
  let h = parseInt(hStr, 10);
  const ampm = h >= 12 ? "pm" : "am";
  h = h % 12;
  if (h === 0) h = 12;
  return `${h}:${mStr} ${ampm}`;
}

function formatFullDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} de ${MONTH_NAMES[m - 1].toLowerCase()} de ${y}`;
}

function selectBookingSlot(start, end) {
  bookingState.startTime = start;
  bookingState.endTime = end;
  goToBookingStep("barber");
  loadAvailableBarbers();
}

// ---------------------------------------------------------------------
// Paso 2 — Profesional
// ---------------------------------------------------------------------
async function loadAvailableBarbers() {
  const container = document.getElementById("bookingBarbers");
  container.innerHTML = '<p class="booking-empty">Cargando profesionales…</p>';

  const { data, error } = await supabaseClient.rpc("get_available_barbers", {
    p_date: bookingState.date,
    p_start_time: bookingState.startTime,
    p_duration_minutes: bookingState.service.durationMinutes,
  });

  if (error) {
    container.innerHTML = '<p class="booking-empty">No pudimos cargar los profesionales disponibles.</p>';
    return;
  }

  container.innerHTML = "";

  const firstRow = document.createElement("button");
  firstRow.type = "button";
  firstRow.className = "booking-barber-row booking-barber-row--first";
  firstRow.innerHTML = `
    <span class="booking-barber-row__avatar booking-barber-row__avatar--icon">👤</span>
    <span class="booking-barber-row__info">
      <strong>Primer profesional disponible</strong>
      <span>${formatFullDate(bookingState.date)} · ${formatTime(bookingState.startTime)}</span>
    </span>`;
  firstRow.addEventListener("click", () => selectBookingBarber(null, "Primer profesional disponible"));
  container.appendChild(firstRow);

  (data || []).forEach((b) => {
    const initials = b.full_name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
    const row = document.createElement("button");
    row.type = "button";
    row.className = "booking-barber-row";
    row.innerHTML = `
      <span class="booking-barber-row__avatar">${initials}</span>
      <span class="booking-barber-row__info"><strong>${b.full_name}</strong><span>${b.role}</span></span>`;
    row.addEventListener("click", () => selectBookingBarber(b.barber_id, b.full_name));
    container.appendChild(row);
  });
}

function selectBookingBarber(id, name) {
  bookingState.barberId = id;
  bookingState.barberName = name;
  goToBookingStep("contact");
}

// ---------------------------------------------------------------------
// Paso 3 — Datos de contacto
// ---------------------------------------------------------------------
function wireForm() {
  const form = document.getElementById("bookingForm");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const errorEl = document.getElementById("bookingFormError");
    errorEl.hidden = true;

    const fd = new FormData(form);
    const payload = {
      p_service_name: bookingState.service.name,
      p_service_duration_minutes: bookingState.service.durationMinutes,
      p_service_price: bookingState.service.price,
      p_barber_id: bookingState.barberId,
      p_date: bookingState.date,
      p_start_time: bookingState.startTime,
      p_first_name: (fd.get("firstName") || "").trim(),
      p_last_name: (fd.get("lastName") || "").trim(),
      p_email: (fd.get("email") || "").trim(),
      p_phone_country_code: fd.get("countryCode") || "+56",
      p_phone: (fd.get("phone") || "").trim(),
      p_notes: (fd.get("notes") || "").trim() || null,
    };

    const submitBtn = document.getElementById("bookingSubmit");
    submitBtn.disabled = true;
    submitBtn.textContent = "Reservando…";

    const { data, error } = await supabaseClient.rpc("create_booking", payload);

    submitBtn.disabled = false;
    submitBtn.textContent = "Confirmar reserva";

    if (error) {
      if (error.message && error.message.includes("SLOT_TAKEN")) {
        errorEl.textContent = "Justo se ocupó ese horario. Elige otro, por favor.";
        errorEl.hidden = false;
        goToBookingStep("datetime");
        selectBookingDate(bookingState.date);
      } else {
        errorEl.textContent = "No pudimos completar tu reserva. Intenta nuevamente.";
        errorEl.hidden = false;
      }
      return;
    }

    const booking = data && data[0];
    showBookingSuccess(booking);

    // Sincronización a Google Calendar: best-effort, en segundo plano.
    // Si falla o las credenciales de Google aún no están configuradas,
    // no afecta la reserva ya confirmada (ver Edge Function on-booking-created).
    if (booking && booking.id) {
      supabaseClient.functions
        .invoke("on-booking-created", { body: { booking_id: booking.id } })
        .catch((err) => console.warn("Sincronización a Calendar no disponible:", err));
    }
  });
}

function showBookingSuccess(booking) {
  const summary = document.getElementById("bookingSuccessSummary");
  summary.innerHTML = `
    <strong>${bookingState.service.name}</strong><br>
    ${formatFullDate(bookingState.date)} · ${formatTime(bookingState.startTime)}<br>
    Con ${booking ? booking.barber_name : bookingState.barberName}`;
  goToBookingStep("success");
}

// ---------------------------------------------------------------------
// Navegación entre pasos
// ---------------------------------------------------------------------
function goToBookingStep(name) {
  document.querySelectorAll(".booking-panel").forEach((p) => {
    p.classList.toggle("is-active", p.dataset.panel === name);
  });
  updateStepperUI(name);
  document.getElementById("bookingBody").scrollTop = 0;
}

function updateStepperUI(name) {
  const stepMap = { datetime: 1, barber: 2, contact: 3 };
  const current = stepMap[name] || 0;
  const stepsEl = document.getElementById("bookingSteps");
  stepsEl.style.display = current === 0 ? "none" : "flex";
  stepsEl.querySelectorAll(".booking-steps__item").forEach((li) => {
    const n = parseInt(li.dataset.step, 10);
    li.classList.toggle("is-active", n === current);
    li.classList.toggle("is-done", n < current);
  });
}
