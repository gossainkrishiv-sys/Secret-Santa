/* ==========================================================
   Secret Santa Wishlist: shared Firestore storage + animations
   ========================================================== */

const firebaseConfig = {
  apiKey: "AIzaSyCLo0woUW2rp4hWNTcKB3be12zPF2m-NSk",
  authDomain: "secret-santa-c9c90.firebaseapp.com",
  projectId: "secret-santa-c9c90",
  storageBucket: "secret-santa-c9c90.firebasestorage.app",
  messagingSenderId: "951656301333",
  appId: "1:951656301333:web:f1c4d7e5f93d7eb91c9f1c",
};

/* ---------- Firebase ---------- */
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const wishesRef = db.collection("wishes");

/* ---------- DOM ---------- */
const form = document.getElementById("wishForm");
const submitBtn = document.getElementById("submitBtn");
const grid = document.getElementById("wishGrid");
const chipsEl = document.getElementById("chips");
const searchEl = document.getElementById("search");
const emptyMsg = document.getElementById("emptyMsg");
const statusEl = document.getElementById("status");
const errorEl = document.getElementById("formError");
const statCount = document.getElementById("statCount");
const statTotal = document.getElementById("statTotal");
const toastEl = document.getElementById("toast");

/* ---------- State ---------- */
let wishes = [];
let activeCategory = "All";
let toastTimer = null;
let lastCount = -1;
let lastTotal = -1;

/* ---------- Live sync: everyone sees the same list ---------- */
wishesRef.orderBy("createdAt", "desc").onSnapshot(
  (snapshot) => {
    wishes = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    statusEl.hidden = true;
    render();
  },
  (err) => {
    console.error(err);
    statusEl.hidden = false;
    statusEl.classList.add("error");
    statusEl.textContent =
      "⚠️ Couldn't load wishes. Check the Firebase config and Firestore rules.";
    showToast("Couldn't connect to the wishlist database", true);
  }
);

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

function showToast(message, isError = false) {
  toastEl.textContent = message;
  toastEl.classList.toggle("error", isError);
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3000);
}

/* Count-up animation for the stats */
function animateNumber(el, from, to, format, duration = 700) {
  const start = performance.now();
  function frame(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(from + (to - from) * eased);
    el.textContent = format(value);
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function pulse(el) {
  el.classList.remove("pulse");
  void el.offsetWidth; // restart the animation
  el.classList.add("pulse");
}

/* Confetti burst when a wish is added */
function confettiBurst() {
  const pieces = 60;
  const palette = ["#e5484d", "#f0c14b", "#3fb950", "#58a6ff", "#bc8cff", "#ff7b72"];
  for (let i = 0; i < pieces; i++) {
    const el = document.createElement("span");
    el.className = "confetti-piece";
    el.style.background = palette[i % palette.length];
    el.style.setProperty("--dx", `${(Math.random() - 0.5) * 80}vw`);
    el.style.setProperty("--dy", `${-20 - Math.random() * 60}vh`);
    el.style.setProperty("--spin", `${Math.random() * 720 - 360}deg`);
    el.style.animationDelay = `${Math.random() * 0.15}s`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2000);
  }
}

/* ---------- Rendering ---------- */
function renderChips() {
  const categories = ["All", ...new Set(wishes.map((w) => w.interest))];
  chipsEl.innerHTML = "";
  categories.forEach((cat, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chip" + (cat === activeCategory ? " active" : "");
    btn.style.animationDelay = `${i * 50}ms`;
    btn.textContent = cat;
    btn.addEventListener("click", () => {
      activeCategory = cat;
      render();
    });
    chipsEl.appendChild(btn);
  });
}

function renderStats() {
  const total = wishes.reduce((sum, w) => sum + Number(w.cost || 0), 0);

  if (wishes.length !== lastCount) {
    animateNumber(statCount, Math.max(lastCount, 0), wishes.length, (v) => v);
    pulse(statCount);
    lastCount = wishes.length;
  }
  if (total !== lastTotal) {
    animateNumber(statTotal, Math.max(lastTotal, 0), total, formatINR);
    pulse(statTotal);
    lastTotal = total;
  }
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

  emptyMsg.hidden = visible.length > 0 || !statusEl.hidden ? true : false;
  if (statusEl.hidden && visible.length === 0) emptyMsg.hidden = false;

  renderChips();
  renderStats();
}

function buildCard(w, index) {
  const card = document.createElement("article");
  card.className = "wish";
  card.style.animationDelay = `${index * 70}ms`;

  const who = document.createElement("div");
  who.className = "who";

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.style.background = `linear-gradient(135deg, ${colorFor(w.name)}, #222)`;
  avatar.textContent = w.name.charAt(0).toUpperCase();

  const nameEl = document.createElement("span");
  nameEl.textContent = w.name;
  who.append(avatar, nameEl);

  const top = document.createElement("div");
  top.className = "wish-top";
  top.appendChild(who);

  const tag = document.createElement("span");
  tag.className = "tag";
  tag.textContent = w.interest;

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
  remove.addEventListener("click", async () => {
    if (!confirm(`Remove ${w.name}'s wish?`)) return;
    card.classList.add("removing");
    try {
      await wishesRef.doc(w.id).delete();
      showToast("Wish removed 🗑️");
    } catch (err) {
      console.error(err);
      card.classList.remove("removing");
      showToast("Couldn't remove the wish. Try again.", true);
    }
  });

  card.append(top, tag, product, price, remove);
  return card;
}

/* ---------- Add a wish ---------- */
function setLoading(isLoading) {
  submitBtn.disabled = isLoading;
  submitBtn.textContent = isLoading ? "Adding… 🎁" : "Add to wishlist 🎄";
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorEl.textContent = "";

  const name = document.getElementById("name").value.trim();
  const interest = document.getElementById("interest").value;
  const product = document.getElementById("product").value.trim();
  const cost = document.getElementById("cost").value;
  const link = document.getElementById("link").value.trim();

  if (!name || !interest || !product || cost === "") {
    errorEl.textContent = "Please fill in name, interest, product and cost.";
    form.classList.remove("shake");
    void form.offsetWidth;
    form.classList.add("shake");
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

  setLoading(true);
  try {
    await wishesRef.add({
      name,
      interest,
      product,
      cost: Number(cost),
      link,
      createdAt: Date.now(),
    });
    form.reset();
    activeCategory = "All";
    confettiBurst();
    showToast(`🎄 ${name}, your wish is on the list!`);
  } catch (err) {
    console.error(err);
    errorEl.textContent = "Couldn't save your wish. Check your internet and try again.";
    showToast("Save failed. Please try again.", true);
  } finally {
    setLoading(false);
  }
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
