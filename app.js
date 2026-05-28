const API_KEY = '';
const searchBtn = document.getElementById('search-btn');
const cityInput = document.getElementById('city-input');
const currentWeatherDiv = document.getElementById('current-weather');

searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        getWeatherData(city);
    }
});

// Allow pressing "Enter" to trigger the search
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            getWeatherData(city);
        }
    }
});

async function getWeatherData(city) {
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`;
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error("City entry could not be located.");
        }
        const data = await response.json();
        displayCurrentWeather(data);
        await fetchForecastData(city);

    } catch (error) {
        currentWeatherDiv.innerHTML = `
            <div class="weather-card" style="border: 1px solid rgba(255,0,0,0.4)">
                <p class="error">⚠️ Error: ${error.message}. Please check your spelling and try again.</p>
            </div>
        `;
    }
}

function displayCurrentWeather(data) {

    // Safety check to prevent undefined errors
    if (!data || !data.weather || data.weather.length === 0) {
        currentWeatherDiv.innerHTML = `<p class="error">Invalid data structure received.</p>`;
        return;
    }

    // Dynamically retrieve official weather condition icons
    const iconUrl = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;

    currentWeatherDiv.innerHTML = `
        <div class="weather-card">
            <h2>${data.name}, ${data.sys.country}</h2>
            <img src="${iconUrl}" alt="${data.weather[0].description}" class="weather-icon">
            <p class="temp">${Math.round(data.main.temp)}°C</p>
            <p class="desc">${data.weather[0].description}</p>
            <div class="details">
                <p>Humidity: ${data.main.humidity}%</p>
                <p>Wind: ${data.wind.speed} m/s</p>
            </div>
        </div>
    `;
}

// fetchForecastData(city);

async function fetchForecastData(city) {
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`;
    try {
        const response = await fetch(forecastUrl);
        const data = await response.json();
        displayForecast(data);
    } catch (err) {
        console.error("Forecast fetch anomaly:", err);
    }
}

function displayForecast(data) {
    const container = document.getElementById('forecast-container');
    container.innerHTML = '';

    // Filter the array to extract one reading per day (every 24 hours / 8 slots)
    const dailyData = data.list.filter((item, index) => index % 8 === 0).slice(0, 5);

    dailyData.forEach(day => {
        const date = new Date(day.dt * 1000).toLocaleDateString('en-US', { weekday: 'short' });
        const icon = `https://openweathermap.org/img/wn/${day.weather[0].icon}.png`;

        container.innerHTML += `
            <div class="forecast-card">
                <h3>${date}</h3>
                <img src="${icon}" alt="forecast icon">
                <p>${Math.round(day.main.temp)}°C</p>
            </div>
        `;
    });
}