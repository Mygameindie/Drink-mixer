const $ = (s) => document.querySelector(s),
  labels = ["Tipsy", "Energy", "Awake", "Fizz", "Hot", "Cold"];
const targets = [40, 45, 45, 45, 40, 45];
const base = [
  ["Moon Rum", "c586ff", 90, 0, 0, 0, 20, 0],
  ["Volt Pop", "f9e643", 0, 96, 12, 68, 0, 20],
  ["Cold Brew", "ee9153", 0, 15, 96, 0, 0, 55],
  ["Berry Fizz", "ff478b", 5, 56, 30, 95, 0, 15],
  ["Mint Tea", "49efad", 0, 12, 65, 0, 95, 0],
  ["Blue Wave", "439bff", 40, 25, 5, 15, 0, 80],
  ["Peach Soda", "ff996f", 0, 47, 15, 80, 0, 10],
  ["Star Wine", "e54272", 65, 0, 8, 12, 0, 0],
  ["Ice Water", "9aeaff", 0, 0, 0, 0, 0, 100],
].map(([name, c, ...fx]) => ({ name, c: "#" + c, fx }));
let shelf = [],
  cup = [],
  tab = 0,
  points = 0,
  round = 0,
  timer;
try {
  shelf = JSON.parse(localStorage.nightShelf || "[]").map((d) => {
    const item = clean(d);
    if (d.parts) item.parts = d.parts.map(clean);
    return item;
  });
  points = Number(localStorage.nightPoints) || 0;
} catch {}
function tell(msg) {
  $("#notice").textContent = msg;
  clearTimeout(timer);
  timer = setTimeout(() => ($("#notice").textContent = ""), 3400);
}
function persist() {
  try {
    localStorage.nightShelf = JSON.stringify(shelf);
    localStorage.nightPoints = points;
  } catch {
    tell("Storage full or unavailable. Copy the drink link to keep it.");
  }
}
function average(list) {
  const mean = (f) =>
    Math.round(list.reduce((a, d) => a + f(d), 0) / list.length);
  return {
    c:
      "#" +
      [1, 3, 5]
        .map((i) =>
          mean((d) => parseInt(d.c.slice(i, i + 2), 16))
            .toString(16)
            .padStart(2, "0"),
        )
        .join(""),
    fx: labels.map((_, i) => mean((d) => d.fx[i])),
  };
}
function recipe(list) {
  return list.map((d) => d.name).join(" + ");
}
const ctx = $("canvas").getContext("2d");
let blended = false;
let shaking = false;
function shake(done = () => {}) {
  if (shaking) return;
  if (cup.length < 2 || blended) return done();
  const color = withToppings(cup, toppings).c;
  const duration = matchMedia("(prefers-reduced-motion: reduce)").matches
    ? 0
    : 950;
  shaking = true;
  $("main").inert = true;
  $("#shake").textContent = "Mixing";
  const start = performance.now();
  function frame(now) {
    const t = duration ? Math.max(0, (now - start) / duration) : 1;
    if (t < 1) {
      scene(color, cup.length, -1, t);
      requestAnimationFrame(frame);
      return;
    }
    blended = true;
    shaking = false;
    $("main").inert = false;
    render();
    done();
  }
  requestAnimationFrame(frame);
}

