// Compact, fixed-size sprites keep user images self-contained in recipe links.
const icons = [
  "🧋",
  "🍒",
  "🍦",
  "🍋",
  "🧊",
  "🌶️",
  "🍓",
  "🍫",
  "🌿",
  "⭐",
  "🍬",
  "🥝",
];
const presets = [
  ["Boba", 0, 1, 12],
  ["Cherry", 1, 3, 10],
  ["Cream", 2, 5, 8],
  ["Lemon", 3, 2, 15],
  ["Ice", 4, 5, 25],
  ["Chili", 5, 4, 25],
].map(([name, icon, index, value]) => ({
  name,
  icon,
  fx: Array.from({ length: 6 }, (_, i) => (i === index ? value : 0)),
}));
let toppings = [],
  pantry = [];
function checkedTop(t) {
  if (
    typeof t.name !== "string" ||
    !t.name.trim() ||
    t.name.length > 32 ||
    !Array.isArray(t.fx) ||
    t.fx.length !== 6 ||
    !t.fx.every((v) => Number.isInteger(v) && v >= 0 && v <= 100) ||
    !Number.isInteger(t.icon) ||
    !icons[t.icon]
  )
    throw Error();
  const out = { name: t.name.trim(), icon: t.icon, fx: t.fx };
  if (t.art !== undefined) {
    if (
      typeof t.art !== "string" ||
      t.art.length !== 1368 ||
      atob(t.art).length !== 1024
    )
      throw Error();
    out.art = t.art;
  }
  return out;
}
function checkedList(items) {
  if (!Array.isArray(items) || items.length > 3) throw Error();
  return items.map(checkedTop);
}
try {
  pantry = JSON.parse(localStorage.nightToppings || "[]").map(checkedTop);
} catch {}
function storeTops() {
  try {
    localStorage.nightToppings = JSON.stringify(pantry);
  } catch {
    tell("Storage unavailable. Copy your topping link to keep it.");
  }
}
function withToppings(list, extras) {
  const result = average(list);
  result.fx = result.fx.map((n, i) =>
    Math.min(100, n + extras.reduce((sum, t) => sum + t.fx[i], 0)),
  );
  return result;
}
function sprite(t) {
  const tile = document.createElement("canvas");
  tile.width = tile.height = 16;
  const pen = tile.getContext("2d");
  if (t.art) {
    const pixels = Uint8ClampedArray.from(atob(t.art), (c) => c.charCodeAt(0));
    pen.putImageData(new ImageData(pixels, 16, 16), 0, 0);
  } else {
    pen.font = "13px sans-serif";
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillText(icons[t.icon], 8, 8);
  }
  return tile;
}
function picture(t) {
  const img = new Image();
  img.src = sprite(t).toDataURL();
  img.alt = "";
  img.className = "topIcon";
  return img;
}
function drawExtras() {
  ctx.imageSmoothingEnabled = false;
  toppings.forEach((t, i) =>
    ctx.drawImage(
      sprite(t),
      143 + (i - (toppings.length - 1) / 2) * 20,
      57 + (i % 2) * 3,
      20,
      20,
    ),
  );
}
function renderExtras() {
  const row = $("#extras");
  row.replaceChildren();
  button(row, "＋ Toppings", () => {
    tab = 3;
    render();
    $("nav").scrollIntoView({ block: "nearest" });
  });
  toppings.forEach((t, i) => {
    const b = button(row, t.name + " ×", () => {
      toppings.splice(i, 1);
      render();
    });
    b.prepend(picture(t));
    b.title = "Remove " + t.name;
  });
}
function bonus(t) {
  return (
    labels
      .map((s, i) => (t.fx[i] ? s + " +" + t.fx[i] : ""))
      .filter(Boolean)
      .join(" · ") || "Decorative"
  );
}
function showPantry(grid) {
  const create = button(grid, "＋ New topping", () => topEditor());
  create.className = "createTop";
  for (const t of [...pantry, ...presets]) {
    const b = button(grid, t.name, () => topDetails(t));
    b.prepend(picture(t));
    const tag = document.createElement("em");
    tag.textContent = bonus(t);
    b.append(tag);
  }
}
function saveTop(t, original) {
  const index = pantry.indexOf(original);
  if (index < 0) pantry.unshift(t);
  else {
    pantry[index] = t;
    toppings = toppings.map((x) => (x === original ? t : x));
  }
  storeTops();
  tab = 3;
  render();
  topDetails(t);
}
function topDetails(t, importing = false) {
  view(importing ? "Import topping" : t.name);
  form.append(picture(t));
  if (importing) note(t.name);
  note(bonus(t));
  if (importing) {
    button(form, "Add to My toppings", () => saveTop(t), "mint");
    closeBtn();
    return;
  }
  button(
    form,
    "Add to glass",
    () => {
      modal.close();
      if (toppings.length >= 3)
        return tell("Remove a topping first. Three fit in a glass.");
      toppings.push(t);
      render();
      if (!cup.length) {
        tab = 0;
        render();
        tell("Now pour a drink.");
      }
      $("#extras").scrollIntoView({ block: "nearest" });
    },
    "mint",
  );
  button(form, "Taste topping", () => {
    modal.close();
    const peak = Math.max(...t.fx);
    render(peak ? t.fx.indexOf(peak) : 6);
    tell(t.name + " · " + bonus(t));
  });
  const owned = pantry.includes(t);
  button(form, owned ? "Edit topping" : "Customize copy", () => topEditor(t));
  shareControls(t, true);
  if (owned)
    button(
      form,
      "Delete topping",
      () => {
        if (
          !confirm(
            "Delete this topping from your shelf? Saved recipes keep their copies.",
          )
        )
          return;
        pantry = pantry.filter((x) => x !== t);
        storeTops();
        modal.close();
        render();
      },
      "danger",
    );
  closeBtn();
}
function topEditor(original) {
  view(pantry.includes(original) ? "Edit topping" : "New topping");
  const draft = original
    ? { ...original }
    : { icon: 0, fx: labels.map(() => 0) };
  const name = document.createElement("input");
  name.placeholder = "Topping name";
  name.required = true;
  name.maxLength = 32;
  name.value = draft.name || "";
  name.setAttribute("aria-label", "Topping name");
  const preview = document.createElement("div"),
    choices = document.createElement("div");
  choices.className = "choices";
  const update = () => preview.replaceChildren(picture(draft));
  update();
  form.append(name, preview, choices);
  let request = 0;
  icons.forEach((icon, i) =>
    button(choices, icon, () => {
      request++;
      delete draft.art;
      draft.icon = i;
      upload.value = "";
      save.disabled = false;
      update();
    }),
  );
  const upload = document.createElement("input");
  upload.type = "file";
  upload.accept = "image/png,image/jpeg,image/webp";
  const label = document.createElement("label");
  label.textContent = "Upload image · PNG, JPEG or WebP · 5 MB max";
  label.append(upload);
  form.append(label);
  note(
    "Shared as a 16 × 16 pixel icon. Each effect adds to your drink, up to 100.",
  );
  upload.onchange = async () => {
    const file = upload.files[0];
    if (!file) return;
    const id = ++request;
    save.disabled = true;
    try {
      if (
        file.size > 5242880 ||
        !["image/png", "image/jpeg", "image/webp"].includes(file.type)
      )
        throw Error();
      const img = await createImageBitmap(file);
      try {
        if (id !== request) return;
        const tile = document.createElement("canvas");
        tile.width = tile.height = 16;
        const pen = tile.getContext("2d"),
          scale = 16 / Math.max(img.width, img.height),
          w = img.width * scale,
          h = img.height * scale;
        pen.drawImage(img, (16 - w) / 2, (16 - h) / 2, w, h);
        draft.art = btoa(
          String.fromCharCode(...pen.getImageData(0, 0, 16, 16).data),
        );
        update();
      } finally {
        img.close();
      }
    } catch {
      if (id === request) {
        preview.textContent = "Choose a valid PNG, JPEG or WebP under 5 MB.";
        upload.value = "";
      }
    } finally {
      if (id === request) save.disabled = false;
    }
  };
  const sliders = labels.map((s, i) => {
    const label = document.createElement("label");
    label.textContent = s + " ";
    const value = document.createElement("output");
    value.value = draft.fx[i];
    const slider = document.createElement("input");
    slider.type = "range";
    slider.value = draft.fx[i];
    label.append(value, slider);
    form.append(label);
    return slider;
  });
  const save = button(form, "Save topping", () => {}, "mint");
  save.type = "submit";
  closeBtn();
  form.onsubmit = (e) => {
    e.preventDefault();
    if (save.disabled || !name.value.trim()) return;
    saveTop(
      checkedTop({
        ...draft,
        name: name.value,
        fx: sliders.map((s) => +s.value),
      }),
      original,
    );
  };
}
function recipeToppings(d) {
  if (!d.toppings?.length) return;
  note("Toppings · Tap to save a copy");
  for (const t of d.toppings) {
    const b = button(form, t.name, () => topDetails(t, true));
    b.prepend(picture(t));
  }
}
