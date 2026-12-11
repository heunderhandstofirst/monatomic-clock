/**
 * US Nature Map - Main Application Logic
 * Consolidated for file:// protocol compatibility (no ES6 modules)
 */

console.log("US Nature Map Application Initialized");

// --- Data: Cities ---
const cities = [
    // boxX/boxY for manual screen% position of the box, lat/lon for Weather data fetching
    // If boxX/boxY are missing, it will fall back to plotting the lat/lon on the true map projection
    { name: "NYC", lat: 40.7128, lon: -74.0060, id: 'nyc', boxX: 90.55, boxY: 34.93 },
    { name: "Reseda", lat: 34.2011, lon: -118.5361, id: 'res', boxX: 3.71, boxY: 52.02 },
    { name: "PacPal", lat: 34.0483, lon: -118.5262, id: 'pac', boxX: 8.09, boxY: 58.53 },
    { name: "Chicago", lat: 41.8781, lon: -87.6298, id: 'chi' },
    { name: "Houston", lat: 29.7604, lon: -95.3698, id: 'hou', boxX: 52.85, boxY: 78.98 },
    { name: "DTLA", lat: 34.0407, lon: -118.2468, id: 'dtla', boxX: 11.76, boxY: 63.51 },

    { name: "Seattle", lat: 47.6062, lon: -122.3321, id: 'sea', boxX: 4.53, boxY: 1.53 },

    { name: "Denver", lat: 39.7392, lon: -104.9903, id: 'den' },
    { name: "SS CO", lat: 40.4850, lon: -106.8317, id: 'ss_co', boxX: 30.90, boxY: 39.45 },
    { name: "Atlanta", lat: 33.7490, lon: -84.3880, id: 'atl', boxX: 72.3, boxY: 64.12 },
    { name: "SFO", lat: 37.7749, lon: -122.4194, id: 'sf', boxX: 1.95, boxY: 31.03 },
    { name: "Santa Fe", lat: 35.6869, lon: -105.9378, id: 'sfe', boxX: 34.80, boxY: 56.69 },
    { name: "Boston", lat: 42.3601, lon: -71.0589, id: 'bos_map', boxX: 94.34, boxY: 28.88 },
    { name: "St. Louis", lat: 38.6270, lon: -90.1994, id: 'stl', boxX: 62.03, boxY: 47.57 },
    { name: "Jackson", lat: 43.4799, lon: -110.7624, id: 'jac', boxX: 26.95, boxY: 27.66 },
    { name: "Death Valley", lat: 36.5323, lon: -116.9325, id: 'dv', boxX: 13.55, boxY: 50.7 },
    { name: "NOLA", lat: 29.9511, lon: -90.0715, id: 'no', boxX: 63.32, boxY: 77.37 },
    { name: "Portland", lat: 45.5152, lon: -122.6784, id: 'pdx', boxX: 3.32, boxY: 14.56 },
    { name: "Minn", lat: 44.9778, lon: -93.2650, id: 'msp', boxX: 53.63, boxY: 11.64 },
    { name: "KC", lat: 39.0997, lon: -94.5786, id: 'mci', boxX: 50.39, boxY: 47.04 },
    { name: "Reno", lat: 39.5296, lon: -119.8138, id: 'rno' },
    { name: "DC", lat: 38.9072, lon: -77.0369, id: 'dca', boxX: 88.36, boxY: 42.67 },
    { name: "Rapid City", lat: 44.0805, lon: -103.2310, id: 'rap', boxX: 35.87, boxY: 22.45 },
    { name: "Silverton", lat: 37.8119, lon: -107.6645, id: 'sil', boxX: 21.90, boxY: 47.50 },
    { name: "Tucson", lat: 32.2190, lon: -110.9747, id: 'tuc', boxX: 22.97, boxY: 67.20 },
    { name: "Lake Powell", lat: 36.9360, lon: -111.4838, id: 'lak', boxX: 23.91, boxY: 51.56 },
    { name: "Cleveland", lat: 41.4993, lon: -81.6944, id: 'cle', boxX: 74.84, boxY: 27.84 },
    { name: "Dallas", lat: 32.7767, lon: -96.7970, id: 'dal', boxX: 47.77, boxY: 68.49 },
    { name: "Bismarck", lat: 46.8083, lon: -100.7837, id: 'bis', boxX: 42.85, boxY: 9.58 },
    { name: "SLC", lat: 40.7608, lon: -111.8910, id: 'slc', boxX: 20.39, boxY: 34.09 },
    { name: "Portland", lat: 43.6591, lon: -70.2568, id: 'pme', boxX: 94.61, boxY: 19.85 },
    { name: "Savannah", lat: 32.0809, lon: -81.0912, id: 'sav', boxX: 81.41, boxY: 67.88 },
    { name: "Fort Myers", lat: 26.6406, lon: -81.8723, id: 'fmy', boxX: 74.49, boxY: 78.29 },
    { name: "Little Rock", lat: 34.7465, lon: -92.2896, id: 'lit', boxX: 58.95, boxY: 55.15 },
    { name: "Louisville", lat: 38.2527, lon: -85.7585, id: 'lou' },
    { name: "LG WI", lat: 42.5847, lon: -88.4334, id: 'lg_wi', boxX: 60.00, boxY: 24.44 },
    { name: "Sac", lat: 38.5816, lon: -121.4944, id: 'sac', boxX: 7.07, boxY: 29.95 }
];

