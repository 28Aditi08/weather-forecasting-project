const cityInput = document.getElementById('cityInput');
const getWeatherBtn = document.getElementById('getWeatherBtn');
const weatherResult = document.getElementById('weatherResult');
const errorDiv = document.getElementById('error');

// ✅ Replace with your own OpenWeatherMap API key
const apiKey = "8d79d5fba3e32df3cdfab9cfb59c8df9";

getWeatherBtn.addEventListener('click', () => {
  const city = cityInput.value.trim();
  if (!city) {
    displayError('Please enter a city name.');
    return;
  }
  fetchWeather(city);
});

cityInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') getWeatherBtn.click();
});

function displayError(message) {
  errorDiv.textContent = message;
  weatherResult.innerHTML = '';
}

function clearError() {
  errorDiv.textContent = '';
}

function showLoading() {
  weatherResult.innerHTML = '<div class="loading-spinner"></div>';
}

async function fetchWeather(city) {
  clearError();
  showLoading();

  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`
    );

    if (!response.ok) {
      if (response.status === 404) throw new Error('City not found.');
      else throw new Error('Unable to fetch weather data.');
    }

    const data = await response.json();
    displayWeather(data);
  } catch (err) {
    displayError(err.message);
  }
}

function displayWeather(data) {
  const { name, main, weather, wind } = data;
  const iconUrl = `https://openweathermap.org/img/wn/${weather[0].icon}@2x.png`;

  weatherResult.innerHTML = `
    <h2>${name}</h2>
    <img src="${iconUrl}" alt="${weather[0].description}" />
    <div class="temp">${Math.round(main.temp)}°C</div>
    <div class="description">${weather[0].description}</div>
    <div class="details">
      Feels like: ${Math.round(main.feels_like)}°C<br />
      Humidity: ${main.humidity}%<br />
      Pressure: ${main.pressure} hPa<br />
      Wind speed: ${wind.speed} m/s
    </div>
  `;
}

// 🕒 Show current date and time
function updateDateTime() {
  const now = new Date();
  const options = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  };
  document.getElementById('datetime').textContent = now.toLocaleString(undefined, options);
}
setInterval(updateDateTime, 1000);
updateDateTime();

// 📍 Detect user location (optional)
function getUserLocation() {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(async (position) => {
      const { latitude: lat, longitude: lon } = position.coords;

      try {
        const res = await fetch(
          `https://api.openweathermap.org/geo/1.0/reverse?lat=${lat}&lon=${lon}&limit=1&appid=${apiKey}`
        );
        const data = await res.json();
        const city = data[0]?.name || "your area";
        document.getElementById('locationInfo').textContent = `📍 Current Location: ${city}`;
      } catch {
        document.getElementById('locationInfo').textContent = `📍 Location not available`;
      }
    }, () => {
      document.getElementById('locationInfo').textContent = `📍 Location access denied`;
    });
  } else {
    document.getElementById('locationInfo').textContent = `📍 Geolocation not supported`;
  }
}
getUserLocation();
