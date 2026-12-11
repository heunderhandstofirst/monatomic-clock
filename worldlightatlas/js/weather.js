// Weather Logic (RainViewer)

let weatherTilesInitialized = false;
let lastWeatherUpdate = 0;
let currentTimestamp = 0;

// Configuration
// We use Zoom Level 3 (8x8 tiles covers the world) for higher resolution
const WEATHER_ZOOM = 3;
// Tiles for Z=3 are x=0..7, y=0..7

let weatherHost = 'https://tile.rainviewer.com'; // Default fallback

async function initWeather() {
    console.log('Initializing Weather (RainViewer)...');
    try {
        const res = await fetch('https://api.rainviewer.com/public/weather-maps.json');
        if (!res.ok) throw new Error('Weather API Failed');
        const data = await res.json();

        // Use dynamic host if provided
        if (data.host) {
            weatherHost = data.host;
            // Ensure no trailing slash? API usually returns "https://tile.rainviewer.com"
            console.log('Weather Host:', weatherHost);
        }

        // Data format: { version, generated, host, radar: { past: [...], ... }, satellite: { infrared: [...] } }

        let frames = [];
        let layerType = 'radar'; // Default

        // Prefer Satellite for "Cloud Cover"
        if (data.satellite && data.satellite.infrared && data.satellite.infrared.length > 0) {
            frames = data.satellite.infrared;
            layerType = 'satellite';
            console.log('Weather Mode: Satellite (Cloud Cover)');
        } else if (data.radar && data.radar.past && data.radar.past.length > 0) {
            frames = data.radar.past;
            layerType = 'radar';
            console.log('Weather Mode: Radar (Precipitation)');
        }

        if (frames.length > 0) {
            // Get last frame
            const lastFrame = frames[frames.length - 1];

            // Use the API-provided path if available, otherwise construct it
            // path example: '/v2/radar/1727...' or '/v2/satellite/...'
            let path = lastFrame.path;
            currentTimestamp = lastFrame.time;

            if (!path) {
                // Fallback construction if path keys missing
                path = `/v2/${layerType}/${currentTimestamp}`;
            }

            // Store global currentPath for tile generation
            window.weatherTilePath = path;
            window.radarTimestamp = currentTimestamp;

            console.log('Weather Timestamp:', currentTimestamp);
            console.log('Weather Base Path:', window.weatherTilePath);

            initWeatherTiles();
        }
    } catch (e) {
        console.error('Weather Init Failed:', e);
    }
}

function initWeatherTiles() {
    const layer = document.getElementById('weather-layer');
    if (!layer) return;

    // Create 2 container tiles just like the map (for infinite scroll wrapping)
    layer.innerHTML = ''; // Clear

    const t1 = createWeatherTileGrid('weather-tile-1');
    const t2 = createWeatherTileGrid('weather-tile-2');

    layer.appendChild(t1);
    layer.appendChild(t2);

    weatherTilesInitialized = true;
}

function createWeatherTileGrid(id) {
    const div = document.createElement('div');
    div.id = id;
    div.className = 'weather-tile';

    // We populate a 8x8 grid (64 sub-images)
    // Z=3. X=0..7. Y=0..7.
    // Order matters: Grid fills Row by Row.
    let counter = 1;
    for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
            const cell = document.createElement('div');
            cell.className = 'weather-cell';

            // Debug Number
            const num = document.createElement('div');
            num.className = 'tile-number';
            num.textContent = counter++;
            cell.appendChild(num);

            const img = document.createElement('img');
            img.className = 'weather-subtile';
            img.alt = '';
            // Load tile
            if (window.weatherTilePath) {
                // Remove trailing slash from host
                const host = weatherHost.replace(/\/$/, '');

                // Construct URL: {host}{path}/{size}/{z}/{x}/{y}/{color}/{options}.png
                // Color: 0 for Satellite (usually B/W or Infrared defaults). 2 for Radar.
                // If Satellite, use 0. If Radar, use 2.
                let color = '2'; // Radar default
                if (window.weatherTilePath.includes('satellite')) {
                    color = '0'; // Satellite default
                }

                const url = `${host}${window.weatherTilePath}/256/${WEATHER_ZOOM}/${x}/${y}/${color}/1_1.png`;

                img.src = url;
                if (x === 0 && y === 0) console.log(`Tile URL [${id}]:`, url);

                // Debug: Log errors but don't show red boxes in production
                img.onerror = function () {
                    this.style.display = 'none'; // Hide broken tiles completely
                    console.warn('Tile Failed:', this.src);
                };

                img.onload = function () {
                    this.style.border = 'none';
                    // this.style.background = 'rgba(0, 255, 0, 0.1)'; // Remove green tint for production feel
                };
            }
            cell.appendChild(img);
            div.appendChild(cell);
        }
    }

    return div;
}

// Called by map.js updateMap to sync positions
function updateWeatherLayer(t1Left, t1Width, t2Left, t2Width) {
    if (!weatherTilesInitialized) return;

    const w1 = document.getElementById('weather-tile-1');
    const w2 = document.getElementById('weather-tile-2');

    if (w1) {
        w1.style.left = t1Left;
        w1.style.width = t1Width;
    }

    if (w2) {
        w2.style.left = t2Left;
        w2.style.width = t2Width;
    }
}

// Auto-refresh every 15 mins
function checkWeatherUpdate(now) {
    if (now - lastWeatherUpdate > 15 * 60 * 1000) {
        lastWeatherUpdate = now;
        initWeather();
    }
}

// Export for Global usage
window.initWeather = initWeather;
window.updateWeatherLayer = updateWeatherLayer;
window.checkWeatherUpdate = checkWeatherUpdate;