const dashboardCities = [
    { name: "New Canaan", lat: 41.1468, lon: -73.4948, id: 'nc', timezone: 'America/New_York' },
    { name: "Boston", lat: 42.3601, lon: -71.0589, id: 'bos', timezone: 'America/New_York' },
    { name: "Wash DC", lat: 38.9072, lon: -77.0369, id: 'dc', timezone: 'America/New_York' },
    { name: "Los Angeles", lat: 34.0522, lon: -118.2437, id: 'la', timezone: 'America/Los_Angeles' },
    { name: "Portland ME", lat: 43.6591, lon: -70.2568, id: 'pme', timezone: 'America/New_York' }
];

// --- Service: Weather ---
async function fetchWeather(lat, lon, timezone = 'auto') {
    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&temperature_unit=fahrenheit&daily=sunrise,sunset,temperature_2m_max,temperature_2m_min&timezone=${timezone}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Weather fetch failed');
        const data = await response.json();
        return {
            current: data.current_weather,
            daily: data.daily
        };
    } catch (error) {
        console.error("Error fetching weather for", lat, lon, error);
        return null;
    }
}

function getWeatherDescription(code) {
    const codes = {
        0: "Clear",
        1: "Mainly Clear", 2: "Partly Cloudy", 3: "Overcast",
        45: "Fog", 48: "Fog",
        51: "Drizzle", 53: "Drizzle", 55: "Drizzle",
        61: "Rain", 63: "Rain", 65: "Rain",
        71: "Snow", 73: "Snow", 75: "Snow",
        80: "Showers", 81: "Showers", 82: "Showers",
        85: "Snow Showers", 86: "Snow Showers",
        95: "Thunderstorm", 96: "Thunderstorm", 99: "Thunderstorm"
    };
    return codes[code] || "Unknown";
}

// --- Service: Quakes ---
async function fetchQuakes() {
    try {
        // Mag 2.5+ in the past day
        const url = 'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_day.geojson';
        const response = await fetch(url);
        if (!response.ok) throw new Error('Quake fetch failed');
        const data = await response.json();
        return data.features;
    } catch (error) {
        console.error("Error fetching quakes:", error);
        return [];
    }
}

async function fetchTickerQuakes() {
    try {
        const d = new Date();
        d.setDate(d.getDate() - 7);
        const startTime = d.toISOString();

        // US Bounding Box approx, last 7 days, >= 3.0
        const url = `https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&starttime=${startTime}&minmagnitude=3.0&minlatitude=24.0&maxlatitude=50.0&minlongitude=-125.0&maxlongitude=-66.0&limit=100&orderby=time`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Ticker quake fetch failed');
        const data = await response.json();
        return data.features;
    } catch (error) {
        console.error("Error fetching ticker US quakes:", error);
        return [];
    }
}

async function fetchMajorUSQuakes() {
    try {
        // Last 5 earthquakes, > 4.0, continental US
        // Bounds: roughly 24N to 50N, -125W to -66W
        const url = 'https://earthquake.usgs.gov/fdsnws/event/1/query?format=geojson&minmagnitude=4.0&minlatitude=24.0&maxlatitude=50.0&minlongitude=-125.0&maxlongitude=-66.0&limit=5&orderby=time';
        const response = await fetch(url);
        if (!response.ok) throw new Error('Major quake fetch failed');
        const data = await response.json();
        return data.features;
    } catch (error) {
        console.error("Error fetching major US quakes:", error);
        return [];
    }
}

// --- Service: Alerts ---
async function fetchTornadoWarnings() {
    try {
        // Severe Weather Warnings
        const url = 'https://api.weather.gov/alerts/active?event=Tornado%20Warning,Severe%20Thunderstorm%20Warning,Flash%20Flood%20Warning,Special%20Marine%20Warning,Blizzard%20Warning,Winter%20Storm%20Warning';
        const response = await fetch(url);
        if (!response.ok) throw new Error('Alert fetch failed');
        const data = await response.json();
        return data.features;
    } catch (error) {
        console.error("Error fetching alerts:", error);
        return [];
    }
}

