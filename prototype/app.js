const app = document.querySelector("#app");
const toast = document.querySelector("#toast");
const today = new Date().toISOString().slice(0, 10);

const state = {
  view: "rooms",
  date: today,
  campus: "Alle",
  building: "Alle",
  minCapacity: "",
  equipment: "",
  selectedRoomId: null,
  selectedSlot: null,
  reservations: [],
};

const timeSlots = [
  "08:00", "09:00", "10:00", "11:00",
  "12:00", "13:00", "14:00", "15:00",
  "16:00", "17:00", "18:00",
];

function isReserved(roomId, slot) {
  return state.reservations.some((reservation) => (
    reservation.roomId === roomId &&
    reservation.date === state.date &&
    reservation.start === slot &&
    reservation.status === "aktiv"
  ));
}

function formatDate(dateValue) {
  return new Intl.DateTimeFormat("de-DE", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
  }).format(new Date(`${dateValue}T12:00:00`));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => {
    toast.classList.remove("visible");
  }, 2600);
}

function setView(view) {
  state.view = view;
  document.querySelectorAll(".nav-button").forEach((button) => {
    const isActive = button.dataset.view === view;
    button.classList.toggle("active", isActive);
    if (isActive) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  if (view === "rooms") renderRooms();
  if (view === "reservations") renderReservations();
}

function renderRooms() {
  const campuses = ["Alle", ...new Set(rooms.map((room) => room.campus))];
  const buildings = ["Alle", ...new Set(rooms.map((room) => room.building))];
  const equipment = ["Alle", ...new Set(rooms.flatMap((room) => room.equipment))];

  const filteredRooms = rooms.filter((room) => {
    const matchesCampus = state.campus === "Alle" || room.campus === state.campus;
    const matchesBuilding = state.building === "Alle" || room.building === state.building;
    const matchesCapacity = !state.minCapacity || room.capacity >= Number(state.minCapacity);
    const matchesEquipment = state.equipment === "" ||
      state.equipment === "Alle" ||
      room.equipment.includes(state.equipment);
    return matchesCampus && matchesBuilding && matchesCapacity && matchesEquipment;
  });

  app.innerHTML = `
    <section class="page-heading">
      <span class="page-eyebrow">RAUM FINDEN · IDEEN TEILEN</span>
      <h1>Raum-Reservierung der HTW Berlin</h1>
      <p>Filtern Sie Räume und reservieren Sie einen freien Zeitpunkt.</p>
    </section>

    <form id="room-filters" class="toolbar">
      <div class="field">
        <label for="date">Datum</label>
        <input id="date" name="date" type="date" value="${state.date}" required>
      </div>
      <div class="field">
        <label for="campus">HTW-Standort</label>
        <select id="campus" name="campus">
          ${campuses.map((campus) => `
            <option ${campus === state.campus ? "selected" : ""}>${campus}</option>
          `).join("")}
        </select>
      </div>
      <div class="field">
        <label for="building">Gebäude</label>
        <select id="building" name="building">
          ${buildings.map((building) => `
            <option ${building === state.building ? "selected" : ""}>${building}</option>
          `).join("")}
        </select>
      </div>
      <div class="field">
        <label for="capacity">Mindestens Plätze</label>
        <input id="capacity" name="capacity" type="number" min="1" max="30"
          value="${state.minCapacity}" placeholder="z. B. 6">
      </div>
      <div class="field">
        <label for="equipment">Ausstattung</label>
        <select id="equipment" name="equipment">
          ${equipment.map((item) => `
            <option ${item === (state.equipment || "Alle") ? "selected" : ""}>${item}</option>
          `).join("")}
        </select>
      </div>
      <button class="primary" type="submit">Suchen</button>
    </form>

    <div class="section-heading">
      <h2>Passende Räume</h2>
      <span class="result-count">${filteredRooms.length} ${filteredRooms.length === 1 ? "Raum" : "Räume"}</span>
    </div>

    ${filteredRooms.length ? `
      <section class="room-grid" aria-label="Verfügbare Räume">
        ${filteredRooms.map((room) => `
          <article class="card">
            <h2>${room.name}</h2>
            <div class="room-meta">
              ${room.campus}<br>
              ${room.building} ·
              ${room.capacity} Plätze
            </div>
            <div class="equipment" aria-label="Ausstattung">
              ${room.equipment.map((item) => `<span class="tag">${item}</span>`).join("")}
            </div>
            <button class="primary" type="button" data-room="${room.id}">
              Verfügbare Zeiten anzeigen
            </button>
          </article>
        `).join("")}
      </section>
    ` : `
      <section class="empty">
        <h2>Keine Räume gefunden</h2>
        <p>Ändern Sie die Filter, um weitere Räume zu sehen.</p>
      </section>
    `}
  `;

  document.querySelector("#room-filters").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    state.date = String(form.get("date"));
    state.campus = String(form.get("campus"));
    state.building = String(form.get("building"));
    state.minCapacity = String(form.get("capacity"));
    state.equipment = String(form.get("equipment"));
    renderRooms();
  });

  document.querySelectorAll("[data-room]").forEach((button) => {
    button.addEventListener("click", () => renderReservationForm(button.dataset.room));
  });
}

