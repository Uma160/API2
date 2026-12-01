const themeBtn = document.querySelector("#themeBtn");
const lastUpdateEl = document.querySelector("#lastUpdate");
const refreshBtn = document.querySelector("#refreshBtn");
const countryInput = document.querySelector("#countryInput");
const searchBtn = document.querySelector("#searchBtn");
const searchError = document.querySelector("#searchError");
const searchResult = document.querySelector("#searchResult");
const mainRates = document.querySelector("#mainRates");
const convAmountEl = document.querySelector("#convAmount");
const convKgsEl = document.querySelector("#convKgs");

let kgsRates = {};
let lastUpdatedAt = null;
let currentRateFromKgs = null; // 1 KGS = rateFromKgs <currency>

const POPULAR_COUNTRIES = {
  кыргызстан: {
    name: "Кыргызстан",
    flag: "🇰🇬",
    code: "KGS",
    curName: "Кыргызский сом",
  },
  киргизия: {
    name: "Кыргызстан",
    flag: "🇰🇬",
    code: "KGS",
    curName: "Кыргызский сом",
  },
  россия: {
    name: "Россия",
    flag: "🇷🇺",
    code: "RUB",
    curName: "Российский рубль",
  },
  казахстан: {
    name: "Казахстан",
    flag: "🇰🇿",
    code: "KZT",
    curName: "Казахстанский тенге",
  },
  узбекистан: {
    name: "Узбекистан",
    flag: "🇺🇿",
    code: "UZS",
    curName: "Узбекский сум",
  },
  таджикистан: {
    name: "Таджикистан",
    flag: "🇹🇯",
    code: "TJS",
    curName: "Таджикский сомони",
  },
  турция: { name: "Турция", flag: "🇹🇷", code: "TRY", curName: "Турецкая лира" },
  сша: { name: "США", flag: "🇺🇸", code: "USD", curName: "Доллар США" },
  америка: { name: "США", flag: "🇺🇸", code: "USD", curName: "Доллар США" },
  китай: { name: "Китай", flag: "🇨🇳", code: "CNY", curName: "Китайский юань" },
  германия: { name: "Германия", flag: "🇩🇪", code: "EUR", curName: "Евро" },
  франция: { name: "Франция", flag: "🇫🇷", code: "EUR", curName: "Евро" },
  италия: { name: "Италия", flag: "🇮🇹", code: "EUR", curName: "Евро" },
  испания: { name: "Испания", flag: "🇪🇸", code: "EUR", curName: "Евро" },
  япония: { name: "Япония", flag: "🇯🇵", code: "JPY", curName: "Японская иена" },
  корея: {
    name: "Южная Корея",
    flag: "🇰🇷",
    code: "KRW",
    curName: "Южнокорейская вона",
  },
  "южная корея": {
    name: "Южная Корея",
    flag: "🇰🇷",
    code: "KRW",
    curName: "Южнокорейская вона",
  },
  оаэ: { name: "ОАЭ", flag: "🇦🇪", code: "AED", curName: "Дирхам ОАЭ" },
  дубай: { name: "ОАЭ", flag: "🇦🇪", code: "AED", curName: "Дирхам ОАЭ" },
  великобритания: {
    name: "Великобритания",
    flag: "🇬🇧",
    code: "GBP",
    curName: "Фунт стерлингов",
  },
  англия: {
    name: "Великобритания",
    flag: "🇬🇧",
    code: "GBP",
    curName: "Фунт стерлингов",
  },
  индия: { name: "Индия", flag: "🇮🇳", code: "INR", curName: "Индийская рупия" },
  грузия: {
    name: "Грузия",
    flag: "🇬🇪",
    code: "GEL",
    curName: "Грузинский лари",
  },
  азербайджан: {
    name: "Азербайджан",
    flag: "🇦🇿",
    code: "AZN",
    curName: "Азербайджанский манат",
  },
  беларусь: {
    name: "Беларусь",
    flag: "🇧🇾",
    code: "BYN",
    curName: "Белорусский рубль",
  },
  белоруссия: {
    name: "Беларусь",
    flag: "🇧🇾",
    code: "BYN",
    curName: "Белорусский рубль",
  },
  украина: {
    name: "Украина",
    flag: "🇺🇦",
    code: "UAH",
    curName: "Украинская гривна",
  },
  таиланд: { name: "Таиланд", flag: "🇹🇭", code: "THB", curName: "Тайский бат" },
  египет: {
    name: "Египет",
    flag: "🇪🇬",
    code: "EGP",
    curName: "Египетский фунт",
  },
};

