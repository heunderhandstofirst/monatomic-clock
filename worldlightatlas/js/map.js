// Map Logic
// Removed imports for file:// compatibility

let sunLon = 0;

// Configuration for Map Rendering
const MAP_CONFIG = {
    widthPercent: 100.25, // Final: 100.25
    yOffsetVh: 0,
    gridOffsetVh: 0,      // Fix: Reset to 0 to align with yOffsetVh
    xOffsetVh: 0,         // Default 0
    aspectRatio: 1.3875   // Final: 1.3875
};

function initMap() {
    const mapLayer = document.getElementById('map-layer');
    if (!mapLayer) return;

    mapLayer.style.backgroundImage = 'none';
    mapLayer.innerHTML = '';

    const t1 = document.createElement('div');
    t1.id = 'map-tile-1';
    t1.className = 'map-tile';
    styleTile(t1);
    mapLayer.appendChild(t1);

    const t2 = document.createElement('div');
    t2.id = 'map-tile-2';
    t2.className = 'map-tile';
    styleTile(t2);
    styleTile(t2);
    mapLayer.appendChild(t2);

    // Initialize Weather Tiles (if loaded)
    if (typeof initWeather === 'function') initWeather();
}

function styleTile(div) {
    div.style.position = 'absolute';
    div.style.top = '0';
    div.style.height = '100%';
    div.style.backgroundImage = 'url("1024px-Mercator-projection.jpg")';
    div.style.backgroundSize = '100% 100%';
    div.style.backgroundRepeat = 'no-repeat';
}

// Calibration Setter
function setMapCalibration(ar, gridOffsetVh, widthPercent, xOffsetVh) {
    if (ar !== undefined) MAP_CONFIG.aspectRatio = ar;
    if (gridOffsetVh !== undefined) MAP_CONFIG.gridOffsetVh = gridOffsetVh;
    if (widthPercent !== undefined) MAP_CONFIG.widthPercent = widthPercent;
    if (xOffsetVh !== undefined) MAP_CONFIG.xOffsetVh = xOffsetVh;
}

function getMapMetrics() {
    const app = document.getElementById('app');
    const width = app.clientWidth;
    // Fix: Use actual container height to match CSS height:100% constraint
    // This ensures overlays match the background image stretching regardless of window AR.
    const height = app.clientHeight;

    // Note: yOffset/gridOffset are percentages of Height
    const baseOffsetPx = height * (MAP_CONFIG.yOffsetVh / 100);
    const gridOffsetPx = height * (MAP_CONFIG.gridOffsetVh / 100);
    const xOffsetPx = width * (MAP_CONFIG.xOffsetVh / 100);

    return {
        width,
        height,
        yOffset: baseOffsetPx,
        gridOffset: gridOffsetPx,
        xOffset: xOffsetPx,
        sunLon
    };
}

function updateMap(now) {
    if (typeof getSunPosition !== 'function') return;

    const sunPos = getSunPosition(now);
    sunLon = sunPos.longitude;

    const mapLayer = document.getElementById('map-layer');
    if (!mapLayer) return;

    const t1 = document.getElementById('map-tile-1');
    const t2 = document.getElementById('map-tile-2');
    if (!t1 || !t2) {
        initMap();
        return;
    }

    const mapSunPercent = (sunLon + 180) / 360 * 100;

    // BaseX Logic
    let baseX = 50 - mapSunPercent;

    // Apply Width Scaling
    const tileWidth = 100 * (MAP_CONFIG.widthPercent / 100);

    t1.style.width = `${tileWidth}%`;
    t2.style.width = `${tileWidth}%`;

    // Image Path Safety
    const bgUrl = 'url("1024px-Mercator-projection.jpg")';
    if (t1.style.backgroundImage !== bgUrl) t1.style.backgroundImage = bgUrl;
    if (t2.style.backgroundImage !== bgUrl) t2.style.backgroundImage = bgUrl;

    // Positioning
    t1.style.left = `${baseX}vw`;

    let t2Pos = 0;
    if (baseX > 0) {
        t2Pos = baseX - 100;
    } else {
        t2Pos = baseX + 100;
    }

    t2.style.left = `${t2Pos}vw`;

    t1.style.top = `${MAP_CONFIG.yOffsetVh}vh`;
    t1.style.top = `${MAP_CONFIG.yOffsetVh}vh`;
    t2.style.top = `${MAP_CONFIG.yOffsetVh}vh`;

    // Sync Weather Layer
    if (typeof updateWeatherLayer === 'function') {
        updateWeatherLayer(t1.style.left, t1.style.width, t2.style.left, t2.style.width);
    }
}

window.initMap = initMap;
window.getMapMetrics = getMapMetrics;
window.updateMap = updateMap;
window.setMapCalibration = setMapCalibration;