function renderReservationForm(roomId) {
  const room = rooms.find((item) => item.id === roomId);
  state.selectedRoomId = roomId;
  state.selectedSlot = null;

  app.innerHTML = `
    <section class="page-heading">
      <button class="secondary" type="button" id="back">Zurück zur Raumübersicht</button>
    </section>
    <section class="layout">
      <article class="panel">
        <h2>${room.name}</h2>
        <p class="room-meta">${room.campus} · ${room.building} · ${room.capacity} Plätze · ${room.equipment.join(", ")}</p>
        <h3>Datum: ${formatDate(state.date)}</h3>
        <p>Wählen Sie eine Startzeit. Die Reservierung dauert eine Stunde.</p>
        <div class="slot-grid" aria-label="Verfügbare Startzeiten">
          ${timeSlots.map((slot) => {
            const unavailable = isReserved(roomId, slot);
            return `
              <button type="button"
                class="slot ${unavailable ? "unavailable" : ""}"
                data-slot="${slot}"
                ${unavailable ? "disabled" : ""}>
                ${slot} Uhr
              </button>
            `;
          }).join("")}
        </div>
      </article>
      <aside class="panel summary-panel">
        <h2>Reservierung prüfen</h2>
        <dl class="summary">
          <dt>Raum</dt><dd>${room.name}</dd>
          <dt>Standort</dt><dd>${room.campus}</dd>
          <dt>Datum</dt><dd>${formatDate(state.date)}</dd>
          <dt>Zeit</dt><dd id="summary-time">Bitte wählen</dd>
          <dt>Dauer</dt><dd>1 Stunde</dd>
        </dl>
        <button class="primary" type="button" id="confirm" disabled>Reservieren</button>
        <button class="secondary" type="button" id="cancel">Abbrechen</button>
      </aside>
    </section>
  `;

  document.querySelector("#back").addEventListener("click", () => setView("rooms"));
  document.querySelector("#cancel").addEventListener("click", () => setView("rooms"));

  document.querySelectorAll("[data-slot]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-slot]").forEach((slot) => slot.classList.remove("selected"));
      button.classList.add("selected");
      state.selectedSlot = button.dataset.slot;
      document.querySelector("#summary-time").textContent =
        `${button.dataset.slot}–${nextHour(button.dataset.slot)} Uhr`;
      document.querySelector("#confirm").disabled = false;
    });
  });

  document.querySelector("#confirm").addEventListener("click", confirmReservation);
}

function nextHour(time) {
  const [hour] = time.split(":").map(Number);
  return `${String(hour + 1).padStart(2, "0")}:00`;
}

function confirmReservation() {
  if (!state.selectedRoomId || !state.selectedSlot) return;

  const room = rooms.find((item) => item.id === state.selectedRoomId);
  state.reservations.push({
    id: `res-${Date.now()}`,
    roomId: room.id,
    roomName: room.name,
    campus: room.campus,
    date: state.date,
    start: state.selectedSlot,
    end: nextHour(state.selectedSlot),
    status: "aktiv",
  });

  showToast(`Reservierung für ${room.name} bestätigt.`);
  renderReservations();
}

function renderReservations() {
  const activeReservations = state.reservations.filter(
    (reservation) => reservation.status === "aktiv",
  );

  app.innerHTML = `
    <section class="page-heading">
      <span class="page-eyebrow">MEIN CAMPUS · MEINE ZEIT</span>
      <h1>Meine Reservierungen</h1>
      <p>Aktive Reservierungen für Ihre Gruppenarbeit.</p>
    </section>
    ${activeReservations.length ? `
      <section class="reservation-list" aria-label="Meine Reservierungen">
        ${activeReservations.map((reservation) => `
          <article class="reservation-card">
            <div>
              <h2>${reservation.roomName}</h2>
              <p>${reservation.campus}</p>
              <p>${formatDate(reservation.date)}</p>
              <p>${reservation.start}–${reservation.end} Uhr</p>
            </div>
            <button class="danger" type="button" data-cancel-reservation="${reservation.id}">
              Reservierung stornieren
            </button>
          </article>
        `).join("")}
      </section>
    ` : `
      <section class="empty">
        <h2>Noch keine Reservierung</h2>
        <p>Finden Sie einen Raum und reservieren Sie einen freien Zeitraum.</p>
        <button class="primary" type="button" id="find-room">Raum finden</button>
      </section>
    `}
  `;

  document.querySelectorAll("[data-cancel-reservation]").forEach((button) => {
    button.addEventListener("click", () => {
      const reservation = state.reservations.find(
        (item) => item.id === button.dataset.cancelReservation,
      );
      if (reservation) reservation.status = "storniert";
      showToast("Reservierung wurde storniert.");
      renderReservations();
    });
  });

  const findRoomButton = document.querySelector("#find-room");
  if (findRoomButton) findRoomButton.addEventListener("click", () => setView("rooms"));
}

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.view));
});

renderRooms();
