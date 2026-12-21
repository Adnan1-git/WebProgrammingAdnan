/* ================= WEATHER ================= */
async function getWeather(city) {
  const geo = await fetch(
    'https://geocoding-api.open-meteo.com/v1/search?count=1&name=' + encodeURIComponent(city)
  ).then(r => r.json());

  if (!geo.results || !geo.results.length) throw new Error('Grad nije pronađen.');
  const p = geo.results[0];

  const w = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&current=temperature_2m`
  ).then(r => r.json());

  return { name: p.name, country: p.country, temp: w.current.temperature_2m };
}

document.addEventListener('submit', async (e) => {
  if (e.target.id !== 'weather-form') return;
  e.preventDefault();

  const city = document.getElementById('weather-city').value.trim();
  const out = document.getElementById('weather-result');
  if (!city) return;

  out.textContent = 'Učitavanje...';
  try {
    const r = await getWeather(city);
    out.innerHTML = `${r.name}, ${r.country}: <strong>${r.temp} °C</strong>`;
  } catch (err) {
    out.textContent = err.message;
  }
});