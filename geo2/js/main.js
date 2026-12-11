// Main Entry Point
// Removed imports

console.log('Geochron World Clock Starting...');

function tick() {
    const now = new Date();

    // Check if globals exist (order matters)
    if (window.updateAstronomy) window.updateAstronomy(now); // Optional if using getSunPosition directly
    if (window.updateMap) window.updateMap(now);
    if (window.updateOverlays) window.updateOverlays(now);
    if (window.updateSolarSystem) window.updateSolarSystem(now);
    if (window.updateUI) window.updateUI(now);

    // Periodic check for new radar data
    if (typeof checkWeatherUpdate === 'function') checkWeatherUpdate(now);

    requestAnimationFrame(tick);
}

function init() {
    if (window.initMap) window.initMap();
    if (window.initUI) window.initUI();

    // Start the loop
    tick();
}

// Wait for DOM
document.addEventListener('DOMContentLoaded', init);
