# WeatherNow — Live Weather App

A responsive weather dashboard built with HTML, CSS, and vanilla JavaScript. It uses the OpenWeatherMap API to show current weather conditions and a five-day forecast.

## Features

- Search for cities around the world
- Current temperature in Celsius
- Weather condition and dynamic weather icon
- Humidity, wind speed, pressure, and feels-like temperature
- Five-day forecast cards
- Loading indicator and helpful error messages
- Weather-dependent background gradients
- Responsive layout for mobile and desktop

## Project files

- `index.html` — page structure
- `style.css` — layout, styling, and responsive design
- `script.js` — API requests and rendering

## Setup

1. Create a free account at [OpenWeatherMap](https://openweathermap.org/).
2. Generate an API key from your account.
3. Open `script.js`.
4. Replace `YOUR_OPENWEATHERMAP_API_KEY` with your API key.
5. Save the file.
6. Open `index.html` in a browser. If the browser blocks requests from a local file, run the folder using VS Code Live Server.

## API endpoints

- Current weather: `https://api.openweathermap.org/data/2.5/weather`
- Five-day forecast: `https://api.openweathermap.org/data/2.5/forecast`

Both requests use metric units, so temperatures are in Celsius and wind speed is in metres per second.

## Note about API keys

Do not publish your personal API key in a public GitHub repository. For a production application, make API requests through a backend service and keep the key in a server-side environment variable.