function getCentroid(geometry) {
    if (!geometry || !geometry.coordinates) return null;

    let coordinates = geometry.coordinates;

    // Handle different geometry types roughly
    if (geometry.type === 'Polygon') {
        coordinates = coordinates[0]; // First ring
    } else if (geometry.type === 'MultiPolygon') {
        coordinates = coordinates[0][0]; // First ring of first polygon
    }

    if (!Array.isArray(coordinates)) return null;

    let minLon = 180, maxLon = -180;
    let minLat = 90, maxLat = -90;

    coordinates.forEach(coord => {
        const [lon, lat] = coord;
        if (lon < minLon) minLon = lon;
        if (lon > maxLon) maxLon = lon;
        if (lat < minLat) minLat = lat;
        if (lat > maxLat) maxLat = lat;
    });

    return {
        lat: (minLat + maxLat) / 2,
        lon: (minLon + maxLon) / 2
    };
}

// --- Main Configuration & Logic ---

// DOM Elements
const mapContainer = document.getElementById('map-container');
const usMap = document.getElementById('us-map');
const overlays = document.getElementById('overlays');
const debugInfo = document.getElementById('debug-info');
// Mathematical Map Projection (Albers Equal Area Conic for USA)
// This accurately models the curvature of the US instead of using flat interpolation
function project(lat, lon) {
    if (lat < 24 || lat > 50 || lon < -125 || lon > -66) return { x: -1, y: -1 };

    const phi1 = 29.5 * Math.PI / 180;
    const phi2 = 45.5 * Math.PI / 180;
    const phi0 = 38.0 * Math.PI / 180;
    const lambda0 = -96.0 * Math.PI / 180;

    const n = 0.5 * (Math.sin(phi1) + Math.sin(phi2));
    const C = Math.pow(Math.cos(phi1), 2) + 2 * n * Math.sin(phi1);
    const rho0 = Math.sqrt(C - 2 * n * Math.sin(phi0)) / n;

    const getCartesian = (latitude, longitude) => {
        const phi = latitude * Math.PI / 180;
        const lambda = longitude * Math.PI / 180;
        const theta = n * (lambda - lambda0);
        const rho = Math.sqrt(C - 2 * n * Math.sin(phi)) / n;
        return {
            x: rho * Math.sin(theta),
            y: rho0 - rho * Math.cos(theta)
        };
    };

    const pt = getCartesian(lat, lon);

    // Known precise visual corners on the image map
    const seattleSrc = { lat: 47.6062, lon: -122.3321, screenX: 11.41, screenY: 9.27 };
    const miamiSrc = { lat: 25.7617, lon: -80.1918, screenX: 83.40, screenY: 86.80 };

    const seattleCart = getCartesian(seattleSrc.lat, seattleSrc.lon);
    const miamiCart = getCartesian(miamiSrc.lat, miamiSrc.lon);

    const scaleX = (miamiSrc.screenX - seattleSrc.screenX) / (miamiCart.x - seattleCart.x);
    const scaleY = (miamiSrc.screenY - seattleSrc.screenY) / (miamiCart.y - seattleCart.y);

    const finalX = seattleSrc.screenX + (pt.x - seattleCart.x) * scaleX;
    const finalY = seattleSrc.screenY + (pt.y - seattleCart.y) * scaleY;

    return { x: finalX, y: finalY };
}

// Rendering
function getWeatherIcon(code) {
    // Map WMO codes to icon filenames
    // 0: Clear, 1-3: Cloud, 45-48: Fog, 51-67: Rain, 71-77: Snow, 80-82: Rain Showers, 85-86: Snow Showers, 95-99: Thunderstorm
    if (code === 0 || code === 1) return 'sunny.svg';
    if (code === 2) return 'partly_cloudy.svg';
    if (code === 3) return 'cloudy.svg';
    if (code >= 45 && code <= 48) return 'fog.svg';
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain.svg';
    if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return 'snow.svg';
    if (code >= 95 && code <= 99) return 'storm.svg';
    return 'cloudy.svg'; // Default
}

