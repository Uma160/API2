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

const openFavBtn = document.querySelector("#openFavBtn");
const favModal = document.querySelector("#favModal");
const closeFavBtn = document.querySelector("#closeFavBtn");
const favOverlay = document.querySelector("#favOverlay");
const favList = document.querySelector("#favList");
const saveSearchFavBtn = document.querySelector("#saveSearchFavBtn");

let kgsRates = {};
let lastUpdatedAt = null;
let currentRateFromKgs = null;
let allCountries = [];
let searchedCurrency = { code: "", flag: "", name: "" };

const POPULAR_COUNTRIES = {
  кыргызстан: { name: "Кыргызстан", flag: "🇰🇬", code: "KGS", curName: "Кыргызский сом" },
  киргизия: { name: "Кыргызстан", flag: "🇰🇬", code: "KGS", curName: "Кыргызский сом" },
  россия: { name: "Россия", flag: "🇷🇺", code: "RUB", curName: "Российский рубль" },
  казахстан: { name: "Казахстан", flag: "🇰🇿", code: "KZT", curName: "Казахстанский тенге" },
  узбекистан: { name: "Узбекистан", flag: "🇺🇿", code: "UZS", curName: "Узбекский сум" },
  таджикистан: { name: "Таджикистан", flag: "🇹🇯", code: "TJS", curName: "Таджикский сомони" },
  турция: { name: "Турция", flag: "🇹🇷", code: "TRY", curName: "Турецкая лира" },
  сша: { name: "США", flag: "🇺🇸", code: "USD", curName: "Доллар США" },
  америка: { name: "США", flag: "🇺🇸", code: "USD", curName: "Доллар США" },
  китай: { name: "Китай", flag: "🇨🇳", code: "CNY", curName: "Китайский юань" },
  германия: { name: "Германия", flag: "🇩🇪", code: "EUR", curName: "Евро" },
  франция: { name: "Франция", flag: "🇫🇷", code: "EUR", curName: "Евро" },
  италия: { name: "Италия", flag: "🇮🇹", code: "EUR", curName: "Евро" },
  испания: { name: "Испания", flag: "🇪🇸", code: "EUR", curName: "Евро" },
  япония: { name: "Япония", flag: "🇯🇵", code: "JPY", curName: "Японская иена" },
  корея: { name: "Южная Корея", flag: "🇰🇷", code: "KRW", curName: "Южнокорейская вона" },
  "южная корея": { name: "Южная Корея", flag: "🇰🇷", code: "KRW", curName: "Южнокорейская вона" },
  оаэ: { name: "ОАЭ", flag: "🇦🇪", code: "AED", curName: "Дирхам ОАЭ" },
  дубай: { name: "ОАЭ", flag: "🇦🇪", code: "AED", curName: "Дирхам ОАЭ" },
  великобритания: { name: "Великобритания", flag: "🇬🇧", code: "GBP", curName: "Фунт стерлингов" },
  англия: { name: "Великобритания", flag: "🇬🇧", code: "GBP", curName: "Фунт стерлингов" },
  индия: { name: "Индия", flag: "🇮🇳", code: "INR", curName: "Индийская рупия" },
  грузия: { name: "Грузия", flag: "🇬🇪", code: "GEL", curName: "Грузинский лари" },
  азербайджан: { name: "Азербайджан", flag: "🇦🇿", code: "AZN", curName: "Азербайджанский манат" },
  беларусь: { name: "Беларусь", flag: "🇧🇾", code: "BYN", curName: "Белорусский рубль" },
  белоруссия: { name: "Беларусь", flag: "🇧🇾", code: "BYN", curName: "Белорусский рубль" },
  украина: { name: "Украина", flag: "🇺🇦", code: "UAH", curName: "Украинская гривна" },
  таиланд: { name: "Таиланд", flag: "🇹🇭", code: "THB", curName: "Тайский бат" },
  египет: { name: "Египет", flag: "🇪🇬", code: "EGP", curName: "Египетский фунт" },
};

// ← Twemoji: заменяем эмодзи на SVG-картинки внутри переданного узла
function renderEmoji(root) {
  if (window.twemoji && root) {
    twemoji.parse(root, { folder: "svg", ext: ".svg" });
  }
}

async function loadCountriesData() {
  try {
    const res = await fetch("https://cdn.jsdelivr.net/gh/mledoze/countries@master/countries.json");
    if (res.ok) {
      allCountries = await res.json();
    }
  } catch (err) {
    console.warn("Не удалось загрузить справочник стран", err);
  }
}

