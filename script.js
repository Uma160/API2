// Получаем элементы из DOM
const input = document.querySelector("#cityInput");
const btn = document.querySelector("#searchBtn");
const geoBtn = document.querySelector("#geoBtn");
const loader = document.querySelector("#loader");
const result = document.querySelector("#result");
const errorBox = document.querySelector("#error");

const elCity = document.querySelector("#cityName");
const elTemp = document.querySelector("#temperature");
const elText = document.querySelector("#weatherText");
const elEmoji = document.querySelector("#weatherEmoji");
const elWind = document.querySelector("#wind");
const elHum = document.querySelector("#humidity");
const elTZ = document.querySelector("#timezone");
const elUpd = document.querySelector("#updated");
const elForecast = document.querySelector("#forecast");

// Словарь: код погоды → текст и эмодзи
const WEATHER = {
  0: { text: "Ясно", emoji: "☀️" },
  1: { text: "Преимущественно ясно", emoji: "🌤️" },
  2: { text: "Переменная облачность", emoji: "⛅" },
  3: { text: "Пасмурно", emoji: "☁️" },
  45: { text: "Туман", emoji: "🌫️" },
  48: { text: "Изморозь", emoji: "🌫️" },
  51: { text: "Лёгкая морось", emoji: "🌦️" },
  53: { text: "Морось", emoji: "🌦️" },
  55: { text: "Сильная морось", emoji: "🌧️" },
  61: { text: "Лёгкий дождь", emoji: "🌦️" },
  63: { text: "Дождь", emoji: "🌧️" },
  65: { text: "Ливень", emoji: "🌧️" },
  71: { text: "Снег", emoji: "🌨️" },
  73: { text: "Снегопад", emoji: "❄️" },
  75: { text: "Сильный снег", emoji: "❄️" },
  80: { text: "Ливневый дождь", emoji: "🌧️" },
  95: { text: "Гроза", emoji: "⛈️" },
};

// Событие: клик по кнопке
btn.addEventListener("click", () => {
  const city = input.value.trim();
  if (!city) {
    showError("Введите название города");
    return;
  }
  loadByCity(city);
});

// Событие: Enter в поле ввода
input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") btn.click();
});

// Событие: клик по кнопке геолокации
if (geoBtn) {
  geoBtn.addEventListener("click", () => {
    if (!navigator.geolocation) {
      showError("Браузер не поддерживает геолокацию");
      return;
    }

    toggleLoading(true);
    hideError();

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const latitude = pos.coords.latitude;
          const longitude = pos.coords.longitude;

          const wUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;

          const wRes = await fetch(wUrl);
          if (!wRes.ok) throw new Error("Не удалось получить погоду");

          const wData = await wRes.json();

          renderCurrent(
            {
              name: "Моё местоположение",
              country: "",
              timezone: wData.timezone,
            },
            wData.current,
            wData.timezone
          );
          renderForecast(wData.daily);
        } catch (err) {
          showError(err.message || "Что-то пошло не так");
        } finally {
          toggleLoading(false);
        }
      },
      () => {
        toggleLoading(false);
        showError("Не удалось получить геолокацию");
      }
    );
  });
}
// Событие: клик по быстрым городам
document.querySelectorAll(".quick-cities button").forEach((b) => {
  b.addEventListener("click", () => {
    const city = b.dataset.city;
    input.value = b.textContent;
    loadByCity(city);
  });
});