// Rendering
async function renderCities() {
    // Clear existing
    document.querySelectorAll('.weather-marker').forEach(el => el.remove());

    for (const city of cities) {
        // Use explicit boxX/boxY percentage coordinates for positioning if set
        let coords = { x: 0, y: 0 };
        if (city.boxX !== undefined && city.boxY !== undefined) {
            coords = { x: city.boxX, y: city.boxY };
        } else {
            // Fall back to actual physical geography via IDW if no boxX/Y is supplied
            coords = project(city.lat, city.lon);
        }

        // Skip if out of bounds
        if (coords.x < 0 || coords.x > 100 || coords.y < 0 || coords.y > 100) continue;

        const el = document.createElement('div');
        el.className = 'data-point weather-marker';
        el.style.left = `${coords.x}%`;
        el.style.top = `${coords.y}%`;
        el.id = `city-${city.id}`;

        // Initial state
        el.innerHTML = `
            <span class="city-name">${city.name}</span>
            <span class="loading">...</span>
        `;

        overlays.appendChild(el);

        // Fetch weather
        fetchWeather(city.lat, city.lon).then(data => {
            // console.log(`Weather data for ${city.name}:`, data);
            if (data && data.current) {
                const weather = data.current;
                const icon = getWeatherIcon(weather.weathercode);

                let tempRangeHtml = '';
                if (data.daily && data.daily.temperature_2m_max && data.daily.temperature_2m_min) {
                    const max = Math.round(data.daily.temperature_2m_max[0]);
                    const min = Math.round(data.daily.temperature_2m_min[0]);
                    tempRangeHtml = `<div class="temp-range"><span class="range-high">${max}°</span> / <span class="range-low">${min}°</span></div>`;
                }

                el.innerHTML = `
                    <div class="weather-icon-container">
                        <img src="assets/icons/${icon}" alt="${getWeatherDescription(weather.weathercode)}" class="weather-icon-img" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">
                        <span class="weather-fallback" style="display:none;">${getWeatherDescription(weather.weathercode)}</span>
                    </div>
                    <div class="weather-info">
                        <span class="city-name">${city.name}</span>
                        <span class="temp-val">${Math.round(weather.temperature)}°F</span>
                        ${tempRangeHtml}
                    </div>
                `;
            } else {
                el.innerHTML = `<span class="city-name">${city.name}</span><span class="error">N/A</span>`;
            }
        }).catch(err => console.error(`Failed to render weather for ${city.name}`, err));
    }
}

async function renderDashboard() {
    const dashboard = document.getElementById('dashboard');
    if (!dashboard) return;

    // Create table structure
    const table = document.createElement('table');
    table.innerHTML = `
        <tbody id="dashboard-body">
            <!-- Rows injected here -->
        </tbody>
    `;
    dashboard.appendChild(table);

    const tbody = document.getElementById('dashboard-body');
    if (tbody) tbody.innerHTML = '';

    // Render initial rows
    for (const city of dashboardCities) {
        const tr = document.createElement('tr');
        tr.id = `dash-row-${city.id}`;
        tr.innerHTML = `
            <td class="dash-city">${city.name}</td>
            <td class="dash-time" id="time-${city.id}">--:--</td>
            <td class="dash-temp" id="temp-${city.id}">--</td>
            <td class="dash-desc" id="desc-${city.id}">--</td>
            <td class="dash-sun" id="sun-${city.id}">--</td>
        `;
        tbody.appendChild(tr);

        // Fetch Data
        fetchWeather(city.lat, city.lon, city.timezone).then(data => {
            console.log(`Dashboard weather for ${city.name}:`, data);
            if (data) {
                if (data.current) {
                    document.getElementById(`temp-${city.id}`).textContent = `${Math.round(data.current.temperature)}°F`;
                    document.getElementById(`desc-${city.id}`).textContent = getWeatherDescription(data.current.weathercode);
                }

                if (data.daily && data.daily.sunrise && data.daily.sunrise.length > 0) {
                    const sunrise = new Date(data.daily.sunrise[0]).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: false });
                    const sunset = new Date(data.daily.sunset[0]).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: false });
                    document.getElementById(`sun-${city.id}`).innerHTML = `&#8593;${sunrise} &nbsp; &#8595;${sunset}`;
                }
            }
        }).catch(err => console.error(`Failed dashboard fetch for ${city.name}`, err));
    }
}

function updateDashboardTime() {
    const now = new Date();

    for (const city of dashboardCities) {
        const timeEl = document.getElementById(`time-${city.id}`);
        if (timeEl) {
            const timeString = now.toLocaleTimeString('en-US', {
                timeZone: city.timezone,
                hour: 'numeric',
                minute: '2-digit',
                hour12: false
            });
            timeEl.textContent = timeString;
        }
    }
}

async function renderQuakes() {
    // We now handle map rendering inside the Ticker so that
    // only the actively displayed earthquake gets a red dot on the map.
    document.querySelectorAll('.quake-marker').forEach(el => el.remove());
}