function getFlagEmoji(countryCode) {
  if (!countryCode) return "🏳️";
  return countryCode.toUpperCase().replace(/./g, char =>
    String.fromCodePoint(127397 + char.charCodeAt())
  );
}

async function loadRates() {
  refreshBtn.disabled = true;
  refreshBtn.classList.add("loading");

  try {
    const res = await fetch("https://open.er-api.com/v6/latest/KGS");
    if (!res.ok) throw new Error("Ошибка загрузки курсов");

    const data = await res.json();
    kgsRates = {};
    for (const [code, rate] of Object.entries(data.rates)) {
      kgsRates[code.toLowerCase()] = rate;
    }

    lastUpdatedAt = Date.now();
    const apiDateObj = new Date(data.time_last_update_utc);
    lastUpdateEl.dataset.apiDate = apiDateObj.toLocaleDateString('ru-RU');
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

    renderFavoritesList();
  } catch (err) {
    lastUpdateEl.textContent = "Не удалось загрузить курсы валют. Проверьте интернет.";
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
  lastUpdateEl.textContent = apiDate ? `Курсы на ${apiDate} · обновлено ${text}` : `Обновлено ${text}`;
}

refreshBtn.addEventListener("click", loadRates);
setInterval(updateRelativeTime, 30000);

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
    let countryName = "", flag = "", currencyCode = "", currencyName = "";

    if (POPULAR_COUNTRIES[queryLower]) {
      const item = POPULAR_COUNTRIES[queryLower];
      countryName = item.name;
      flag = item.flag;
      currencyCode = item.code;
      currencyName = item.curName;
    } else if (allCountries.length > 0) {
      const found = allCountries.find(c =>
        (c.translations?.rus?.common && c.translations.rus.common.toLowerCase().includes(queryLower)) ||
        (c.name.common && c.name.common.toLowerCase().includes(queryLower)) ||
        (c.cca2 && c.cca2.toLowerCase() === queryLower)
      );

      if (!found) throw new Error("Страна не найдена. Проверьте написание.");
      countryName = found.translations?.rus?.common || found.name.common;
      flag = getFlagEmoji(found.cca2);

      const currencyKeys = Object.keys(found.currencies || {});
      if (currencyKeys.length === 0) throw new Error("У этой страны нет официальной валюты");

      currencyCode = currencyKeys[0];
      currencyName = found.currencies[currencyCode].name || currencyCode;
    } else {
      throw new Error("Справочник стран загружается. Подождите пару секунд.");
    }

    if (Object.keys(kgsRates).length === 0) throw new Error("Курсы валют ещё загружаются.");
    const rateFromKgs = kgsRates[currencyCode.toLowerCase()];
    if (!rateFromKgs) throw new Error(`Курс для валюты ${currencyCode} временно недоступен`);

    const oneUnitInKgs = (1 / rateFromKgs).toFixed(2);
    const oneKgsInUnit = rateFromKgs.toFixed(4);

    document.querySelector("#resCountryName").textContent = `${flag} ${countryName}`;
    document.querySelector("#resCurrencyName").textContent = currencyName;
    document.querySelector("#resCurrencyCode").textContent = currencyCode;
    document.querySelector("#convCurrency").textContent = currencyCode;
    document.querySelector("#resToKgs").textContent = `1 ${currencyCode} = ${oneUnitInKgs} KGS (сом)`;
    document.querySelector("#resFromKgs").textContent = `Обратный курс: 1 KGS = ${oneKgsInUnit} ${currencyCode}`;

    currentRateFromKgs = rateFromKgs;
    convAmountEl.value = 1;
    convKgsEl.value = (1 / rateFromKgs).toFixed(2);

    searchedCurrency = { code: currencyCode, flag, name: `${countryName} (${currencyCode})` };
    updateSearchFavButton();

    searchResult.classList.remove("hidden");
    renderEmoji(searchResult); // ← Twemoji
  } catch (err) {
    showError(err.message);
  }
}

