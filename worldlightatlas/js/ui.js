// UI Logic
// Removed imports

let slideshowIndex = 0;
// Updated List per User Request
// Wallauer [0 - 5], Citgo [5 - 10], Bond [10 - 15], Schweppes [15 - 20], Martini [20 - 25], Oxo [25 - 30], 
// Starferry [30 - 35], hiho [35 - 40], helms [40 - 45], Padre [45 - 50], Bestwestern [50 - 55], TestCard [55 - 60]
const SLIDE_IMAGES = [
    'Wallauer.png', 'Citgo.png', 'Bond.png', 'schweppes.png', 'martini.png', 'oxo.png',
    'starferry.png', 'hiho.png', 'helms.png', 'padre.png', 'bestwestern.png', 'testcard.png'
];
let lastSlideTime = 0;
let lastCityWeatherCheck = 0;

const WEATHER_CITIES = [
    { name: "New Canaan", lat: 41.1468, lng: -73.4948, zone: "America/New_York" },
    { name: "Bali", lat: -8.4095, lng: 115.1889, zone: "Asia/Makassar" },
    { name: "Los Angeles", lat: 34.2011, lng: -118.5363, zone: "America/Los_Angeles" },
    { name: "Falmouth", lat: 43.7258, lng: -70.2760, zone: "America/New_York" },
    { name: "Dingle", lat: 52.1409, lng: -10.2640, zone: "Europe/Dublin" },
    { name: "Melbourne", lat: -37.8136, lng: 144.9631, zone: "Australia/Melbourne" },
    { name: "New York City", lat: 40.7128, lng: -74.0060, zone: "America/New_York" },
    { name: "Washington, DC", lat: 38.9072, lng: -77.0369, zone: "America/New_York" },
    { name: "Boston", lat: 42.3601, lng: -71.0589, zone: "America/New_York" },
    { name: "London", lat: 51.5074, lng: -0.1278, zone: "Europe/London" },
    { name: "Madrid", lat: 40.4168, lng: -3.7038, zone: "Europe/Madrid" },
    { name: "Florence", lat: 43.7696, lng: 11.2558, zone: "Europe/Rome" }
];

function initUI() {
    populateCities();

    // Toggle city & weather panel when clicking the NESW compass star
    const compassRose = document.getElementById('compass-rose');
    const hudLeft = document.getElementById('hud-left');
    if (compassRose && hudLeft) {
        const toggleCityBox = () => {
            const isVisible = hudLeft.classList.toggle('is-visible');
            compassRose.setAttribute('aria-expanded', String(isVisible));
        };
        compassRose.addEventListener('click', toggleCityBox);
        compassRose.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggleCityBox();
            }
        });
    }

    // Init Slideshow
    const panel = document.getElementById('slideshow-panel');
    if (panel) {
        const img = document.createElement('img');
        img.id = 'slide-img';
        // Initial set will happen in updateUI
        panel.appendChild(img);

        // Force initial update
        updateSlideshow(new Date());
    }
}

function updateUI(now) {
    if (typeof getSunPosition !== 'function') return;

    const dateEl = document.getElementById('date-display');
    const solarEl = document.getElementById('solar-info-bottom');

    // Flip Clock Logic Handled by Hook at bottom of file
    // const flipHour = document.getElementById('flip-hour');
    // const flipMin = document.getElementById('flip-min');
    // if (flipHour && flipMin) { ... }

    // Date: "dddd, d mmmm yyyy"
    // Note: I put Date ON TOP of clock in HTML structure now.
    // Date: Split Day / Date
    const dayName = now.toLocaleDateString('en-GB', { weekday: 'long' });
    const fullDate = now.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

    dateEl.innerHTML = `
        <div class="day-name">${dayName}</div>
        <div class="date-text">${fullDate}</div>
    `;

    // Solar Declination
    if (solarEl) {
        const sunPos = getSunPosition(now);
        solarEl.textContent = `Solar Declination: ${sunPos.declination.toFixed(1)}°`;
    }

    // Update City Times
    updateCityTimes(now);

    // Update Slideshow based on Minute Intervals
    updateSlideshow(now);

    // Update Weather every 5 mins
    if (now.getTime() - lastCityWeatherCheck > 5 * 60 * 1000) {
        lastCityWeatherCheck = now.getTime();
        WEATHER_CITIES.forEach(city => fetchWeather(city));
    }
}

