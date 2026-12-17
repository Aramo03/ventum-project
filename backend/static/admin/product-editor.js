(function () {
  const slots = [
    "gallery_badge",
    "gallery_note",
    "gallery_caption",
    "eyebrow",
    "name",
    "description",
    "size_heading",
    "size_guide_label",
    "size_guide_title",
    "size_guide_text",
    "color_heading",
    "color_name",
    "add_to_cart",
    "card_label",
    "cash_label",
    "wishlist_label",
    "share_label",
    "delivery_city",
    "delivery_change",
    "delivery_time",
    "reassurance",
    "about_title",
    "philosophy",
    "story_title",
    "maker_title",
    "maker_text",
    "help_title",
    "help_email",
  ];
  const homes = new Map();
  let current = "am";

  function remember(field) {
    if (field && !homes.has(field)) homes.set(field, field.parentElement);
  }

  function restore() {
    homes.forEach((parent, field) => {
      if (parent && field.parentElement !== parent) parent.appendChild(field);
    });
  }

  function mount(field, slot) {
    if (!field || !slot) return;
    remember(field);
    field.classList.add("pd-live");
    slot.appendChild(field);
  }

  function rows(prefix) {
    return [...document.querySelectorAll(`#${prefix}-group tr.form-row`)].filter(
      (row) => !row.classList.contains("empty-form") && !String(row.id).endsWith("-empty"),
    );
  }

  function park(id) {
    document.getElementById(id)?.classList.add("pd-parked");
  }

  function removeButton(checkbox, label) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "pd-remove";
    button.textContent = label;
    button.addEventListener("click", () => {
      checkbox.checked = true;
      button.closest(".pd-size, .pd-panel")?.classList.add("is-deleted");
    });
    return button;
  }

  function placeCopy(code) {
    const row = rows("translations").find((item) => {
      const language = item.querySelector("[name$='-language']");
      return language && language.value === code;
    });
    if (!row) return;
    slots.forEach((name) => {
      mount(row.querySelector(`[name$='-${name}']`), document.querySelector(`[data-slot='${name}']`));
    });
  }

  function placeMain() {
    ["sku", "price", "show_size_guide", "show_maker", "show_help", "category", "is_published"].forEach((name) => {
      mount(document.getElementById(`id_${name}`), document.querySelector(`[data-slot='${name}']`));
    });
  }

  function findAdd(prefix) {
    return document.querySelector(`#${prefix}-group .add-row, .add-row[data-for='${prefix}']`);
  }

  function placeSizes(code) {
    const host = document.querySelector("[data-slot='sizes']");
    if (!host) return;
    const add = findAdd("sizes");
    host.replaceChildren();
    rows("sizes").forEach((row) => {
      const input = row.querySelector(`[name$='-label_${code}']`);
      if (!input) return;
      const wrap = document.createElement("div");
      wrap.className = "pd-size";
      mount(input, wrap);
      const remove = row.querySelector("[name$='-DELETE']");
      if (remove) wrap.appendChild(removeButton(remove, "×"));
      host.appendChild(wrap);
    });
    if (add) {
      add.dataset.for = "sizes";
      add.classList.add("pd-add");
      const link = add.querySelector("a");
      if (link) link.textContent = "Ավելացնել չափ";
      host.appendChild(add);
    }
  }

  function placePanels(code) {
    const host = document.getElementById("pd-panels");
    if (!host) return;
    const add = findAdd("panels");
    host.replaceChildren();
    rows("panels").forEach((row) => {
      const card = document.createElement("article");
      card.className = "pd-panel";
      ["title", "highlight", "body"].forEach((field) => {
        const box = document.createElement("div");
        box.className = `pd-panel__${field}`;
        mount(row.querySelector(`[name$='-${field}_${code}']`), box);
        card.appendChild(box);
      });
      const visible = row.querySelector("[name$='-is_visible']");
      if (visible) {
        const label = document.createElement("label");
        label.className = "pd-visible";
        mount(visible, label);
        label.append(" Ցույց տալ");
        card.appendChild(label);
      }
      const remove = row.querySelector("[name$='-DELETE']");
      if (remove) card.appendChild(removeButton(remove, "Ջնջել"));
      host.appendChild(card);
    });
    if (add) {
      add.dataset.for = "panels";
      add.classList.add("pd-add");
      const link = add.querySelector("a");
      if (link) link.textContent = "Ավելացնել նոր մանրամասն";
      host.appendChild(add);
    }
  }

  function placeImages() {
    const host = document.getElementById("pd-images");
    const group = document.getElementById("images-group");
    if (host && group && group.parentElement !== host) host.appendChild(group);
    const photo = document.querySelector(".pd-photo");
    const preview = group?.querySelector("a[href], img");
    const src = preview?.tagName === "IMG" ? preview.src : preview?.getAttribute("href");
    if (photo && src) photo.style.backgroundImage = `url("${src}")`;
  }

  function place(code) {
    current = code;
    restore();
    document.documentElement.dataset.pdLang = code;
    document.querySelectorAll(".pd-langs button").forEach((button) => {
      button.classList.toggle("is-on", button.dataset.lang === code);
    });
    placeMain();
    placeCopy(code);
    placeSizes(code);
    placePanels(code);
    placeImages();
    park("translations-group");
    park("sizes-group");
    park("panels-group");
  }

  function boot() {
    document.querySelectorAll(".pd-langs button").forEach((button) => {
      button.addEventListener("click", () => place(button.dataset.lang));
    });
    document.addEventListener("formset:added", () => place(current));
    place("am");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
