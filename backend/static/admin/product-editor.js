(function () {
  const slots = [
    "gallery_badge",
    "gallery_note",
    "gallery_caption",
    "eyebrow",
    "name",
    "description",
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
  const required = new Set(["sku", "price", "category"]);
  const serverErrors = new Map();
  const isRequired = (key, code) => required.has(key) || (key === "name" && code === "am");
  const marks = { am: "պարտադիր", en: "Required", ru: "обязательно" };
  const missed = {
    am: "Այս դաշտը բաց է թողնված",
    en: "This field was skipped",
    ru: "Это поле пропущено",
  };
  const stockText = {
    am: { yes: "Առկա է", no: "Առկա չէ" },
    en: { yes: "In stock", no: "Out of stock" },
    ru: { yes: "В наличии", no: "Нет в наличии" },
  };
  let checking = false;
  const placeholders = {
    am: {
      sku: "VNT-001",
      price: "12000",
      category: "Կատեգորիա",
      name: "Անուն ապրանքի",
      description: "Կարճ նկարագրություն",
      eyebrow: "Կարճ վերնագիր",
      gallery_badge: "Նշան լուսանկարի վրա",
      gallery_note: "Նշում նկարի մոտ",
      gallery_caption: "Կարճ տող",
      add_to_cart: "Կոճակի տեքստ",
      card_label: "Քարտ",
      cash_label: "Կանխիկ",
      wishlist_label: "Հավանածներ",
      share_label: "Կիսվել",
      delivery_city: "Քաղաք",
      delivery_change: "Փոխել",
      delivery_time: "Առաքման ժամանակ",
      reassurance: "Կարճ հանգստացնող տող",
      about_title: "Բաժնի վերնագիր",
      philosophy: "Կարճ արտահայտություն",
      story_title: "Պատմության վերնագիր",
      maker_title: "Արտադրողի վերնագիր",
      maker_text: "Տեքստ արտադրողի մասին",
      help_title: "Օգնության վերնագիր",
      help_email: "hello@ventumbaby.com",
      title: "Վերնագիր",
      highlight: "Կարճ շեշտ",
      body: "Մանրամասն",
      alt: "Նկարի տեքստ",
      order: "Հերթ",
    },
    en: {
      sku: "VNT-001",
      price: "12000",
      category: "Category",
      name: "Product name",
      description: "Short description",
      eyebrow: "Short heading",
      gallery_badge: "Photo badge",
      gallery_note: "Note by the photo",
      gallery_caption: "Short line",
      add_to_cart: "Button text",
      card_label: "Card",
      cash_label: "Cash",
      wishlist_label: "Wishlist",
      share_label: "Share",
      delivery_city: "City",
      delivery_change: "Change",
      delivery_time: "Delivery time",
      reassurance: "Short reassurance",
      about_title: "Section title",
      philosophy: "Short line",
      story_title: "Story title",
      maker_title: "Maker title",
      maker_text: "About the maker",
      help_title: "Help title",
      help_email: "hello@ventumbaby.com",
      title: "Title",
      highlight: "Short highlight",
      body: "Details",
      alt: "Image text",
      order: "Order",
    },
    ru: {
      sku: "VNT-001",
      price: "12000",
      category: "Категория",
      name: "Название товара",
      description: "Короткое описание",
      eyebrow: "Короткий заголовок",
      gallery_badge: "Значок на фото",
      gallery_note: "Подпись у фото",
      gallery_caption: "Короткая строка",
      add_to_cart: "Текст кнопки",
      card_label: "Карта",
      cash_label: "Наличные",
      wishlist_label: "Желания",
      share_label: "Поделиться",
      delivery_city: "Город",
      delivery_change: "Изменить",
      delivery_time: "Срок доставки",
      reassurance: "Короткая строка",
      about_title: "Заголовок блока",
      philosophy: "Короткая фраза",
      story_title: "Заголовок истории",
      maker_title: "Заголовок о производителе",
      maker_text: "Текст о производителе",
      help_title: "Заголовок помощи",
      help_email: "hello@ventumbaby.com",
      title: "Заголовок",
      highlight: "Короткий акцент",
      body: "Подробности",
      alt: "Текст к фото",
      order: "Порядок",
    },
  };
  const homes = new Map();
  let current = "am";

  function remember(node) {
    if (node && !homes.has(node)) homes.set(node, node.parentElement);
  }

  function restore() {
    homes.forEach((parent, node) => {
      if (parent && node.parentElement !== parent) parent.appendChild(node);
    });
  }

  function mount(field, slot) {
    if (!field || !slot) return;
    const node = field.closest(".related-widget-wrapper") || field;
    remember(node);
    field.classList.add("pd-live");
    slot.appendChild(node);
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
      button.closest(".pd-panel")?.classList.add("is-deleted");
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
    ["sku", "price", "in_stock", "show_maker", "show_help", "category", "is_published"].forEach((name) => {
      mount(document.getElementById(`id_${name}`), document.querySelector(`[data-slot='${name}']`));
    });
  }

  function findAdd(prefix) {
    return document.querySelector(`#${prefix}-group .add-row, .add-row[data-for='${prefix}']`);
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

  function fieldKey(field) {
    const raw = String(field.getAttribute("name") || field.id || "");
    const short = raw.split("-").pop() || raw;
    return short.replace(/^id_/, "").replace(/_(am|en|ru)$/, "");
  }

  function skipField(field) {
    return (
      !field ||
      field.type === "checkbox" ||
      field.type === "hidden" ||
      field.type === "file" ||
      field.type === "search"
    );
  }

  function syncEmpty(field) {
    if (skipField(field)) return;
    const mustFill = field.classList.contains("pd-required");
    const invalid = (checking && ((mustFill && blank(field)) || !field.validity.valid)) || serverErrors.has(field.name);
    field.classList.toggle("is-empty", invalid);
    if (invalid) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
    const box = field.nextElementSibling;
    if (box && box.classList.contains("select2-container")) {
      box.classList.toggle("is-empty", invalid);
    }
  }

  function setSelectPlaceholder(field, text) {
    if (!text) return;
    field.setAttribute("data-placeholder", text);
    const blank = [...field.options].find((option) => option.value === "");
    if (blank) blank.textContent = text;
    if (String(field.value || "").trim()) return;
    const rendered = field.parentElement?.querySelector(".select2-selection__rendered");
    if (!rendered) return;
    rendered.replaceChildren();
    const span = document.createElement("span");
    span.className = "select2-selection__placeholder";
    span.textContent = text;
    rendered.append(span);
    rendered.setAttribute("title", text);
  }

  function paintField(field, code) {
    if (skipField(field)) return;
    const key = fieldKey(field);
    const text = (placeholders[code] || placeholders.am)[key] || "";
    field.classList.toggle("pd-required", isRequired(key, code));
    if (field.tagName === "SELECT") setSelectPlaceholder(field, text);
    else if (text && "placeholder" in field) field.placeholder = text;
    if (field.tagName === "TEXTAREA") {
      field.rows = 4;
      field.style.removeProperty("height");
    }
    if (field.closest("#pd-images")) field.classList.add("pd-live");
    syncEmpty(field);
  }

  function paintStock(code) {
    const box = document.getElementById("id_in_stock");
    const label = document.querySelector("[data-stock-label]");
    if (!box || !label) return;
    const words = stockText[code] || stockText.am;
    label.textContent = box.checked ? words.yes : words.no;
    label.closest(".pd-stock")?.classList.toggle("is-out", !box.checked);
  }

  function paintMarks(code) {
    const mark = marks[code] || marks.am;
    const note = missed[code] || missed.am;
    document.querySelectorAll("[data-req]").forEach((node) => {
      node.textContent = isRequired(node.dataset.req, code) ? mark : "";
    });
    document.querySelectorAll("[data-miss]").forEach((node) => {
      if (!node.hidden) node.textContent = note;
    });
  }

  function setMiss(key, on, message) {
    const node = document.querySelector(`[data-miss="${key}"]`);
    if (!node) return;
    node.hidden = !on;
    if (on) node.textContent = message || missed[current] || missed.am;
  }

  function translationField(code, key) {
    const language = [...document.querySelectorAll("[name$='-language']")].find(
      (field) => field.value === code && field.name.includes("translations-"),
    );
    if (!language) return undefined;
    const prefix = language.name.slice(0, -"language".length);
    return document.getElementsByName(`${prefix}${key}`)[0] || null;
  }

  function blank(field) {
    return !String(field?.value || "").trim();
  }

  function imageRows() {
    return rows("images").filter((row) => !row.querySelector("[name$='-DELETE']")?.checked);
  }

  function hasImage() {
    return imageRows().some((row) => {
      const file = row.querySelector("input[type='file']");
      // Unfold renders the hidden ID in a different row from the file widget.
      const prefix = file?.name.replace(/-image$/, "");
      const id = prefix && document.getElementsByName(`${prefix}-id`)[0];
      return file?.files?.length || (id?.value && !row.querySelector("input[name$='-clear']")?.checked);
    });
  }

  function problems() {
    const found = [];
    const check = (key, field, lang) => {
      if (!field || blank(field) || !field.validity.valid || serverErrors.has(field.name)) {
        found.push({ key, field, lang, message: field && serverErrors.get(field.name) });
      }
    };
    ["sku", "category", "price"].forEach((key) => check(key, document.getElementById(`id_${key}`)));
    check("name", translationField("am", "name"), "am");
    if (!hasImage()) found.push({ key: "image", field: imageRows()[0]?.querySelector("input[type='file']") });
    // Include actual server validation errors, including non-empty duplicate SKU and invalid files.
    serverErrors.forEach((message, name) => {
      const field = document.getElementsByName(name)[0];
      if (!field || found.some((item) => item.field === field)) return;
      const lang = ["am", "en", "ru"].find((code) => translationField(code, fieldKey(field)) === field);
      found.push({ key: fieldKey(field), field, lang, message });
    });
    return found;
  }

  function showProblems(found) {
    checking = true;
    const first = found[0];
    place(first?.lang || current);
    if (first?.field) {
      const target = first.field.classList.contains("select2-hidden-accessible")
        ? first.field.nextElementSibling : first.field;
      target?.scrollIntoView({ block: "center" });
      if (target === first.field) first.field.focus({ preventScroll: true });
    } else document.querySelector(".pd-miss:not([hidden])")?.scrollIntoView({ block: "center" });
  }

  function collectServerErrors() {
    const form = document.getElementById("pd-editor")?.closest("form");
    if (!form) return;
    form.querySelectorAll("input, textarea, select").forEach((field) => {
      if (!field.name || field.type === "hidden") return;
      const container = field.closest(`.field-${CSS.escape(fieldKey(field))}`) || field.closest("td") || field.parentElement;
      const error = container?.querySelector(".errorlist, .mt-1.text-red-600.text-sm");
      if (field.getAttribute("aria-invalid") === "true" || container?.classList.contains("errors") || error) {
        serverErrors.set(field.name, error?.textContent?.trim() || "");
      }
    });
  }

  function paintEditor(code) {
    document.querySelectorAll("#pd-editor input, #pd-editor textarea, #pd-editor select").forEach((field) => {
      paintField(field, code);
    });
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
    placePanels(code);
    placeImages();
    paintEditor(code);
    paintStock(code);
    paintMarks(code);
    park("translations-group");
    park("sizes-group");
    park("panels-group");
    if (checking) applyMiss();
  }

  function applyMiss() {
    ["sku", "category", "price", "name", "description", "image"].forEach((key) => setMiss(key, false));
    if (!checking) return;
    paintEditor(current);
    const issues = problems();
    issues.forEach((item) => {
      if (item.lang && item.lang !== current) return;
      setMiss(item.key, true, item.message);
      if (item.field) {
        item.field.classList.add("is-empty");
        item.field.setAttribute("aria-invalid", "true");
        if (item.field.type === "file") item.field.closest("td")?.classList.add("pd-file-invalid");
        const select2 = item.field.nextElementSibling;
        if (select2?.classList.contains("select2-container")) select2.classList.add("is-empty");
      }
    });
    imageRows().forEach((row) => {
      const file = row.querySelector("input[type='file']");
      if (file && !issues.some((item) => item.field === file)) {
        file.classList.remove("is-empty");
        file.removeAttribute("aria-invalid");
        file.closest("td")?.classList.remove("pd-file-invalid");
      }
    });
  }

  function watch() {
    const root = document.getElementById("pd-editor");
    if (!root || root.dataset.emptyBound) return;
    root.dataset.emptyBound = "1";
    const onEdit = (event) => {
      const field = event.target;
      if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement || field instanceof HTMLSelectElement) {
        serverErrors.delete(field.name);
        if (field.id === "id_in_stock") paintStock(current);
        paintField(field, current);
        if (checking) applyMiss();
      }
    };
    root.addEventListener("input", onEdit);
    root.addEventListener("change", onEdit);
    const category = document.getElementById("id_category");
    if (category && window.django?.jQuery) window.django.jQuery(category).on("change", () => onEdit({ target: category }));
  }

  function guardSubmit(event) {
    const found = problems();
    if (!found.length) {
      checking = false;
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    showProblems(found);
  }

  function boot() {
    collectServerErrors();
    document.querySelectorAll(".pd-langs button").forEach((button) => {
      button.addEventListener("click", () => place(button.dataset.lang));
    });
    document.addEventListener("formset:added", () => place(current));
    const form = document.getElementById("pd-editor")?.closest("form");
    form?.addEventListener("click", (event) => {
      const button = event.target.closest?.("[type='submit']");
      if (!button || !form.contains(button)) return;
      guardSubmit(event);
    }, true);
    form?.addEventListener("submit", guardSubmit, true);
    watch();
    checking = serverErrors.size > 0;
    const serverLang = ["am", "en", "ru"].find((code) =>
      slots.some((key) => serverErrors.has(translationField(code, key)?.name)));
    place(serverLang || "am");
    window.setTimeout(() => place(current), 0);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
