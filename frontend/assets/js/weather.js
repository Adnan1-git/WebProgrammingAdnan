// weather.js

// Change this to match your backend base URL (e.g. "http://localhost/project/backend")
const API_BASE_URL = window.API_BASE_URL || '';

/* ------------------------------------------------------------------ */
/* Service layer: talks to the PHP backend (GET /weather?city=...)     */
/* ------------------------------------------------------------------ */
class WeatherApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'WeatherApiError';
    this.status = status;
  }
}

const WeatherService = {
  TIMEOUT_MS: 10000,

  async getWeatherByCity(city) {
    const trimmed = (city || '').trim();
    if (trimmed === '' || trimmed.length > 100) {
      throw new WeatherApiError('Please enter a city name (max 100 characters).', 400);
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.TIMEOUT_MS);

    try {
      const url = `${API_BASE_URL}/weather?` + new URLSearchParams({ city: trimmed });
      const response = await fetch(url, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });

      let data = null;
      try {
        data = await response.json();
      } catch (_) {
        // Non-JSON response; handled below
      }

      if (!response.ok) {
        const message = (data && data.error) || 'Failed to load weather data.';
        throw new WeatherApiError(message, response.status);
      }

      if (!data || typeof data.temperature === 'undefined') {
        throw new WeatherApiError('Received an invalid response from the server.', 502);
      }

      return data;
    } catch (err) {
      if (err instanceof WeatherApiError) throw err;
      if (err.name === 'AbortError') {
        throw new WeatherApiError('The request timed out. Please try again.', 504);
      }
      throw new WeatherApiError('Could not reach the server.', 0);
    } finally {
      clearTimeout(timer);
    }
  },
};

/* ------------------------------------------------------------------ */
/* UI layer: wires the form to the service and renders the result      */
/* ------------------------------------------------------------------ */
const WeatherUI = {
  init() {
    this.form = document.getElementById('weather-form');
    this.input = document.getElementById('weather-city');
    this.button = document.getElementById('weather-submit');
    this.result = document.getElementById('weather-result');
    this.errorBox = document.getElementById('weather-error');

    if (!this.form) return; // Page doesn't contain the weather widget

    this.form.addEventListener('submit', (e) => {
      e.preventDefault();
      this.search(this.input.value);
    });
  },

  async search(city) {
    this.clearError();this.setLoading(true);

    try {
      const weather = await WeatherService.getWeatherByCity(city);
      this.render(weather);
    } catch (err) {
      this.result.hidden = true;
      this.showError(err.message);
    } finally {
      this.setLoading(false);
    }
  },

  render(w) {
    const set = (id, text) => {
      document.getElementById(id).textContent = text;
    };
    const dash = (v, suffix = '') => (v === null || v === undefined ? '—' : `${v}${suffix}`);

    set('weather-location', w.country ? `${w.city}, ${w.country}` : w.city);
    set('weather-temp', dash(w.temperature, ' °C'));
    set('weather-feels', dash(w.feels_like, ' °C'));
    set('weather-humidity', dash(w.humidity, ' %'));
    set('weather-wind', dash(w.wind_speed, ' m/s'));
    set('weather-desc', w.description ? w.description : '—');

    this.result.hidden = false;
  },

  setLoading(isLoading) {
    this.button.disabled = isLoading;
    this.button.textContent = isLoading ? 'Loading...' : 'Get weather';
  },

  showError(message) {
    this.errorBox.textContent = message;
    this.errorBox.hidden = false;
  },

  clearError() {
    this.errorBox.textContent = '';
    this.errorBox.hidden = true;
  },
};

document.addEventListener('DOMContentLoaded', () => WeatherUI.init());