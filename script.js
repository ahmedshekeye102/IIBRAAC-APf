const STORAGE_KEY = "liiskayga-suuqa-v2";
const CURRENCY_KEY = "liiskayga-suuqa-currency";
const form = document.getElementById("itemForm");
const nameInput = document.getElementById("itemName");
const qtyInput = document.getElementById("itemQty");
const priceInput = document.getElementById("itemPrice");
const currencySelect = document.getElementById("currency");
const list = document.getElementById("itemsList");
const empty = document.getElementById("emptyState");
const themeToggle = document.getElementById("themeToggle");

let items = [];
try { items = JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch { items = []; }
let currency = localStorage.getItem(CURRENCY_KEY) || "USD";
currencySelect.value = currency;

let theme = localStorage.getItem("iibraac-theme") || "light";
function applyTheme() {
  document.body.classList.toggle("dark-theme", theme === "dark");
  themeToggle.innerHTML = theme === "dark" ? "☀️ <span>White</span>" : "🌙 <span>Dark</span>";
  themeToggle.setAttribute("aria-label", theme === "dark" ? "U beddel muuqaalka iftiinka" : "U beddel muuqaalka mugdiga");
}
themeToggle.addEventListener("click", () => {
  theme = theme === "dark" ? "light" : "dark";
  localStorage.setItem("iibraac-theme", theme);
  applyTheme();
});
applyTheme();

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  render();
}
function money(value) {
  const amount = Number(value || 0);
  return currency === "USD"
    ? "$" + amount.toFixed(2)
    : amount.toLocaleString("en-US", { maximumFractionDigits: 2 }) + " Sh.So";
}
function render() {
  list.innerHTML = "";
  empty.hidden = items.length > 0;
  document.getElementById("totalItems").textContent = items.length;
  document.getElementById("boughtItems").textContent = items.filter(x => x.bought).length;
  document.getElementById("totalCost").textContent = money(items.reduce((sum, x) => sum + (Number(x.price) || 0) * (Number(x.qty) || 1), 0));
  document.getElementById("listHint").textContent = items.length ? `${items.length} shay ayaa ku jira liiskaaga.` : "Alaabta aad ku dartay ayaa halkan ka muuqanaysa.";

  items.forEach(item => {
    const row = document.createElement("article");
    row.className = "item" + (item.bought ? " done" : "");

    const check = document.createElement("input");
    check.type = "checkbox";
    check.className = "item-check";
    check.checked = item.bought;
    check.setAttribute("aria-label", "Calaamadee in la iibsaday");
    check.addEventListener("change", () => {
      item.bought = check.checked;
      save();
    });

    const info = document.createElement("div");
    info.className = "item-info";
    const title = document.createElement("span");
    title.className = "item-name";
    title.textContent = item.name;
    const meta = document.createElement("span");
    meta.className = "item-meta";
    meta.textContent = `Tiro: ${item.qty}`;
    info.append(title, meta);

    const price = document.createElement("span");
    price.className = "item-price";
    price.textContent = money((Number(item.price) || 0) * (Number(item.qty) || 1));

    const del = document.createElement("button");
    del.className = "delete-btn";
    del.type = "button";
    del.textContent = "×";
    del.title = "Tirtir alaabtan";
    del.setAttribute("aria-label", "Tirtir " + item.name);
    del.addEventListener("click", () => {
      items = items.filter(x => x.id !== item.id);
      save();
    });

    row.append(check, info, price, del);
    list.append(row);
  });
}

currencySelect.addEventListener("change", () => {
  currency = currencySelect.value;
  localStorage.setItem(CURRENCY_KEY, currency);
  render();
});

form.addEventListener("submit", event => {
  event.preventDefault();
  const name = nameInput.value.trim();
  const qty = Math.max(1, parseInt(qtyInput.value, 10) || 1);
  const price = Math.max(0, Number(priceInput.value) || 0);
  if (!name) return;
  items.push({ id: Date.now() + Math.random(), name, qty, price, bought: false });
  form.reset();
  qtyInput.value = 1;
  currencySelect.value = currency;
  nameInput.focus();
  save();
});
document.getElementById("clearBought").addEventListener("click", () => {
  items = items.filter(item => !item.bought);
  save();
});
render();