/* ---------------- 1. Загрузка курсов ---------------- */

async function loadRates() {
  refreshBtn.disabled = true;
  refreshBtn.classList.add("loading");

  try {
    const res = await fetch(
      "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/kgs.json"
    );
    if (!res.ok) throw new Error("Ошибка загрузки курсов");

    const data = await res.json();
    kgsRates = data.kgs;
    lastUpdatedAt = Date.now();
    lastUpdateEl.dataset.apiDate = data.date;
    updateRelativeTime();

    const targetCurrencies = ["USD", "EUR", "KZT", "CNY"];
    targetCurrencies.forEach((code) => {
      const rate = kgsRates[code.toLowerCase()];
      if (rate) {
        const priceInKgs = (1 / rate).toFixed(2);
        const cardPrice = document.querySelector(`#card-${code} .price`);
        if (cardPrice) cardPrice.textContent = `${priceInKgs} KGS`;
      }
    });
  } catch (err) {
    lastUpdateEl.textContent =
      "Не удалось загрузить курсы валют. Проверьте интернет.";
    lastUpdateEl.removeAttribute("data-api-date");
    console.error(err);
  } finally {
    refreshBtn.disabled = false;
    refreshBtn.classList.remove("loading");
  }
}

function updateRelativeTime() {
  if (!lastUpdatedAt) return;
  const diff = Math.floor((Date.now() - lastUpdatedAt) / 1000);
  let text;
  if (diff < 5) text = "только что";
  else if (diff < 60) text = `${diff} сек назад`;
  else if (diff < 3600) text = `${Math.floor(diff / 60)} мин назад`;
  else text = `${Math.floor(diff / 3600)} ч назад`;

  const apiDate = lastUpdateEl.dataset.apiDate;
  lastUpdateEl.textContent = apiDate
    ? `Курсы на ${apiDate} · обновлено ${text}`
    : `Обновлено ${text}`;
}

refreshBtn.addEventListener("click", loadRates);
setInterval(updateRelativeTime, 30000);

/* ---------------- 2. Поиск страны ---------------- */

async function searchCountryCurrency() {
  const rawQuery = countryInput.value.trim();
  if (!rawQuery) {
    showError("Введите название страны");
    return;
  }

  hideError();
  searchResult.classList.add("hidden");

  const queryLower = rawQuery.toLowerCase();

  try {
    let countryName = "";
    let flag = "";
    let currencyCode = "";
    let currencyName = "";

    if (POPULAR_COUNTRIES[queryLower]) {
      const item = POPULAR_COUNTRIES[queryLower];
      countryName = item.name;
      flag = item.flag;
      currencyCode = item.code;
      currencyName = item.curName;
    } else {
      const encoded = encodeURIComponent(rawQuery);
      const url = `https://restcountries.com/v3.1/name/${encoded}?fields=name,translations,currencies,flags`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Страна не найдена. Проверьте написание.");

      const countries = await res.json();
      if (!Array.isArray(countries) || countries.length === 0) {
        throw new Error("Страна не найдена. Проверьте написание.");
      }

      const country = countries[0];
      countryName = country.translations?.rus?.common || country.name.common;
      flag = country.flags?.png || "🏳️";

      const currencies = country.currencies;
      if (!currencies || Object.keys(currencies).length === 0) {
        throw new Error("У этой страны нет официальной валюты");
      }
      currencyCode = Object.keys(currencies)[0];
      currencyName = currencies[currencyCode].name;
    }

    if (Object.keys(kgsRates).length === 0) {
      throw new Error("Курсы валют ещё загружаются, подождите секунду.");
    }

    const rateFromKgs = kgsRates[currencyCode.toLowerCase()];
    if (!rateFromKgs) {
      throw new Error(`Курс для валюты ${currencyCode} временно недоступен`);
    }

    const oneUnitInKgs = (1 / rateFromKgs).toFixed(2);
    const oneKgsInUnit = rateFromKgs.toFixed(4);

    document.querySelector(
      "#resCountryName"
    ).textContent = `${flag} ${countryName}`;
    document.querySelector("#resCurrencyName").textContent = currencyName;
    document.querySelector("#resCurrencyCode").textContent = currencyCode;
    document.querySelector("#convCurrency").textContent = currencyCode;
    document.querySelector(
      "#resToKgs"
    ).textContent = `1 ${currencyCode} = ${oneUnitInKgs} KGS (сом)`;
    document.querySelector(
      "#resFromKgs"
    ).textContent = `Обратный курс: 1 KGS = ${oneKgsInUnit} ${currencyCode}`;

    // Инициализируем конвертер
    currentRateFromKgs = rateFromKgs;
    convAmountEl.value = 1;
    convKgsEl.value = (1 / rateFromKgs).toFixed(2);

    searchResult.classList.remove("hidden");
  } catch (err) {
    showError(err.message);
  }
}