async function renderQuakeTicker() {
    const tickerContainer = document.getElementById('quake-ticker');
    if (!tickerContainer) return;

    if (window.quakeTickerInterval) clearInterval(window.quakeTickerInterval);
    tickerContainer.innerHTML = ''; // Clear

    const quakes = await fetchTickerQuakes();

    if (quakes.length === 0) {
        tickerContainer.innerHTML = '<div style="color:#888; font-style:italic; padding:5px; font-size: 1.2rem;">No major quakes (>3.0) recently.</div>';
        return;
    }

    const quakeElements = quakes.map(quake => {
        const date = new Date(quake.properties.time);
        const timeStr = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: false });
        const dateStr = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

        // Simplify place name (remove "XXkm N of...")
        let place = quake.properties.place;
        if (place.includes(" of ")) {
            place = place.split(" of ")[1];
        }

        return `
            <div class="single-ticker" style="flex-direction: row; align-items: center; justify-content: flex-start; gap: 12px; padding-left: 2%;">
                <div class="quake-marker-legend" style="width: 4.8vh; height: 4.8vh; aspect-ratio: 1/1; flex-shrink: 0; display: block;"></div>
                <div style="display: flex; flex-direction: column; justify-content: center; flex-shrink: 1; min-width: 0;">
                    <div class="ticker-line-1">${place}</div>
                    <div class="ticker-line-2">
                        <span class="quake-time">${dateStr} ${timeStr}</span>
                        <span class="quake-mag">M${quake.properties.mag.toFixed(1)}</span>
                    </div>
                </div>
            </div>
        `;
    });

    let currentQuakeIndex = 0;
    tickerContainer.innerHTML = quakeElements[currentQuakeIndex];

    const plotActiveQuake = (index) => {
        document.querySelectorAll('.quake-marker').forEach(el => el.remove());
        const quake = quakes[index];
        if (!quake) return;

        const [lon, lat] = quake.geometry.coordinates;
        const mag = quake.properties.mag;
        const coords = project(lat, lon);

        if (coords.x < 0 || coords.x > 100 || coords.y < 0 || coords.y > 100) return;

        const el = document.createElement('div');
        el.className = 'data-point quake-marker';
        el.style.left = `${coords.x}%`;
        el.style.top = `${coords.y}%`;

        // Scale dot circumference by magnitude size (doubled)
        const size = Math.max(30, mag * 14);
        el.style.width = `${size}px`;
        el.style.height = `${size}px`;
        el.title = `M${mag} - ${quake.properties.place}`;

        el.addEventListener('click', () => {
            alert(`Earthquake: M${mag}\nLocation: ${quake.properties.place}\nTime: ${new Date(quake.properties.time).toLocaleString()}`);
        });

        const overlaysContainer = document.getElementById('overlays');
        if (overlaysContainer) overlaysContainer.appendChild(el);
    };

    plotActiveQuake(currentQuakeIndex);

    // Pop on screen one at a time and stay for 3 seconds
    window.quakeTickerInterval = setInterval(() => {
        currentQuakeIndex = (currentQuakeIndex + 1) % quakeElements.length;
        tickerContainer.innerHTML = quakeElements[currentQuakeIndex];
        plotActiveQuake(currentQuakeIndex);
    }, 3000);
}

async function renderQuakeList() {
    const listContainer = document.getElementById('quake-items');
    if (!listContainer) return;

    listContainer.innerHTML = ''; // Clear

    const quakes = await fetchMajorUSQuakes();

    if (quakes.length === 0) {
        listContainer.innerHTML = '<div style="color:#888; font-style:italic; padding:5px;">No major quakes (>4.0) recently.</div>';
        return;
    }

    quakes.forEach(quake => {
        const date = new Date(quake.properties.time);
        const timeStr = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: false });
        const dateStr = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

        // Simplify place name (remove "XXkm N of...")
        let place = quake.properties.place;
        if (place.includes(" of ")) {
            place = place.split(" of ")[1];
        }

        const div = document.createElement('div');
        div.className = 'quake-item';
        div.innerHTML = `
            <div class="quake-info">
                <span class="quake-loc">${place}</span>
                <span class="quake-time">${dateStr} ${timeStr}</span>
            </div>
            <span class="quake-mag">${quake.properties.mag.toFixed(1)}</span>
        `;
        listContainer.appendChild(div);
    });
}