function updateSearchFavButton() {
  if (!searchedCurrency.code) return;
  const favs = getFavorites();
  const isFav = !!favs[searchedCurrency.code];
  saveSearchFavBtn.textContent = isFav ? "★" : "☆";
  saveSearchFavBtn.classList.toggle("active", isFav);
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

const FAV_KEY = "favs_v2";

function getFavorites() {
  try {
    const raw = JSON.parse(localStorage.getItem(FAV_KEY));
    if (!raw) return {};
    return typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  } catch {
    return {};
  }
}

function saveFavorites(favs) {
  localStorage.setItem(FAV_KEY, JSON.stringify(favs));
}

function updateStarButtons() {
  const favs = getFavorites();
  mainRates.querySelectorAll(".fav-btn").forEach((btn) => {
    const code = btn.dataset.code;
    const active = !!favs[code];
    btn.textContent = active ? "★" : "☆";
    btn.classList.toggle("active", active);
  });
}

function renderFavoritesList() {
  const favs = getFavorites();
  const keys = Object.keys(favs);

  if (keys.length === 0) {
    favList.innerHTML = '<p class="empty-favs">У вас пока нет избранных валют.<br>Нажмите ☆ на карточке валюты или в поиске.</p>';
    return;
  }

  favList.innerHTML = "";
  keys.forEach(code => {
    const info = favs[code];
    const rate = kgsRates[code.toLowerCase()];
    let priceHtml = "Загрузка...";
    if (rate) priceHtml = `1 ${code} = ${(1 / rate).toFixed(2)} KGS`;

    const div = document.createElement("div");
    div.className = "fav-item";
    div.innerHTML = `
      <div class="fav-item-info">
        <h4>${info.flag || '🏳️'} ${info.name || code}</h4>
        <p>${priceHtml}</p>
      </div>
      <button class="fav-item-remove" data-code="${code}" title="Удалить">✖</button>
    `;
    favList.appendChild(div);
  });

  favList.querySelectorAll(".fav-item-remove").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const codeToRemove = e.target.dataset.code;
      let currentFavs = getFavorites();
      delete currentFavs[codeToRemove];
      saveFavorites(currentFavs);
      updateStarButtons();
      updateSearchFavButton();
      renderFavoritesList();
    });
  });

  renderEmoji(favList); // ← Twemoji
}

mainRates.addEventListener("click", (e) => {
  const btn = e.target.closest(".fav-btn");
  if (!btn) return;
  const code = btn.dataset.code;

  let favs = getFavorites();
  if (favs[code]) {
    delete favs[code];
  } else {
    const card = btn.closest(".rate-card");
    // Берём текст флага, даже если Twemoji уже заменил эмодзи на <img>
    const flagEl = card.querySelector(".flag");
    const img = flagEl.querySelector("img.emoji");
    const flag = img ? (img.getAttribute("alt") || "🏳️") : flagEl.textContent.trim();
    const name = card.querySelector("h3").textContent;
    favs[code] = { flag, name };
  }

  saveFavorites(favs);
  updateStarButtons();
  renderFavoritesList();
});

saveSearchFavBtn.addEventListener("click", () => {
  if (!searchedCurrency.code) return;
  const code = searchedCurrency.code;

  let favs = getFavorites();
  if (favs[code]) {
    delete favs[code];
  } else {
    favs[code] = { flag: searchedCurrency.flag, name: searchedCurrency.name };
  }

  saveFavorites(favs);
  updateStarButtons();
  updateSearchFavButton();
  renderFavoritesList();
});

openFavBtn.addEventListener("click", () => {
  renderFavoritesList();
  favModal.classList.remove("hidden");
});

function closeFavModal() {
  favModal.classList.add("hidden");
}

closeFavBtn.addEventListener("click", closeFavModal);
favOverlay.addEventListener("click", closeFavModal);

const themes = [
  { bg: "#eef5fc", card: "#ffffff", text: "#1a1a1a", muted: "#666666", border: "#e0e0e0" },
  { bg: "#121212", card: "#1e1e1e", text: "#f5f5f5", muted: "#aaaaaa", border: "#333333" },
  { bg: "#fdf6e3", card: "#fffbf0", text: "#333333", muted: "#7a705c", border: "#e6dcc8" },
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

(function initTheme() {
  const saved = parseInt(localStorage.getItem("themeIndex"), 10);
  themeIndex = !isNaN(saved) && saved >= 0 && saved < themes.length ? saved : 0;
  applyTheme(themeIndex);
})();

themeBtn.addEventListener("click", () => {
  applyTheme((themeIndex + 1) % themes.length);
});

updateStarButtons();
renderFavoritesList();
loadCountriesData();
loadRates();

// ← Twemoji: ждём загрузки библиотеки и парсим статичные флаги в #mainRates
function renderAllEmojiWhenReady() {
  if (window.twemoji) {
    renderEmoji(document.body);
  } else {
    setTimeout(renderAllEmojiWhenReady, 50);
  }
}
renderAllEmojiWhenReady();
