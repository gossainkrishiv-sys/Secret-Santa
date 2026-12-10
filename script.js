const STORAGE_KEY = "secretSantaWishlist";

const form = document.getElementById("wishForm");
const grid = document.getElementById("wishGrid");
const chipsEl = document.getElementById("chips");
const searchEl = document.getElementById("search");
const emptyMsg = document.getElementById("emptyMsg");
const errorEl = document.getElementById("formError");
const statCount = document.getElementById("statCount");
const statTotal = document.getElementById("statTotal");

let wishes = loadWishes();
let activeCategory = "All";

/* ---------- Storage ---------- */
function loadWishes() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}
function saveWishes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
}

/* ---------- Helpers ---------- */
const colors = ["#e5484d", "#f0c14b", "#3fb950", "#58a6ff", "#bc8cff", "#ff7b72", "#39d0d8"];
function colorFor(name) {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return colors[hash % colors.length];
}
function formatINR(n) {
  return "₹" + Number(n).toLocaleString("en-IN");
}
function isSafeUrl(value) {
  try {
    const u = new URL(value);
    return u.protocol === "http:" || u.protocol === "https:";
  } catch {
    return false;
  }
}

/* ---------- Rendering ---------- */
function renderChips() {
  const categories = ["All", ...new Set(wishes.map((w) => w.interest))];
  chipsEl.innerHTML = "";
  categories.forEach((cat) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip" + (cat === activeCategory ? " active" : "");
    btn.textContent = cat;
    btn.addEventListener("click", () => {
      activeCategory = cat;
      render();
    });
    chipsEl.appendChild(btn);
  });
}

function renderStats() {
  const total = wishes.reduce((sum, w) => sum + Number(w.cost), 0);
  statCount.textContent = wishes.length;
  statTotal.textContent = formatINR(total);
}

function render() {
  const query = searchEl.value.trim().toLowerCase();

  const visible = wishes.filter((w) => {
    const matchCat = activeCategory === "All" || w.interest === activeCategory;
    const matchQuery =
      !query ||
      w.name.toLowerCase().includes(query) ||
      w.product.toLowerCase().includes(query);
    return matchCat && matchQuery;
  });

  grid.innerHTML = "";
  visible.forEach((w, i) => grid.appendChild(buildCard(w, i)));

  emptyMsg.hidden = visible.length > 0;
  renderChips();
  renderStats();
}

function buildCard(w, index) {
  const card = document.createElement("article");
  card.className = "wish";
  card.style.animationDelay = `${index * 60}ms`;

  const top = document.createElement("div");
  top.className = "wish-top";

  const who = document.createElement("div");
  who.className = "who";
  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.style.background = `linear-gradient(135deg, ${colorFor(w.name)}, #222)`;
  avatar.textContent = w.name.charAt(0).toUpperCase();
  const nameEl = document.createElement("span");
  nameEl.textContent = w.name;
  who.append(avatar, nameEl);

  const tag = document.createElement("span");
  tag.className = "tag";
  tag.textContent = w.interest;

  top.append(who);
  card.append(top, tag);

  const product = document.createElement("div");
  product.className = "product";
  if (w.link && isSafeUrl(w.link)) {
    const a = document.createElement("a");
    a.href = w.link;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.textContent = w.product + " ↗";
    product.appendChild(a);
  } else {
    product.textContent = w.product;
  }

  const price = document.createElement("div");
  price.className = "price";
  price.textContent = formatINR(w.cost);

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "remove";
  remove.textContent = "🗑 Remove";
  remove.addEventListener("click", () => {
    if (confirm(`Remove ${w.name}'s wish?`)) {
      wishes = wishes.filter((x) => x.id !== w.id);
      saveWishes();
      render();
    }
  });

  card.append(product, price, remove);
  return card;
}

/* ---------- Events ---------- */
form.addEventListener("submit", (e) => {
  e.preventDefault();
  errorEl.textContent = "";

  const name = document.getElementById("name").value.trim();
  const interest = document.getElementById("interest").value;
  const product = document.getElementById("product").value.trim();
  const cost = document.getElementById("cost").value;
  const link = document.getElementById("link").value.trim();

  if (!name || !interest || !product || cost === "") {
    errorEl.textContent = "Please fill in name, interest, product and cost.";
    return;
  }
  if (Number(cost) < 0) {
    errorEl.textContent = "Cost can't be negative.";
    return;
  }
  if (link && !isSafeUrl(link)) {
    errorEl.textContent = "Please enter a valid link starting with http:// or https://";
    return;
  }

  wishes.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
    name,
    interest,
    product,
    cost: Number(cost),
    link,
    createdAt: Date.now(),
  });
  saveWishes();
  form.reset();
  activeCategory = "All";
  render();
});

searchEl.addEventListener("input", render);

/* ---------- Snowfall ---------- */
function startSnow() {
  const container = document.getElementById("snow");
  const flakes = ["❄", "❅", "❆", "✻"];
  const count = Math.min(40, Math.floor(window.innerWidth / 35));
  for (let i = 0; i < count; i++) {
    const s = document.createElement("span");
    s.className = "snowflake";
    s.textContent = flakes[i % flakes.length];
    s.style.left = Math.random() * 100 + "vw";
    s.style.fontSize = 10 + Math.random() * 18 + "px";
    s.style.animationDuration = 8 + Math.random() * 12 + "s";
    s.style.animationDelay = -Math.random() * 15 + "s";
    container.appendChild(s);
  }
}

startSnow();
render();