async function renderAlerts() {
    const listContainer = document.getElementById('awa-ticker');
    if (!listContainer) return;

    if (window.awaTickerInterval) clearInterval(window.awaTickerInterval);
    listContainer.innerHTML = '';

    const alerts = await fetchTornadoWarnings();

    if (alerts.length === 0) {
        listContainer.innerHTML = '<div style="color:#888; font-style:italic; padding:5px; font-size: 1.2rem;">None currently active.</div>';
        return;
    }

    const getAlertIconClass = (event) => {
        const ev = event.toLowerCase();
        if (ev.includes('tornado')) return 'tornado';
        if (ev.includes('thunderstorm')) return 'thunderstorm';
        if (ev.includes('flood')) return 'flood';
        if (ev.includes('winter') || ev.includes('blizzard') || ev.includes('snow') || ev.includes('ice')) return 'winter';
        if (ev.includes('marine')) return 'marine';
        return 'generic-alert';
    };

    const alertElements = alerts.map(alert => {
        let effectiveDateStr = "Unknown";
        if (alert.properties && alert.properties.effective) {
            effectiveDateStr = new Date(alert.properties.effective).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }

        const iconClass = getAlertIconClass(alert.properties.event);

        return `
            <div class="single-ticker" style="flex-direction: row; justify-content: flex-end; align-items: center; gap: 12px; padding-right: 2%;">
                <div style="display: flex; flex-direction: column; justify-content: center; align-items: flex-end; flex-shrink: 1; min-width: 0; overflow: hidden;">
                    <div class="ticker-line-1" style="text-align: right; width: 100%;">${alert.properties.areaDesc || 'Unknown Area'}</div>
                    <div class="ticker-line-2">
                        <span class="quake-mag">${alert.properties.event}</span>
                        <span class="quake-time">Issued: ${effectiveDateStr}</span>
                    </div>
                </div>
                <div class="icon weather-alert ${iconClass}" style="width: 4.8vh; height: 4.8vh; aspect-ratio: 1/1; flex-shrink: 0; display: block;"></div>
            </div>
        `;
    });

    let currentAlertIndex = 0;
    listContainer.innerHTML = alertElements[currentAlertIndex];

    const plotActiveAlert = async (index) => {
        document.querySelectorAll('.data-point.weather-alert').forEach(el => el.remove());
        const alert = alerts[index];
        if (!alert) return;

        let centroid;
        if (alert._cachedCentroid !== undefined) {
            centroid = alert._cachedCentroid;
        } else {
            centroid = getCentroid(alert.geometry);
            if (!centroid && alert.properties && alert.properties.affectedZones && alert.properties.affectedZones.length > 0) {
                try {
                    const zoneResp = await fetch(alert.properties.affectedZones[0]);
                    if (zoneResp.ok) {
                        const zoneData = await zoneResp.json();
                        centroid = getCentroid(zoneData.geometry);
                    }
                } catch (e) {
                    console.error("Failed to fetch zone geometry for alert", e);
                }
            }
            alert._cachedCentroid = centroid || null;
        }

        if (!centroid) return;

        const coords = project(centroid.lat, centroid.lon);
        if (coords.x < 0 || coords.x > 100 || coords.y < 0 || coords.y > 100) return;

        const iconClass = getAlertIconClass(alert.properties.event);

        const el = document.createElement('div');
        el.className = `data-point icon weather-alert ${iconClass}`;
        el.style.left = `${coords.x}%`;
        el.style.top = `${coords.y}%`;
        el.style.width = '40px';
        el.style.height = '40px';
        el.title = `${alert.properties.event}: ${alert.properties.areaDesc}`;

        el.addEventListener('click', () => {
            window.open('https://weather.gov', '_blank');
        });

        overlays.appendChild(el);
    };

    plotActiveAlert(currentAlertIndex);

    window.awaTickerInterval = setInterval(() => {
        currentAlertIndex = (currentAlertIndex + 1) % alertElements.length;
        listContainer.innerHTML = alertElements[currentAlertIndex];
        plotActiveAlert(currentAlertIndex);
    }, 3000);
}

// Start Clock
setInterval(updateDashboardTime, 1000);

// Precision Calibration Crosshairs and Readout
let cursorHLine = document.createElement('div');
cursorHLine.style.position = 'absolute';
cursorHLine.style.left = '0';
cursorHLine.style.width = '100%';
cursorHLine.style.height = '1px';
cursorHLine.style.backgroundColor = 'rgba(255, 0, 0, 0.7)';
cursorHLine.style.pointerEvents = 'none';
cursorHLine.style.zIndex = '9999';