function scene(color, level, mood = -1, t = 0) {
  function box(x, y, w, h, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  }
  let seed = 99;
  function rand(n) {
    seed = (seed * 16807) % 2147483647;
    return seed % n;
  }
  let sky = ctx.createLinearGradient(0, 0, 0, 120);
  ["#271657", "#7941ae", "#ea61a6", "#ffba78"].forEach((c, i) =>
    sky.addColorStop(i / 3, c),
  );
  box(0, 0, 300, 174, sky);
  for (let i = 0; i < 65; i++) {
    let x = rand(300),
      y = rand(67);
    box(x, y, 1, 1, "white");
    if (i % 9 === 0) {
      box(x - 1, y, 3, 1, "white");
      box(x, y - 2, 1, 5, "white");
    }
  }
  for (let y = -27; y < 28; y++) {
    let w = Math.round(Math.sqrt(729 - y * y));
    if (y < 3 || y % 5)
      box(206 - w, 60 + y, 2 * w, 1, y < 0 ? "#fff19b" : "#ffaf78");
  }
  for (let k = 0; k < 2; k++)
    for (let x = 0; x < 300;) {
      let w = 12 + rand(19),
        h = 57 + rand(46) + k * 20,
        c = k ? "#241844" : "#59317b";
      box(x, h, w, 150 - h, c);
      box(x + 4, h - 6, 5, 8, c);
      for (let j = x + 3; j < x + w - 2; j += 5)
        for (let y = h + 4; y < 130; y += 7)
          if (rand(3))
            box(j, y, 2, 3, ["#ff91be", "#966be3", "#65bfef"][rand(3)]);
      x += w;
    }
  box(0, 129, 300, 45, "#482453");
  box(0, 130, 300, 3, "#ff7caf");
  for (let y of [140, 154, 170]) box(0, y, 300, 2, "#301a43");
  for (let x = 0; x < 300; x += 26) {
    let y = Math.round(7 + 15 * Math.sin(x / 95));
    box(x, y, 26, 1, "#261839");
    box(x + 10, y, 2, 6, "#261839");
    box(x + 9, y + 5, 4, 5, "#ffe285");
    box(x + 7, y + 4, 8, 7, "#ffc06944");
  }
  let ink = "#190f33",
    fur = "#ab87ed";
  box(37, 108, 57, 21, ink);
  box(41, 111, 49, 18, fur);
  box(56, 112, 20, 17, "#ffe7e3");
  for (let i = 0; i < 19; i++) {
    for (let x of [36, 80]) {
      box(x, 68 + i, i + 4, 1, ink);
      box(x + 1, 72 + i, Math.max(0, i - 3), 1, "#ff96ba");
    }
  }
  box(32, 83, 72, 27, ink);
  box(38, 110, 60, 5, ink);
  box(36, 86, 64, 21, fur);
  box(41, 105, 54, 6, fur);
  for (let x of [48, 81]) {
    box(x, 91, 6, mood === 0 ? 2 : 9, ink);
    if (mood !== 0) box(x + 1, 91, 2, 3, "white");
    box(x - 3, 102, 10, 3, "#ff76ad");
    box(x - 4, 123, 15, 9, ink);
    box(x - 2, 125, 11, 6, fur);
  }
  box(65, 99, 5, 3, ink);
  box(61, 103, 4, 2, ink);
  box(70, 103, 4, 2, ink);
  if (mood >= 0) {
    ctx.fillStyle = "white";
    ctx.font = "bold 11px monospace";
    ctx.fillText(
      [
        "~ Hic! ~",
        "BOOST!",
        "Wide awake!",
        "Pop pop!",
        "Hot hot!",
        "Brrr!",
        "Chill...",
      ][mood],
      35,
      60,
    );
  }
  box(108, 148, 91, 6, ink);
  box(116, 145, 75, 4, "#bd65ba");
  // Keep the coaster fixed while the glass lifts, swings and settles.
  const lift = Math.sin(Math.PI * t);
  const swing = lift * Math.sin(10 * Math.PI * t);
  ctx.save();
  ctx.translate(153 + 21 * swing, 110 - 25 * lift + 4 * swing);
  ctx.rotate(0.29 * swing);
  ctx.translate(-153, -110);
  for (let i = 0; i < 46; i++)
    box(160 + (i >> 1), 97 - i, 3, 2, i % 8 < 4 ? "white" : "#ff4686");
  for (let y = 0; y < 74; y++) {
    let x = Math.floor(y / 9);
    box(121 + x, 73 + y, 64 - 2 * x, 1, "#ddfaff");
    if (y >= 3 && y < 69)
      box(
        124 + x,
        73 + y,
        58 - 2 * x,
        1,
        y < 69 - level * 11
          ? "#423265bb"
          : blended
            ? color
            : cup[Math.floor((68 - y) / 11)].c,
      );
  }
  if (t > 0) {
    ctx.globalAlpha = Math.min(1, t * 1.5);
    for (let y = 69 - level * 11; y < 69; y++) {
      const inset = Math.floor(y / 9);
      box(124 + inset, 73 + y, 58 - 2 * inset, 1, color);
    }
    ctx.globalAlpha = lift;
    for (let i = 0; i < 22; i++) {
      const rise = (i * 0.37 + t * 2) % 1;
      box(
        135 + ((i * 13) % 35) + 4 * swing,
        139 - rise * (level * 11 - 3),
        2,
        2,
        "#ffffffba",
      );
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const x = 153 + side * (40 + i * 6);
        const y = 84 + i * 13 + 6 * swing;
        box(x - 3, y, 7, 1, "#fff5bc");
        box(x, y - 3, 1, 7, "#fff5bc");
      }
    }
    ctx.globalAlpha = 1;
  }
  for (let [x, y] of [
    [136, 109],
    [152, 119],
    [158, 97],
  ]) {
    x -= 4 * swing;
    y -= 3 * Math.abs(swing);
    box(x, y, 13, 12, "#ffffff61");
    box(x + 2, y + 2, 7, 2, "#ffffffad");
  }
  box(129, 81, 3, 20, "#ffffffbc");
  box(122, 73, 62, 2, "white");
  if (level) {
    const [, , , fizz, hot, cold] = withToppings(cup, toppings).fx;
    for (let i = 0; i < Math.round(fizz / 6); i++) {
      const x = 135 + ((i * 17) % 37),
        y = 137 - ((i * 7 + t * 40) % (level * 11 - 4));
      box(x, y, 2, 2, "#fffee1");
    }
    for (let i = 0; i < Math.round(hot / 25); i++) {
      for (let j = 0; j < 17; j++) {
        const x = 132 + i * 12 + Math.round(2 * Math.sin(j / 3 + t * 10));
        box(x, 69 - j, 2, 1, "#ffead8bb");
      }
    }
    for (let i = 0; i < Math.round(cold / 20); i++) {
      const x = 133 + i * 10,
        y = 78 + (i % 2) * 6;
      box(x - 3, y, 7, 1, "#c7ffff");
      box(x, y - 3, 1, 7, "#ffffff");
      for (let a of [-2, 2])
        for (let b of [-2, 2]) box(x + a, y + b, 1, 1, "white");
    }
  }
  drawExtras();
  ctx.restore();
  for (let [x, h, c] of [
    [248, 45, "#46d4c4"],
    [269, 30, "#c463dc"],
    [229, 24, "#ff9683"],
  ]) {
    box(x, 131 - h, 16, h, ink);
    box(x + 4, 119 - h, 8, 13, ink);
    box(x + 2, 134 - h, 12, h - 6, c);
    box(x + 2, 110 + Math.floor((45 - h) / 3), 12, 8, "#ffeac9");
  }
}
const modal = $("dialog"),
  form = $("form");
