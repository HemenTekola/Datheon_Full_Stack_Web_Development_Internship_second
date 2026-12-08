// 1. Get a free API key from https://openweathermap.org/api
// 2. Paste your key between the quotation marks below.
const API_KEY = "752e417e205306a38f5a8a3e8b8f8efa";

const form = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const searchButton = document.getElementById("search-button");
const statusBox = document.getElementById("status");
const weatherContent = document.getElementById("weather-content");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const city = cityInput.value.trim();

  if (!city) {
    showError("Please enter a city name.");
    cityInput.focus();
    return;
  }

  getWeather(city);
});

async function getWeather(city) {
  if (API_KEY === "YOUR_OPENWEATHERMAP_API_KEY") {
    showError("Add your OpenWeatherMap API key in script.js before searching.");
    return;
  }

  setLoading(true);
  clearStatus();

  try {
    const currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;

    const [currentResponse, forecastResponse] = await Promise.all([
      fetch(currentUrl),
      fetch(forecastUrl)
    ]);

    if (currentResponse.status === 404 || forecastResponse.status === 404) {
      throw new Error("City not found. Check the spelling and try again.");
    }
    if (currentResponse.status === 401 || forecastResponse.status === 401) {
      throw new Error("Your API key is invalid or not active yet. Check your key and try again.");
    }
    if (!currentResponse.ok || !forecastResponse.ok) {
      throw new Error("Weather service is temporarily unavailable. Please try again.");
    }

    const currentData = await currentResponse.json();
    const forecastData = await forecastResponse.json();

    displayCurrentWeather(currentData);
    displayForecast(forecastData);
    weatherContent.classList.remove("hidden");
    setBackground(currentData.weather[0].main, currentData.weather[0].icon);
  } catch (error) {
    weatherContent.classList.add("hidden");
    showError(error.message || "Something went wrong. Please try again.");
  } finally {
    setLoading(false);
  }
}

function displayCurrentWeather(data) {
  document.getElementById("city-name").textContent = `${data.name}, ${data.sys.country}`;
  document.getElementById("current-date").textContent =
    new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(new Date());
  document.getElementById("temperature").textContent = Math.round(data.main.temp);
  document.getElementById("description").textContent = data.weather[0].description;
  document.getElementById("humidity").textContent = `${data.main.humidity}%`;
  document.getElementById("wind").textContent = `${data.wind.speed} m/s`;
  document.getElementById("pressure").textContent = `${data.main.pressure} hPa`;
  document.getElementById("feels-like").textContent = `${Math.round(data.main.feels_like)}°C`;

  const icon = document.getElementById("current-icon");
  icon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
  icon.alt = data.weather[0].description;
}

function displayForecast(data) {
  // Group the API's 3-hour forecast entries by calendar date in the city's timezone.
  const timezoneOffset = data.city.timezone;
  const days = {};

  data.list.forEach((item) => {
    const cityDate = new Date((item.dt + timezoneOffset) * 1000);
    const dateKey = cityDate.toISOString().slice(0, 10);

    if (!days[dateKey]) days[dateKey] = [];
    days[dateKey].push(item);
  });

  const forecastDays = Object.values(days).slice(0, 5);
  const forecastList = document.getElementById("forecast-list");

  forecastList.innerHTML = forecastDays.map((entries) => {
    // Use the forecast closest to midday to represent each day.
    const representative = entries.reduce((best, item) => {
      const hour = new Date((item.dt + timezoneOffset) * 1000).getUTCHours();
      const bestHour = new Date((best.dt + timezoneOffset) * 1000).getUTCHours();
      return Math.abs(hour - 12) < Math.abs(bestHour - 12) ? item : best;
    });
    const date = new Date((representative.dt + timezoneOffset) * 1000);
    const dayName = new Intl.DateTimeFormat(undefined, { weekday: "short", timeZone: "UTC" }).format(date);
    const minTemp = Math.round(Math.min(...entries.map((entry) => entry.main.temp_min)));
    const maxTemp = Math.round(Math.max(...entries.map((entry) => entry.main.temp_max)));
    const iconCode = representative.weather[0].icon;
    const description = representative.weather[0].description;

    return `
      <article class="forecast-card">
        <div class="forecast-day">${dayName}</div>
        <img src="https://openweathermap.org/img/wn/${iconCode}@2x.png" alt="${description}" />
        <div class="forecast-description">${description}</div>
        <div class="forecast-temps"><span>${maxTemp}°</span><span class="low">${minTemp}°</span></div>
      </article>
    `;
  }).join("");
}

function setBackground(condition, iconCode) {
  document.body.classList.remove("sunny", "rainy", "cloudy", "night");

  if (iconCode && iconCode.endsWith("n")) {
    document.body.classList.add("night");
    return;
  }

  const weather = condition.toLowerCase();
  if (weather.includes("rain") || weather.includes("drizzle") || weather.includes("thunderstorm")) {
    document.body.classList.add("rainy");
  } else if (weather.includes("cloud") || weather.includes("mist") || weather.includes("fog") || weather.includes("haze")) {
    document.body.classList.add("cloudy");
  } else {
    document.body.classList.add("sunny");
  }
}

function setLoading(isLoading) {
  searchButton.disabled = isLoading;
  searchButton.innerHTML = isLoading ? '<span class="spinner"></span>Loading' : 'Search <span aria-hidden="true">→</span>';
}

function showError(message) {
  statusBox.textContent = message;
  statusBox.classList.add("error");
}

function clearStatus() {
  statusBox.textContent = "";
  statusBox.classList.remove("error");
}

// Load a sample city automatically after you add your API key.
if (API_KEY !== "YOUR_OPENWEATHERMAP_API_KEY") {
  cityInput.value = "Addis Ababa";
  getWeather("Addis Ababa");
}