let cursorVLine = document.createElement('div');
cursorVLine.style.position = 'absolute';
cursorVLine.style.top = '0';
cursorVLine.style.height = '100%';
cursorVLine.style.width = '1px';
cursorVLine.style.backgroundColor = 'rgba(255, 0, 0, 0.7)';
cursorVLine.style.pointerEvents = 'none';
cursorVLine.style.zIndex = '9999';

let readout = document.createElement('div');
readout.style.position = 'absolute';
readout.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
readout.style.color = 'lime';
readout.style.padding = '5px 10px';
readout.style.fontFamily = 'monospace';
readout.style.fontSize = '14px';
readout.style.pointerEvents = 'none';
readout.style.zIndex = '10000';
readout.style.borderRadius = '4px';
readout.style.display = 'none';

if (mapContainer) {
    mapContainer.appendChild(cursorHLine);
    mapContainer.appendChild(cursorVLine);
    mapContainer.appendChild(readout);
}

if (usMap) {
    usMap.addEventListener('mousemove', (e) => {
        const rect = usMap.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const xPct = (x / rect.width) * 100;
        const yPct = (y / rect.height) * 100;

        cursorHLine.style.top = `${y}px`;
        cursorVLine.style.left = `${x}px`;

        readout.style.left = `${x + 15}px`;
        readout.style.top = `${y + 15}px`;
        readout.style.display = 'block';
        readout.textContent = `X: ${xPct.toFixed(2)}% | Y: ${yPct.toFixed(2)}%`;
    });

    usMap.addEventListener('mouseleave', () => {
        cursorHLine.style.display = 'none';
        cursorVLine.style.display = 'none';
        readout.style.display = 'none';
    });

    usMap.addEventListener('mouseenter', () => {
        cursorHLine.style.display = 'block';
        cursorVLine.style.display = 'block';
    });

    usMap.addEventListener('click', (e) => {
        const rect = usMap.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const xPct = (x / rect.width) * 100;
        const yPct = (y / rect.height) * 100;

        // Use inverse project to guess what lat/lon it currently thinks this is
        const guessed = inverseProject(xPct, yPct);

        const msg = `CLICK LOCKED:\nPERCENTAGES: x=${xPct.toFixed(2)}%, y=${yPct.toFixed(2)}%\nGUESS LAT/LON: ${guessed.lat.toFixed(4)}, ${guessed.lon.toFixed(4)}`;
        console.log(msg);

        if (debugInfo) {
            debugInfo.style.display = 'block';
            debugInfo.style.fontSize = '16px';
            debugInfo.style.padding = '15px';
            debugInfo.style.backgroundColor = 'rgba(255, 0, 0, 0.9)'; // Bright red to stand out
            debugInfo.style.color = 'white';
            debugInfo.style.whiteSpace = 'pre-wrap';
            debugInfo.style.bottom = '50px';
            debugInfo.style.right = '50px';
            debugInfo.style.zIndex = '9999';
            debugInfo.textContent = msg;
        }
    });
}

// Inverse Projection (Screen % back to Lat/Lon) - approximate fallback
function inverseProject(xPct, yPct) {
    // No easy inverse for IDW interpolation, so we stick to the basic bounds fallback for the cursor guess
    const lon = (xPct / 100) * (MAP_BOUNDS.east - MAP_BOUNDS.west) + MAP_BOUNDS.west;
    const lat = MAP_BOUNDS.north - (yPct / 100) * (MAP_BOUNDS.north - MAP_BOUNDS.south);
    return { lat, lon };
}

