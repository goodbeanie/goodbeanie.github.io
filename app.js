const STORAGE_KEY = "realms-data-v1";

const realmForm = document.querySelector("#realm-form");
const realmName = document.querySelector("#realm-name");
const realmGenre = document.querySelector("#realm-genre");
const realmDescription = document.querySelector("#realm-description");
const realmList = document.querySelector("#realm-list");
const emptyState = document.querySelector("#empty-state");
const clearAllBtn = document.querySelector("#clear-all");
const realmTemplate = document.querySelector("#realm-item-template");
const countRealms = document.querySelector("#count-realms");
const countGenres = document.querySelector("#count-genres");
const countNotes = document.querySelector("#count-notes");

let realms = loadRealms();

realmForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = realmName.value.trim();
  const genre = realmGenre.value.trim();
  const description = realmDescription.value.trim();
  if (!name || !genre) return;

  realms.unshift({
    id: crypto.randomUUID(),
    name,
    genre,
    description,
    createdAt: new Date().toISOString(),
    notes: [],
  });

  realmForm.reset();
  persistAndRender();
});

clearAllBtn.addEventListener("click", () => {
  if (!realms.length) return;
  realms = [];
  persistAndRender();
});

realmList.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;
  if (!target.classList.contains("delete-btn")) return;
  const realmId = target.closest(".realm-item")?.dataset.realmId;
  if (!realmId) return;
  realms = realms.filter((realm) => realm.id !== realmId);
  persistAndRender();
});

realmList.addEventListener("submit", (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement) || !form.classList.contains("note-form")) return;
  event.preventDefault();

  const parent = form.closest(".realm-item");
  const input = form.querySelector(".note-input");
  const value = input?.value?.trim();
  const realmId = parent?.dataset.realmId;

  if (!realmId || !value) return;

  const realm = realms.find((item) => item.id === realmId);
  if (!realm) return;
  realm.notes.push(value);
  input.value = "";
  persistAndRender();
});

function persistAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(realms));
  render();
}

function loadRealms() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function render() {
  realmList.innerHTML = "";
  emptyState.hidden = realms.length > 0;

  realms.forEach((realm) => {
    const node = realmTemplate.content.firstElementChild.cloneNode(true);
    node.dataset.realmId = realm.id;

    node.querySelector(".realm-title").textContent = realm.name;
    node.querySelector(".realm-meta").textContent = `${realm.genre} • ${new Date(realm.createdAt).toLocaleDateString()}`;
    node.querySelector(".realm-description").textContent = realm.description || "No description yet.";

    const notes = node.querySelector(".note-list");
    realm.notes.forEach((note) => {
      const li = document.createElement("li");
      li.textContent = note;
      notes.append(li);
    });

    realmList.append(node);
  });

  countRealms.textContent = String(realms.length);
  countGenres.textContent = String(new Set(realms.map((realm) => realm.genre.toLowerCase())).size);
  countNotes.textContent = String(realms.reduce((sum, realm) => sum + realm.notes.length, 0));
}

render();