function updateSlideshow(now) {
    const img = document.getElementById('slide-img');
    if (!img) return;

    const minutes = now.getMinutes();
    const index = Math.floor(minutes / 5);

    // Safety check just in case
    if (index >= 0 && index < SLIDE_IMAGES.length) {
        // Only update if changed to avoid flicker (though browser cache handles it)
        const newSrc = SLIDE_IMAGES[index];
        if (!img.src.includes(newSrc)) {
            img.src = newSrc;
        }
    }
}

function updateCityTimes(now) {
    const list = document.getElementById('city-list');
    if (!list) return;

    const items = list.querySelectorAll('.city-item');
    items.forEach(item => {
        if (item.dataset.isUtc === 'true') {
            const h = now.getUTCHours(); // Integer, no leading zero
            const m = now.getUTCMinutes().toString().padStart(2, '0');
            const timeEl = item.querySelector('.city-time');
            if (timeEl) timeEl.textContent = `${h}:${m}`;
            return;
        }

        const zone = item.dataset.timezone;
        if (!zone) return;

        // Use Intl to get parts, then reconstruct to ensure No Leading Zero on hours
        try {
            const formatter = new Intl.DateTimeFormat('en-US', {
                timeZone: zone,
                hour12: false,
                hour: 'numeric',
                minute: '2-digit'
            });

            const parts = formatter.formatToParts(now);
            const hPart = parts.find(p => p.type === 'hour').value;
            const mPart = parts.find(p => p.type === 'minute').value;

            // parseInt removes any potential leading zero "09" -> 9
            const h = parseInt(hPart, 10);

            const timeEl = item.querySelector('.city-time');
            if (timeEl) timeEl.textContent = `${h}:${mPart}`;
        } catch (e) {
            console.error('Time fmt error', e);
        }
    });
}

function populateCities() {
    const list = document.getElementById('city-list');
    if (!list) return;
    list.innerHTML = '';

    // Custom List requested by User
    // Uses global WEATHER_CITIES constant defined at top of file

    /* UTC Item Removed as per request */

    // Re-structure HUD Left
    const hudLeft = document.getElementById('hud-left');
    if (hudLeft) {
        hudLeft.innerHTML = ''; // Clear Everything

        // 2. City Grid Container
        const grid = document.createElement('div');
        grid.id = 'city-list';
        hudLeft.appendChild(grid);

        // 3. Populate Grid
        WEATHER_CITIES.forEach(city => {
            const div = document.createElement('div');
            div.className = 'city-item';

            // Calculate Times
            let riseTime = '--:--';
            let setTime = '--:--';

            // We use the current date for the calculation
            const now = new Date();
            const SunTimes = window.getSunriseSunset ? window.getSunriseSunset(now, city.lat, city.lng) : { rise: null, set: null };

            if (SunTimes.rise && SunTimes.set) {
                // Format to local time of the city? Or just short HH:MM?
                // User requested "sunrise and sunset times". Usually local to that city.
                // We have the timezone.
                try {
                    const fmt = new Intl.DateTimeFormat('en-US', {
                        timeZone: city.zone,
                        hour12: false,
                        hour: 'numeric',
                        minute: '2-digit'
                    });
                    riseTime = fmt.format(SunTimes.rise);
                    setTime = fmt.format(SunTimes.set);
                } catch (e) {
                    console.error('Sun fmt error', e);
                }
            }

            // Layout: Rise | Set | Time | City | Weather
            div.innerHTML = `
            <div class="col-rise"><span class="sun-icon">☀</span>${riseTime}</div>
            <div class="col-set"><span class="sun-icon">☾</span>${setTime}</div>
            <div class="city-time">--:--</div>
            <div class="col-city">${city.name}</div>
            <div class="col-weather" id="weather-${city.name.replace(/[^a-zA-Z0-9]/g, '')}">...</div>
        `;
            div.dataset.lat = city.lat;
            div.dataset.lng = city.lng;
            div.dataset.timezone = city.zone;
            grid.appendChild(div);

            fetchWeather(city);
        });

        // Initialize the timestamp so the next update happens in 5 mins
        lastCityWeatherCheck = Date.now();
    }
}

