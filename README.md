Конвертер валют (KGS)

Лёгкое веб-приложение на чистом JavaScript (без сторонних библиотек и фреймворков) для отслеживания актуальных курсов валют по отношению к кыргызскому сому (KGS), поиска валют по странам и мгновенной двусторонней конвертации.

Основные возможности

Актуальные курсы основных валют: автоматическая загрузка и отображение стоимости USD, EUR, KZT и CNY в сомах (KGS), а также живой индикатор времени последнего обновления данных.

Умный поиск валюты по стране: мгновенный поиск по встроенному словарю популярных стран и городов (Кыргызстан, Россия, Казахстан, США, ОАЭ, Турция и др.) с автоматическим резервным запросом к внешнему REST API для всех остальных стран мира.

Двунаправленный калькулятор: пересчёт суммы в реальном времени как из иностранной валюты в KGS, так и из KGS в выбранную валюту.

Избранные валюты: возможность отмечать нужные карточки звёздочкой (★) для закрепления их в верхней части списка (сохраняется между сессиями в localStorage).

Переключение тем оформления: три встроенные цветовые схемы (светлая, тёмная и тёплая бежевая) на базе CSS-переменных с автоматическим сохранением выбора пользователя.

Используемые внешние API

Курсы валют: @fawazahmed0/currency-api (через jsDelivr CDN) + https://open.er-api.com/v6/latest/KGS — получение актуальных ежедневных кросс-курсов относительно KGS.
https://cdn.jsdelivr.net/gh/mledoze/countries@master/countries.json - страны  

Данные о странах: REST Countries API v3.1 — получение флагов, названий стран на русском языке и официальных кодов валют для стран, отсутствующих в локальном справочнике.

Архитектура кода и ключевые функции (script.js)

1. Загрузка и обновление курсов

loadRates() — асинхронно запрашивает актуальные курсы к KGS, обновляет цены в карточках основных валют (USD, EUR, KZT, CNY), фиксирует метку времени загрузки и управляет состоянием блокировки кнопки обновления.

updateRelativeTime() — запускается по таймеру каждые 30 секунд (setInterval) и динамически обновляет строку статуса с относительным временем последнего обновления (например, «только что», «5 мин назад»).

2. Поиск по странам и валютам

searchCountryCurrency() — обрабатывает поисковый запрос (по клику на кнопку или нажатию клавиши Enter). Сначала проверяет локальный словарь POPULAR_COUNTRIES для моментального ответа без задержек, а при отсутствии совпадений обращается к REST Countries API. Отображает прямой и обратный курсы, флаг страны и инициализирует поля конвертера.

showError(msg) / hideError() — управляют отображением понятных уведомлений об ошибках при пустом запросе, опечатках в названии страны или проблемах с сетью.

3. Двусторонняя конвертация

Обработчики события input для полей #convAmount и #convKgs — в реальном времени вычисляют и синхронизируют значения в обе стороны с использованием текущего курса currentRateFromKgs.

4. Управление избранным

getFavorites() / saveFavorites(favs) — считывают и сохраняют массив кодов избранных валют в localStorage под ключом "favs".

updateStarButtons() — синхронизируют визуальное состояние кнопок-звёздочек (★ / ☆) на всех карточках валют.

reorderCards() — перемещает существующие DOM-узлы карточек на месте с помощью appendChild (избегая полной перерисовки контейнера), удерживая KGS и избранные валюты в начале списка.

5. Система тем оформления

applyTheme(i) — применяет выбранную палитру из массива themes через обновление корневых CSS-переменных (--bg-color, --card-bg, --text-color, --muted-color, --border-color) и сохраняет индекс активной темы в localStorage.

initTheme() — самовызывающаяся функция (IIFE), которая восстанавливает сохранённую тему пользователя сразу при загрузке страницы.

Структура проекта

├── index.html   # Разметка страницы и DOM-структура приложения
├── style.css    # Стилизация и CSS-переменные для тем оформления
├── script.js    # Основная логика приложения, работа с API и состоянием
└── README.md    # Документация проекта


Инструкция по установке и запуску