// Drag and Drop Logic
function enableDragAndDrop() {
    let draggedEl = null;
    let startX = 0;
    let startY = 0;
    let initialLeft = 0;
    let initialTop = 0;

    overlays.addEventListener('mousedown', (e) => {
        const marker = e.target.closest('.weather-marker');
        if (marker) {
            e.preventDefault(); // Prevent text selection
            draggedEl = marker;
            startX = e.clientX;
            startY = e.clientY;
            initialLeft = parseFloat(marker.style.left);
            initialTop = parseFloat(marker.style.top);
            marker.style.cursor = 'grabbing';
        }
    });

    window.addEventListener('mousemove', (e) => {
        if (!draggedEl) return;

        e.preventDefault();

        // Calculate delta in percentages relative to map container
        const rect = mapContainer.getBoundingClientRect();
        const deltaX = ((e.clientX - startX) / rect.width) * 100;
        const deltaY = ((e.clientY - startY) / rect.height) * 100;

        let newLeft = initialLeft + deltaX;
        let newTop = initialTop + deltaY;

        // Clamp to bounds (0-100%)
        newLeft = Math.max(0, Math.min(100, newLeft));
        newTop = Math.max(0, Math.min(100, newTop));

        draggedEl.style.left = `${newLeft}%`;
        draggedEl.style.top = `${newTop}%`;
    });

    window.addEventListener('mouseup', (e) => {
        if (!draggedEl) return;

        const el = draggedEl;
        draggedEl = null;
        el.style.cursor = 'grab';

        // Update city data directly with the boxX / boxY percentages relative to the screen
        const cityId = el.id.replace('city-', '');
        const cityIndex = cities.findIndex(c => c.id === cityId);

        if (cityIndex !== -1) {
            cities[cityIndex].boxX = parseFloat(finalLeft.toFixed(2));
            cities[cityIndex].boxY = parseFloat(finalTop.toFixed(2));

            console.log(`Updated ${cities[cityIndex].name} to boxX: ${cities[cityIndex].boxX}%, boxY: ${cities[cityIndex].boxY}%`);
            console.log("--- Updated Cities Array (Copy this) ---");

            // Format output to look like the source code
            let output = "const cities = [\n";
            output += "    // boxX/boxY for manual screen% position of the box, lat/lon for Weather data fetching\n";
            cities.forEach((c, index) => {
                output += `    { name: "${c.name}", lat: ${c.lat}, lon: ${c.lon}, id: '${c.id}'${c.boxX !== undefined ? `, boxX: ${c.boxX}, boxY: ${c.boxY}` : ''} }${index < cities.length - 1 ? ',' : ''}\n`;
            });
            output += "];";
            console.log(output);
        }
    });
}

// Removed IDW map calibration point rendering as projection is now strictly mathematical
// function renderCalibrationPoints() { ... }

// Init
function init() {
    console.log("Starting services...");
    enableDragAndDrop(); // Enable drag functionality

    // Run these independently so one slow API (like 100 quakes) doesn't freeze the whole page load
    renderCities().catch(e => console.error("Cities error:", e));
    renderDashboard().catch(e => console.error("Dashboard error:", e));
    renderQuakes().catch(e => console.error("Map Quakes error:", e));
    renderQuakeTicker().catch(e => console.error("Quake Ticker error:", e));
    renderQuakeList().catch(e => console.error("Quake List error:", e));
    renderAlerts().catch(e => console.error("Alerts error:", e));
    renderExtendedForecast().catch(e => console.error("Forecast error:", e));

    // Auto-refresh
    setInterval(() => {
        console.log("Data refresh cycle...");
        renderCities().catch(e => console.error(e));
        renderDashboard().catch(e => console.error(e));
        renderQuakes().catch(e => console.error(e));
        renderQuakeTicker().catch(e => console.error(e));
        renderQuakeList().catch(e => console.error(e));
        renderAlerts().catch(e => console.error(e));
        renderExtendedForecast().catch(e => console.error(e));
    }, 5 * 60 * 1000);
}

// --- Service: Extended Forecast ---
async function fetchExtendedForecast(lat, lon, timezone = 'auto') {
    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weathercode,temperature_2m_max,temperature_2m_min&forecast_days=7&temperature_unit=fahrenheit&timezone=${timezone}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error('Extended forecast fetch failed');
        const data = await response.json();
        return data.daily;
    } catch (error) {
        console.error("Error fetching extended forecast:", error);
        return null;
    }
}

async function renderExtendedForecast() {
    const listContainer = document.getElementById('extended-forecast-items');
    if (!listContainer) return;

    // New Canaan
    const city = dashboardCities.find(c => c.id === 'nc');
    if (!city) return;

    const dailyData = await fetchExtendedForecast(city.lat, city.lon, city.timezone);
    if (!dailyData) {
        listContainer.innerHTML = '<div style="color:#f00;">Failed to load forecast</div>';
        return;
    }

    listContainer.innerHTML = '';

    for (let i = 0; i < dailyData.time.length; i++) {
        // Parse manually to avoid UTC conversion shifts
        const [y, m, d] = dailyData.time[i].split('-').map(Number);
        const date = new Date(y, m - 1, d);
        const dateStr = date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', weekday: 'short' });
        const maxTemp = Math.round(dailyData.temperature_2m_max[i]);
        const minTemp = Math.round(dailyData.temperature_2m_min[i]);
        const code = dailyData.weathercode[i];
        const icon = getWeatherIcon(code);

        const div = document.createElement('div');
        div.className = 'forecast-item';
        div.innerHTML = `
            <span class="forecast-date">${dateStr}</span>
            <span class="forecast-desc">${getWeatherDescription(code)}</span>
            <div class="forecast-temp">
                ${maxTemp}° <span class="low">${minTemp}°</span>
            </div>
        `;
        listContainer.appendChild(div);
    }
}

window.addEventListener('load', init);