async function fetchWeather(city) {
    const id = `weather-${city.name.replace(/[^a-zA-Z0-9]/g, '')}`;
    const el = document.getElementById(id);
    if (!el) return;

    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${city.lat}&longitude=${city.lng}&current_weather=true&daily=temperature_2m_max,temperature_2m_min&timezone=auto&temperature_unit=fahrenheit`;
        const res = await fetch(url);
        const data = await res.json();

        if (data.current_weather) {
            // FORCE INTEGER ROUNDING (Added toFixed(0) separately from Math.round just to be semantic, though Math.round returns number)
            const temp = Math.round(data.current_weather.temperature).toFixed(0);
            const code = data.current_weather.weathercode;
            const condition = getWeatherCondition(code);

            let highLowStr = '';
            if (data.daily && data.daily.temperature_2m_max && data.daily.temperature_2m_min) {
                // Get today's High/Low (Index 0 is today)
                const max = Math.round(data.daily.temperature_2m_max[0]);
                const min = Math.round(data.daily.temperature_2m_min[0]);
                highLowStr = ` [L: ${min} H: ${max}]`;
            }

            el.textContent = `${temp}° ${condition}${highLowStr}`;
            el.style.fontSize = '0.8em';
            el.style.color = '#aaa';
            el.style.textTransform = 'lowercase';
        }
    } catch (e) {
        console.error('Weather fetch failed', e);
        el.textContent = '';
    }
}

function getWeatherCondition(code) {
    if (code === 0) return 'clear';
    if (code === 1 || code === 2 || code === 3) return 'partly cloudy';
    if (code >= 51 && code <= 55) return 'drizzle';
    if (code >= 61 && code <= 65) return 'rain';
    if (code >= 69 && code <= 77) return 'snow';
    if (code >= 95) return 'thunderstorm';
    return '';
}

// --- Flip Clock Logic ---
class FlipDigit {
    constructor(elementId) {
        this.root = document.getElementById(elementId);
        this.currentValue = null;
        if (this.root) {
            this.root.classList.add('flip-container');
        }
    }

    update(newValue) {
        if (!this.root) return;
        if (this.currentValue === newValue) return; // No change

        // Initial setup
        if (this.currentValue === null) {
            this.currentValue = newValue;
            this.renderStatic(newValue);
            return;
        }

        // Animate from oldValue to newValue
        this.flip(this.currentValue, newValue);
        this.currentValue = newValue;
    }

    renderStatic(value) {
        this.root.innerHTML = `
            <div class="flip-card static">
                <div class="top"><div class="digit-content">${value}</div></div>
                <div class="bottom"><div class="digit-content">${value}</div></div>
            </div>
        `;
    }

    flip(oldVal, newVal) {
        // Realistic Flip Structure:
        // Static Layer: 
        //   Top: New (Waiting Behind)
        //   Bottom: Old (Waiting to be covered)
        // Binder (Flap) Layer:
        //   Front: Old Top
        //   Back: New Bottom

        this.root.innerHTML = `
            <div class="flip-card static">
                <div class="top"><div class="digit-content">${newVal}</div></div>
                <div class="bottom"><div class="digit-content">${oldVal}</div></div> 
            </div>
            <div class="binder">
                <div class="front"><div class="digit-content">${oldVal}</div></div>
                <div class="back"><div class="digit-content">${newVal}</div></div>
            </div>
        `;

        // Cleanup after animation
        setTimeout(() => {
            this.renderStatic(newVal);
        }, 600);
    }
}

// Global instances
let hourFlipper = null;
let minFlipper = null;

function initFlipClock() {
    hourFlipper = new FlipDigit('flip-hour');
    minFlipper = new FlipDigit('flip-min');
}

// Helper to ensure 2 digits
function twoDigits(n) {
    return n.toString().padStart(2, '0');
}

// Hook into updateUI
const originalUpdateUI = updateUI;
updateUI = function (now) {
    // Call original logic for everything else (Date, Solar, Cities, Slide)
    originalUpdateUI(now);

    // Override Flip Clock Logic
    if (hourFlipper && minFlipper) {
        const h = now.getHours(); // Military
        const m = now.getMinutes();

        hourFlipper.update(h); // No leading zero for hours
        minFlipper.update(twoDigits(m));
    } else {
        initFlipClock();
    }
}

window.initUI = initUI;
// updateUI is already reassigned globally above