function button(parent, title, action, cls = "") {
  let b = document.createElement("button");
  b.type = "button";
  b.textContent = title;
  b.className = cls;
  b.onclick = action;
  parent.append(b);
  return b;
}
function view(title) {
  form.replaceChildren();
  let h = document.createElement("h2");
  h.textContent = title;
  form.append(h);
  form.onsubmit = (e) => e.preventDefault();
  modal.showModal();
}
function note(s) {
  let p = document.createElement("p");
  p.textContent = s;
  form.append(p);
}
function closeBtn() {
  button(form, "Close", () => modal.close());
}
function render(mood = -1) {
  let d = cup.length
    ? withToppings(cup, toppings)
    : { c: "#ffffff", fx: labels.map(() => 0) };
  renderExtras();
  scene(d.c, cup.length, mood);
  $("#shake").disabled = cup.length < 2 || blended;
  $("#shake").textContent = blended ? "Mixed ✓" : "Shake";
  $("#count").textContent = cup.length + " / 6 pours";
  $("#mix").textContent = cup.length
    ? recipe(cup)
    : "Choose a bottle to start pouring.";
  $("#meters").innerHTML = labels
    .map(
      (l, i) =>
        '<div class="fx' +
        i +
        '">' +
        l +
        " " +
        d.fx[i] +
        "<progress max=100 value=" +
        d.fx[i] +
        "></progress></div>",
    )
    .join("");
  for (let id of ["undo", "taste", "save"]) $("#" + id).disabled = !cup.length;
  $("#order").innerHTML =
    "<strong>★ Order</strong> " +
    labels[round % labels.length] +
    " ≥ " +
    targets[round % labels.length] +
    " · 2+ different drinks";
  $("#score").textContent = "★ " + points + " pts";
  let nav = $("nav"),
    grid = $("#shelf");
  nav.replaceChildren();
  grid.replaceChildren();
  ["All", "Classics", "My drinks", "Toppings"].forEach((t, i) =>
    button(
      nav,
      t,
      () => {
        tab = i;
        render();
      },
      tab === i ? "on" : "",
    ),
  );
  if (tab === 3) return showPantry(grid);
  let list = tab === 1 ? base : tab === 2 ? shelf : [...shelf, ...base];
  if (!list.length) grid.textContent = "Save or import a drink to see it here.";
  for (let item of list) {
    let b = button(grid, item.name, () =>
      base.includes(item) ? pour(item) : details(item),
    );
    b.insertAdjacentHTML(
      "afterbegin",
      '<svg viewBox="0 0 32 40" shape-rendering="crispEdges"><ellipse cx="16" cy="37" rx="13" ry="2" fill="#19112e"/><path fill="' +
        item.c +
        '" stroke="#180e2c" stroke-width="2" d="M11 2h10v10h3v3h3v20H5V15h3v-3h3z"/><path fill="#fff" opacity=".7" d="M8 16h2v14H8zM13 7h2v5h-2z"/><path fill="#231538" d="M6 20h20v10H6zM10 4h12v3H10z"/><path fill="' +
        item.c +
        '" d="M16 21l5 4-5 4-5-4z"/></svg>',
    );
    let i = item.fx.indexOf(Math.max(...item.fx));
    b.insertAdjacentHTML(
      "beforeend",
      '<em class="fx' +
        i +
        '">' +
        (item.fx[i] ? labels[i] + " " + item.fx[i] : "Neutral") +
        "</em>",
    );
  }
}
function pour(d) {
  if (cup.length === 6) return tell("Glass full. Drink or undo a pour.");
  blended = false;
  if (d.toppings?.length) {
    if (toppings.length + d.toppings.length > 3)
      return tell("Remove toppings first. Three fit in a glass.");
    const attached = d.toppings.map((t) => ({ ...t }));
    toppings.push(...attached);
    cup.push({ name: d.name, ...average(d.parts), attached });
  } else cup.push(d);
  render();
}
function drink() {
  let { fx } = withToppings(cup, toppings),
    i = fx.indexOf(Math.max(...fx)),
    win =
      new Set(cup.map((x) => x.name)).size >= 2 &&
      fx[round % labels.length] >= targets[round % labels.length];
  if (win) {
    points += 100;
    round++;
    persist();
  }
  blended = false;
  cup = [];
  toppings = [];
  render(fx[i] ? i : 6);
  tell(
    (win ? "Order complete! +100 • " : "") +
      labels.map((s, j) => s + " " + fx[j]).join(" · "),
  );
}
function add(d) {
  shelf.unshift(d);
  tab = 2;
  persist();
  render();
}
function editor(blend) {
  view(blend ? "Save mix" : "New drink");
  form.insertAdjacentHTML(
    "beforeend",
    '<p><label>Drink name<input required maxlength=40 pattern=".*\\S.*" placeholder="Midnight punch"></label></p>',
  );
  if (blend) note(recipe([...cup, ...toppings]));
  else {
    form.insertAdjacentHTML(
      "beforeend",
      '<label>Color<input type=color value="#ab77ff"></label>',
    );
    labels.forEach((l) =>
      form.insertAdjacentHTML(
        "beforeend",
        "<label>" +
          l +
          " <output>0</output><input type=range value=0 min=0 max=100></label>",
      ),
    );
  }
  button(form, "Save drink", () => {}, "pink").type = "submit";
  closeBtn();
  form.onsubmit = (e) => {
    e.preventDefault();
    let name = form.elements[0].value.trim();
    if (!name) return;
    let d = blend
      ? {
          name,
          ...withToppings(cup, toppings),
          toppings: toppings.slice(),
          parts: cup.map(({ name, c, fx }) => ({ name, c, fx })),
        }
      : {
          name,
          c: $("input[type=color]").value,
          fx: Array.from(
            form.querySelectorAll("[type=range]"),
            (el) => +el.value,
          ),
        };
    add(d);
    modal.close();
    details(d);
  };
}
function details(d) {
  view(d.name);
  if (d.parts) note(recipe(d.parts));
  note(labels.map((s, i) => s + " " + d.fx[i]).join(" · "));
  button(
    form,
    "Pour",
    () => {
      modal.close();
      pour(d);
    },
    "mint",
  );
  shareControls(d);
  recipeToppings(d);
  if (d.parts)
    button(form, "Load recipe", () => {
      if (!cup.length || confirm("Replace current pours?")) {
        blended = false;
        cup = d.parts.slice();
        toppings = d.toppings?.slice() || [];
        render();
        modal.close();
      }
    });
  button(
    form,
    "Delete drink",
    () => {
      const index = shelf.indexOf(d);
      if (
        index < 0 ||
        !confirm(
          "Delete “" +
            d.name +
            "” from My drinks? Shared links will still work.",
        )
      )
        return;
      shelf.splice(index, 1);
      modal.close();
      persist();
      render();
    },
    "danger",
  );
  closeBtn();
}
function shareControls(d, isTop = false) {
  button(
    form,
    "Copy link",
    async () => {
      const link = shareLink(d, isTop);
      try {
        await navigator.clipboard.writeText(link);
        status.textContent = "Link copied. Send it to a friend!";
      } catch {
        status.textContent = "Select and copy the link below.";
        field.hidden = false;
        field.focus();
        field.select();
      }
    },
    "pink",
  );
  const status = document.createElement("p");
  status.textContent = "Anyone with this link can save and remix a copy.";
  const field = document.createElement("input");
  field.readOnly = field.hidden = true;
  field.setAttribute("aria-label", isTop ? "Topping link" : "Drink link");
  field.value = shareLink(d, isTop);
  form.append(status, field);
}
function clean(d) {
  if (
    typeof d.name !== "string" ||
    !d.name.trim() ||
    d.name.length > 40 ||
    typeof d.c !== "string" ||
    !/^#[a-f0-9]{6}$/i.test(d.c) ||
    !Array.isArray(d.fx) ||
    ![3, 6].includes(d.fx.length) ||
    !d.fx.every((x) => Number.isInteger(x) && x >= 0 && x <= 100)
  )
    throw Error();
  return {
    ...(d.toppings ? { toppings: checkedList(d.toppings) } : {}),
    name: d.name.trim(),
    c: d.c,
    fx: d.fx.length === 3 ? [...d.fx, 0, 0, 0] : d.fx,
  };
}
// Store the recipe in the URL fragment so sharing needs no server.
function shareLink(d, isTop = false) {
  const page =
    location.protocol === "file:"
      ? "https://mygameindie.github.io/Drink-mixer/"
      : location.origin + location.pathname;
  const data = new TextEncoder().encode(
    JSON.stringify(
      isTop
        ? { version: 3, topping: d }
        : { version: d.toppings?.length ? 3 : 2, drink: d },
    ),
  );
  return (
    page +
    "#drink=" +
    btoa(String.fromCharCode(...data))
      .replaceAll("+", "-")
      .replaceAll("/", "_")
      .replace(/=+$/, "")
  );
}