Поскольку проект написан на чистом HTML, CSS и Vanilla JavaScript, установка зависимостей, сборщики проектов или серверная часть не требуются.

Вариант 1: Прямой запуск в браузере

Скачайте или склонируйте репозиторий на ваш компьютер:

git clone <ссылка-на-ваш-репозиторий>


Перейдите в папку с проектом и откройте файл index.html двойным кликом в любом современном браузере (Chrome, Firefox, Safari, Edge).


KGS Currency Converter

A lightweight, dependency-free web application built with Vanilla JavaScript for tracking live exchange rates against the Kyrgyzstani Som (KGS), searching currencies by country, and performing instant bidirectional conversions.

Key Features

Live Major Currency Rates: Automatically fetches and displays real-time exchange rates for USD, EUR, KZT, and CNY in KGS, complete with a live relative-time indicator showing when rates were last updated.

Smart Country-to-Currency Search: Instant lookup via an embedded dictionary of popular countries and cities (Kyrgyzstan, Russia, Kazakhstan, USA, UAE, Turkey, etc.), backed by an automatic fallback request to an external REST API for all other countries worldwide.

Bidirectional Calculator: Real-time two-way calculation allowing users to convert both from a foreign currency to KGS and from KGS to the selected currency.

Favorite Currencies: Pin frequently used currency cards to the top of the list using star toggles (★), persisted across browser sessions via localStorage.

Multi-Theme Switcher: Three built-in color palettes (Light, Dark, and Warm Sepia) powered by CSS custom properties with automatic preference saving.

External APIs Used

Exchange Rates: @fawazahmed0/currency-api (via jsDelivr CDN) — fetches daily cross-rates relative to KGS.

Country Metadata: REST Countries API v3.1 — retrieves country flags, Russian localized names, and official currency codes for countries not listed in the local dictionary.

Code Architecture & Core Functions (script.js)

1. Rate Fetching & Updates

loadRates() — Asynchronously fetches the latest exchange rates against KGS, updates the prices on the main currency cards (USD, EUR, KZT, CNY), records the fetch timestamp, and manages the refresh button's loading/disabled state.

updateRelativeTime() — Runs on a 30-second interval (setInterval) to dynamically update the status text with human-readable relative time (e.g., "just now", "5 min ago").

2. Country & Currency Search

searchCountryCurrency() — Handles search queries (triggered via button click or the Enter key). Checks the local POPULAR_COUNTRIES dictionary first for zero-latency results before falling back to the REST Countries API. Displays direct and inverse rates, the country flag, and initializes the converter inputs.

showError(msg) / hideError() — Controls user-friendly error alerts for empty queries, misspelled country names, or network failures.

3. Bidirectional Conversion

input event listeners on #convAmount and #convKgs — Compute and synchronize currency values in real time using the active currentRateFromKgs exchange rate.

4. Favorites Management

getFavorites() / saveFavorites(favs) — Read and persist the array of favorited currency codes in localStorage under the "favs" key.

updateStarButtons() — Synchronizes the visual state of star buttons (★ / ☆) across all currency cards.

reorderCards() — Reorders existing DOM nodes in place using appendChild (avoiding full container re-renders), keeping KGS and favorited currencies pinned at the top of the list.

5. Theme System

applyTheme(i) — Applies the selected palette from the themes array by updating root CSS custom properties (--bg-color, --card-bg, --text-color, --muted-color, --border-color) and saves the active theme index to localStorage.

initTheme() — Immediately Invoked Function Expression (IIFE) that restores the user's saved theme upon page load.

Project Structure

├── index.html   # Page markup and application DOM structure
├── style.css    # Styling and CSS custom properties for themes
├── script.js    # Core application logic, API integration, and state management
└── README.md    # Project documentation


Installation & Launch Instructions

Because this project is built with pure HTML, CSS, and Vanilla JavaScript, no package managers, build tools, or backend servers are required.

Option 1: Direct Browser Launch

Clone or download the repository to your local machine:

git clone <your-repository-url>


Navigate to the project directory and double-click index.html to open it in any modern web browser (Chrome, Firefox, Safari, Edge).

