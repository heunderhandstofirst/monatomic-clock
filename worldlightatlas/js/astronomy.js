// Astronomy Logic - Simplified for Visuals

// Returns the current solar declination (tilt) and sun longitude (GHA equivalent offset)
function getSunPosition(date) {
    const startOfYear = new Date(date.getFullYear(), 0, 1); // Jan 1st
    const dayOfYear = Math.floor((date - startOfYear) / (1000 * 60 * 60 * 24));

    // Approximate Solar Declination (simple sine wave)
    const tilt = 23.44;
    const declination = -tilt * Math.cos((2 * Math.PI / 365) * (dayOfYear + 10));

    // Equation of Time (EOT)
    const utcHours = date.getUTCHours() + (date.getUTCMinutes() / 60) + (date.getUTCSeconds() / 3600);
    const sunLongitude = (12 - utcHours) * 15;

    let normLon = sunLongitude;
    while (normLon > 180) normLon -= 360;
    while (normLon < -180) normLon += 360;

    return {
        declination: declination,
        longitude: normLon,
        dayOfYear: dayOfYear
    };
}

// Approximate Moon Position and Phase
function getMoonPosition(date) {
    // Simple approximation
    // Julian Date
    const JD = (date.getTime() / 86400000) + 2440587.5;
    const D = JD - 2451545.0; // Days since J2000

    // Mean elements of lunar orbit
    const L = (218.316 + 13.176396 * D) % 360; // Mean longitude
    const M = (134.963 + 13.064993 * D) % 360; // Mean anomaly
    const F = (93.272 + 13.229350 * D) % 360; // Mean distance from node

    // Longitude (ecliptic)
    const lon = L + 6.289 * Math.sin(M * Math.PI / 180);
    // Latitude (ecliptic) - small, approx 5 deg tilt
    const lat = 5.128 * Math.sin(F * Math.PI / 180);

    // Approximate Sun Longitude for phase
    // Mean Ion of Sun
    const Ms = (357.529 + 0.98560028 * D) % 360;
    const Ls = (280.466 + 0.98564736 * D) % 360;
    const sunLon = Ls + 1.915 * Math.sin(Ms * Math.PI / 180);

    // Phase Angle (0=New, 180=Full)
    let phaseAngle = (lon - sunLon);
    while (phaseAngle < 0) phaseAngle += 360;
    while (phaseAngle >= 360) phaseAngle -= 360;

    // Convert to GHA equivalent (Relative to Earth rotation)
    // Similar to Sun: (12 - UTC) * 15 but offset by RA. 
    // Simplified: Moon lags sun by phaseAngle.

    // Sun GHA (Longitude where Sun is overhead)
    const utcHours = date.getUTCHours() + (date.getUTCMinutes() / 60);
    const sunGHA = (12 - utcHours) * 15; // +180 to -180 range handled by normalization

    // Moon GHA is approx SunGHA - PhaseDiff? 
    // If Full Moon (180 away), Moon is Opposite Sun.
    // If Sun is at 0 deg Lon, Moon is at 180 deg Lon.
    // So MoonLon = SunLon - PhaseAngle?
    // Let's check: New Moon (Phase=0) -> Moon = Sun. Correct.
    // Full Moon (Phase=180) -> Moon = Sun - 180. Correct.

    let moonGeoLon = sunGHA - phaseAngle;

    // Normalize -180 to 180
    while (moonGeoLon > 180) moonGeoLon -= 360;
    while (moonGeoLon < -180) moonGeoLon += 360;

    // Phase (0-1) for rendering
    // 0 = New, 0.5 = Full, 1 = New
    // Waning/Waxing:
    // 0-180: Waxing (New -> Full)
    // 180-360: Waning (Full -> New)

    return {
        longitude: moonGeoLon,
        latitude: lat, // Declination approx equal to ecliptic lat + tilt effects (ignored for simple icon)
        phaseAngle: phaseAngle, // 0-360
        isWaxing: phaseAngle < 180
    };
}

window.getMoonPosition = getMoonPosition;

// Make accessible globally
window.getSunPosition = getSunPosition;