// Главная функция: загрузить погоду по названию города
async function loadByCity(city) {
  try {
    toggleLoading(true);
    hideError();

    // 1) Геокодинг: город → координаты
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      city
    )}&count=1&language=ru&format=json`;

    const geoRes = await fetch(geoUrl);
    if (!geoRes.ok) throw new Error("Ошибка геокодинга");

    const geoData = await geoRes.json();
    const place = geoData?.results?.[0];

    if (!place) throw new Error("Город не найден");

    const { latitude, longitude, name, country, timezone } = place;

    // 2) Погода: текущая + прогноз
    const wUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;

    const wRes = await fetch(wUrl);
    if (!wRes.ok) throw new Error("Не удалось получить погоду");

    const wData = await wRes.json();

    renderCurrent({ name, country, timezone }, wData.current, wData.timezone);
    renderForecast(wData.daily);
  } catch (err) {
    showError(err.message || "Что-то пошло не так");
  } finally {
    toggleLoading(false);
  }
}

// Отрисовка текущей погоды
function renderCurrent(place, current, tz) {
  const label = `${place.name}${place.country ? ", " + place.country : ""}`;
  const code = current?.weather_code;
  const wm = WEATHER[code] || { text: "Неизвестно", emoji: "❔" };

  elCity.textContent = label;
  elTemp.textContent =
    current?.temperature_2m != null
      ? Math.round(current.temperature_2m) + "°C"
      : "—";
  elText.textContent = wm.text;
  elEmoji.textContent = wm.emoji;
  elWind.textContent = current?.wind_speed_10m ?? "—";
  elHum.textContent = current?.relative_humidity_2m ?? "—";
  elTZ.textContent = tz ?? place?.timezone ?? "—";
  elUpd.textContent = new Date().toLocaleString();

  result.classList.remove("hidden");
}

// Отрисовка прогноза на 5 дней
function renderForecast(daily) {
  elForecast.innerHTML = "";
  if (!daily?.time?.length) return;

  const daysCount = Math.min(daily.time.length, 5);

  for (let i = 0; i < daysCount; i++) {
    const date = daily.time[i];
    const code = daily.weather_code?.[i];
    const tmax = daily.temperature_2m_max?.[i];
    const tmin = daily.temperature_2m_min?.[i];
    const wm = WEATHER[code] || { text: "—", emoji: "❔" };

    const div = document.createElement("div");
    div.className = "card-day";
    div.innerHTML = `
      <div class="date">${new Date(date).toLocaleDateString()}</div>
      <div class="emoji">${wm.emoji}</div>
      <div class="text">${wm.text}</div>
      <div class="temps">${Math.round(tmin)}° / ${Math.round(tmax)}°</div>
    `;
    elForecast.appendChild(div);
  }
}

// Показ/скрытие загрузки
function toggleLoading(v) {
  loader.classList.toggle("hidden", !v);
  if (v) result.classList.add("hidden");
}

// Показ ошибки
function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.remove("hidden");
  result.classList.remove("hidden");
}

// Скрыть ошибку
function hideError() {
  errorBox.textContent = "";
  errorBox.classList.add("hidden");
}

// Авто-загрузка погоды для Bishkek при старте
loadByCity("Bishkek");

// 1. Создаем кнопку средствами JS
// 1. Создаем кнопку средствами JS
// Находим уже существующую на странице кнопку «Сменить тему»
const themeBtn = document.querySelector("#theme-toggle");

const themes = [
  { bg: "#eef5fc", card: "#ffffff", text: "#000000" }, // Стандартная
  { bg: "#121212", card: "#1e1e1e", text: "#ffffff" }, // Тёмная
  { bg: "#fff3e0", card: "#ffffff", text: "#333333" }, // Тёплая
];
let themeIndex = 0;

if (themeBtn) {
  themeBtn.addEventListener("click", () => {
    themeIndex = (themeIndex + 1) % themes.length;
    const current = themes[themeIndex];

    // Меняем фон всей страницы
    document.documentElement.style.setProperty(
      "background",
      current.bg,
      "important"
    );
    document.body.style.setProperty("background", current.bg, "important");
    document.body.style.setProperty("color", current.text, "important");

    // Меняем фон и текст самой карточки с погодой
    const card = document.querySelector(".card");
    if (card) {
      card.style.setProperty("background", current.card, "important");
      card.style.setProperty("color", current.text, "important");
    }
  });
}