function previewLink(link) {
  try {
    if (link.length > 16384) throw Error();
    const url = new URL(link);
    if (
      !["https:", "http:"].includes(url.protocol) ||
      !/^#drink=[A-Za-z0-9_-]+$/.test(url.hash)
    )
      throw Error();
    const raw = atob(
      url.hash.slice(7).replaceAll("-", "+").replaceAll("_", "/"),
    );
    const bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0));
    const { version, drink, topping } = JSON.parse(
      new TextDecoder("utf-8", { fatal: true }).decode(bytes),
    );
    if (version === 3 && topping) return topDetails(checkedTop(topping), true);
    if (![1, 2, 3].includes(version)) throw Error();
    let d = clean(drink);
    if (d.toppings?.length && !drink.parts) throw Error();
    if (drink.parts !== undefined) {
      if (
        !Array.isArray(drink.parts) ||
        !drink.parts.length ||
        drink.parts.length > 6
      )
        throw Error();
      d.parts = drink.parts.map(clean);
      if (d.parts.some((p) => p.toppings)) throw Error();
      let a = withToppings(d.parts, d.toppings || []);
      if (a.c !== d.c || String(a.fx) !== String(d.fx)) throw Error();
    }
    view("Import drink");
    note(d.name);
    if (d.toppings?.length) note("Toppings · " + recipe(d.toppings));
    if (d.parts) note(recipe(d.parts));
    note(labels.map((label, i) => label + " " + d.fx[i]).join(" · "));
    button(
      form,
      "Add to My drinks",
      () => {
        add(d);
        modal.close();
        details(d);
      },
      "mint",
    );
    closeBtn();
  } catch {
    importDialog("Invalid link. Paste the full link from Copy link.");
  }
}