// Calculate Sunrise/Sunset (UTC)
// Returns { rise: Date|null, set: Date|null }
// derived from NOAA Solar Calc formulas
function getSunriseSunset(date, lat, lng) {
    const startOfYear = new Date(date.getFullYear(), 0, 1);
    const dayOfYear = Math.floor((date - startOfYear) / (1000 * 60 * 60 * 24)) + 1;

    // Convert to radians
    const rad = Math.PI / 180;
    const deg = 180 / Math.PI;

    // Approx Solar Declination
    // Precise enough for visualization? Let's use a slightly better one if possible or stick to the simple one
    // Using simple one consistent with getSunPosition for now to match visual position
    // Declination = -23.44 * cos(360/365 * (d + 10))
    const declination = -23.44 * Math.cos((360 / 365) * (dayOfYear + 10) * rad);

    // Equation of Time (minutes)
    // EOT = 60 * (-0.171*sin(0.0337*d + 0.465) - 0.1299*sin(0.01787*d - 0.168))
    // Note: getSunPosition used a simplified EOT logic derived from UTC vs GHA. 
    // Let's use a standard Approx EOT here for time calculation.
    const b = (360 / 365) * (dayOfYear - 81) * rad;
    const eot = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);

    // Hour Angle
    // cos(HA) = (sin(Altitude) - sin(Lat)*sin(Dec)) / (cos(Lat)*cos(Dec))
    // Altitude for Rise/Set = -0.833 deg (radius + refraction)
    const altitude = -0.833;
    const cosHA = (Math.sin(altitude * rad) - Math.sin(lat * rad) * Math.sin(declination * rad)) /
        (Math.cos(lat * rad) * Math.cos(declination * rad));

    let rise = null;
    let set = null;

    if (cosHA >= -1 && cosHA <= 1) {
        const ha = Math.acos(cosHA) * deg;

        // Solar Noon (UTC minutes) = 720 - 4*Lng - EOT
        // (720 min is 12:00)
        // Lng is positive East? Usually. Geo2 uses +East?
        // Let's assume +East. 4 min per degree.
        const solarNoon = 720 - (4 * lng) - eot;

        const riseMin = solarNoon - (ha * 4);
        const setMin = solarNoon + (ha * 4);

        // Convert to Date objects
        // Base is midnight UTC of the given date
        const baseTime = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));

        rise = new Date(baseTime.getTime() + riseMin * 60000);
        set = new Date(baseTime.getTime() + setMin * 60000);
    }

    return { rise, set };
}

window.getSunriseSunset = getSunriseSunset;

// --- Planet Orbits (Approximate) ---
// Epoch J2000
const PLANET_DATA = {
    Mercury: { period: 87.97, epochLon: 252.25 },
    Venus: { period: 224.70, epochLon: 181.98 },
    Earth: { period: 365.256, epochLon: 100.46 },
    Mars: { period: 686.98, epochLon: 355.45 },
    Jupiter: { period: 4332.59, epochLon: 34.40 },
    Saturn: { period: 10759.22, epochLon: 49.94 },
    Uranus: { period: 30685.4, epochLon: 313.23 },
    Neptune: { period: 60189.0, epochLon: 304.88 }
};

function getPlanetHeliocentricLon(planetName, date) {
    const p = PLANET_DATA[planetName];
    if (!p) return 0;

    // Days since J2000 (Jan 1, 2000 12:00 UTC)
    const j2000 = new Date('2000-01-01T12:00:00Z');
    const days = (date - j2000) / (1000 * 60 * 60 * 24);

    // Mean motion (degrees per day)
    const n = 360 / p.period;

    // Mean Longitude
    let L = p.epochLon + (n * days);

    // Normalize
    L = L % 360;
    if (L < 0) L += 360;

    // Correction for Earth to appear "Due North" on Jan 1st?
    // User Constraint: "planet earth to appear due north of the sun on jan 1st"
    // On Jan 1st, Earth is approx at perihelion (Lon ~102 deg).
    // If "Due North" means 90 deg (Top of screen) or -90/270?
    // Let's assume Screen North is -90 deg (standard math notation usually 0 is East, -90 North/Up in Canvas)
    // Or CSS: 0 deg is Top/North? 
    // Let's return the Astronomical Longitude here. 
    // The Renderer will handle the rotation to align Jan 1st to North.

    return L;
}

window.getPlanetHeliocentricLon = getPlanetHeliocentricLon;