function showError(msg) {
  searchError.textContent = msg;
  searchError.classList.remove("hidden");
}

function hideError() {
  searchError.textContent = "";
  searchError.classList.add("hidden");
}

searchBtn.addEventListener("click", searchCountryCurrency);
countryInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") searchCountryCurrency();
});

/* ---------------- 3. Двунаправленный конвертер ---------------- */

convAmountEl.addEventListener("input", () => {
  if (currentRateFromKgs === null) return;
  const val = parseFloat(convAmountEl.value);
  convKgsEl.value = isNaN(val) ? "" : (val / currentRateFromKgs).toFixed(2);
});

convKgsEl.addEventListener("input", () => {
  if (currentRateFromKgs === null) return;
  const val = parseFloat(convKgsEl.value);
  convAmountEl.value = isNaN(val) ? "" : (val * currentRateFromKgs).toFixed(4);
});

/* ---------------- 4. Избранные валюты ---------------- */

const FAV_KEY = "favs";

function getFavorites() {
  try {
    const raw = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveFavorites(favs) {
  localStorage.setItem(FAV_KEY, JSON.stringify(favs));
}

function updateStarButtons() {
  const favs = getFavorites();
  mainRates.querySelectorAll(".fav-btn").forEach((btn) => {
    const code = btn.dataset.code;
    const active = favs.includes(code);
    btn.textContent = active ? "★" : "☆";
    btn.classList.toggle("active", active);
  });
}

function reorderCards() {
  const favs = getFavorites();
  const allCards = [...mainRates.querySelectorAll(".rate-card")];
  const kgsCard = allCards.find((c) => c.dataset.code === "KGS");
  const otherCards = allCards.filter((c) => c.dataset.code !== "KGS");

  const favCards = favs
    .map((code) => otherCards.find((c) => c.dataset.code === code))
    .filter(Boolean);
  const nonFavCards = otherCards.filter((c) => !favs.includes(c.dataset.code));

  // appendChild перемещает существующие узлы — без innerHTML = ''
  const ordered = [...(kgsCard ? [kgsCard] : []), ...favCards, ...nonFavCards];
  ordered.forEach((c) => mainRates.appendChild(c));

  updateStarButtons();
}

mainRates.addEventListener("click", (e) => {
  const btn = e.target.closest(".fav-btn");
  if (!btn) return;
  const code = btn.dataset.code;
  let favs = getFavorites();
  favs = favs.includes(code) ? favs.filter((c) => c !== code) : [...favs, code];
  saveFavorites(favs);
  reorderCards();
});

/* ---------------- 5. Тема с сохранением ---------------- */

const themes = [
  {
    bg: "#eef5fc",
    card: "#ffffff",
    text: "#1a1a1a",
    muted: "#666666",
    border: "#e0e0e0",
  },
  {
    bg: "#121212",
    card: "#1e1e1e",
    text: "#f5f5f5",
    muted: "#aaaaaa",
    border: "#333333",
  },
  {
    bg: "#fdf6e3",
    card: "#fffbf0",
    text: "#333333",
    muted: "#7a705c",
    border: "#e6dcc8",
  },
];

let themeIndex = 0;

function applyTheme(i) {
  themeIndex = i;
  const t = themes[i];
  const root = document.documentElement.style;
  root.setProperty("--bg-color", t.bg);
  root.setProperty("--card-bg", t.card);
  root.setProperty("--text-color", t.text);
  root.setProperty("--muted-color", t.muted);
  root.setProperty("--border-color", t.border);
  document.documentElement.setAttribute("data-theme", String(i));
  localStorage.setItem("themeIndex", i);
}

// Восстанавливаем сохранённую тему
(function initTheme() {
  const saved = parseInt(localStorage.getItem("themeIndex"), 10);
  themeIndex = !isNaN(saved) && saved >= 0 && saved < themes.length ? saved : 0;
  applyTheme(themeIndex);
})();

themeBtn.addEventListener("click", () => {
  applyTheme((themeIndex + 1) % themes.length);
});

/* ---------------- Запуск ---------------- */

reorderCards(); // применит избранное из localStorage
loadRates();