function importDialog(
  message = "Paste a drink or topping link to preview it.",
) {
  view("Import link");
  note(message);
  const input = document.createElement("input");
  input.placeholder = "https://…#drink=…";
  input.setAttribute("aria-label", "Drink link");
  input.required = true;
  input.maxLength = 16384;
  form.append(input);
  button(form, "Preview", () => {}, "mint").type = "submit";
  closeBtn();
  form.onsubmit = (e) => {
    e.preventDefault();
    previewLink(input.value.trim());
  };
}

function openSharedDrink() {
  if (!location.hash.startsWith("#drink=")) return;
  const link = location.href;
  history.replaceState(null, "", link.split("#")[0]);
  previewLink(link);
}
window.addEventListener("hashchange", openSharedDrink);
$("#importDrink").onclick = () => importDialog();
$("#newDrink").onclick = () => editor(false);
$("#undo").onclick = () => {
  blended = false;
  const removed = cup.pop();
  if (removed?.attached)
    toppings = toppings.filter((t) => !removed.attached.includes(t));
  render();
};
$("#shake").onclick = () => shake();
$("#save").onclick = () => shake(() => editor(true));
$("#taste").onclick = () => shake(drink);
form.addEventListener("input", ({ target }) => {
  if (target.type === "range")
    target.previousElementSibling.value = target.value;
});
render();

// Safari can allow pinch gestures even with a fixed viewport.
document.addEventListener("gesturestart", (event) => event.preventDefault(), {
  passive: false,
});

openSharedDrink();
