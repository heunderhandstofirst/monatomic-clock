// Overlays Logic
// Removed imports

let cvsOverlay, ctxOverlay;
let cvsShadow, ctxShadow;

// Helper to project Lat/Lng to X/Y coordinates Centered on Sun
function project(lat, lng, metrics) {
    const width = metrics.width;
    const height = metrics.height;

    // Final Calibration (User Provided)
    const calX = 0.6;
    const calV = 1.28;

    // CENTER + CALIBRATION
    // We start with the difference from the Sun
    let diff = (lng - metrics.sunLon) + calX; // Add Calibration Shift

    // Normalize to -180 to +180
    while (diff > 180) diff -= 360;
    while (diff < -180) diff += 360;

    // Center + Offset
    const x = (width / 2) + (diff / 360 * width);

    let latRad = lat * Math.PI / 180;
    if (latRad > 1.48) latRad = 1.48; // Clamp85 deg
    if (latRad < -1.48) latRad = -1.48;

    const mercN = Math.log(Math.tan((Math.PI / 4) + (latRad / 2)));
    // Raw Mercator percentage (0 = Top/North, 0.5 = Equator, 1 = Bottom/South)
    let yPct = 0.5 - (mercN / (2 * Math.PI));

    // Apply Vertical Stretch (Centered on Equator: 0.5)
    // NewDist = OldDist * Scale
    yPct = 0.5 + (yPct - 0.5) * calV;

    return { x, y: yPct * height };
}

function updateOverlays(now) {
    // 1. Setup Sharp Overlay Canvas (Lights, Icons)
    if (!cvsOverlay) {
        cvsOverlay = document.getElementById('overlay-canvas');
        if (cvsOverlay) ctxOverlay = cvsOverlay.getContext('2d');
    }
    // 2. Setup Blurred Shadow Canvas
    if (!cvsShadow) {
        cvsShadow = document.getElementById('shadow-canvas');
        if (cvsShadow) ctxShadow = cvsShadow.getContext('2d');
    }

    if (!cvsOverlay || !cvsShadow) return;

    const rect = cvsOverlay.parentNode.getBoundingClientRect();

    // Resize both if needed
    // Resize Overlay (Exact Fit)
    if (cvsOverlay.width !== rect.width || cvsOverlay.height !== rect.height) {
        cvsOverlay.width = rect.width;
        cvsOverlay.height = rect.height;
    }

    // Resize Shadow (Expanded Fit to handle Blur Bleed)
    const blurBuffer = 50; // Pixels extra on each side
    const sW = rect.width + (blurBuffer * 2);
    const sH = rect.height + (blurBuffer * 2);

    if (cvsShadow.width !== sW || cvsShadow.height !== sH) {
        cvsShadow.width = sW;
        cvsShadow.height = sH;
        // Force style to center the expanded canvas
        cvsShadow.style.width = `${sW}px`;
        cvsShadow.style.height = `${sH}px`;
        cvsShadow.style.left = `-${blurBuffer}px`;
        cvsShadow.style.top = `-${blurBuffer}px`;
    }

    if (typeof getMapMetrics !== 'function' || typeof getSunPosition !== 'function') return;

    const metrics = getMapMetrics();
    const sunPos = getSunPosition(now);

    // Clear Both
    ctxOverlay.clearRect(0, 0, cvsOverlay.width, cvsOverlay.height);

    // Clear Shadow (Reset Transform first to clear full buffer)
    ctxShadow.setTransform(1, 0, 0, 1, 0, 0);
    ctxShadow.clearRect(0, 0, cvsShadow.width, cvsShadow.height);

    // Apply Translation for Drawing (Align (0,0) to Screen Top-Left)
    // The canvas is shifted -50px, so we draw at +50px to land on screen 0.
    ctxShadow.translate(blurBuffer, blurBuffer);

    // --- 1. Draw Night Shadow (on Blurred Canvas) ---
    // Correction: Use metrics.gridOffset (User Calibrated Y) instead of base yOffset
    drawNightShadow(ctxShadow, metrics, sunPos);

    // --- 2. Draw City Lights (on Sharp Canvas) ---
    drawCityLights(ctxOverlay, metrics, sunPos);

    // --- 3. Draw Sun Icon (Subsolar) ---
    drawSunIcon(ctxOverlay, metrics, sunPos);

    // --- 4. Draw Moon Icon ---
    if (typeof getMoonPosition === 'function') {
        const moonPos = getMoonPosition(now);
        drawMoonIcon(ctxOverlay, metrics, moonPos);
    }

    // --- CALIBRATION/DEBUG REMOVED ---
}

function drawVerificationGrid(ctx, metrics) {
    if (!ctx) return;

    ctx.fillStyle = 'red';
    ctx.strokeStyle = 'white'; // White border for contrast
    ctx.lineWidth = 1.5;

    const drawDot = (lat, lng) => {
        const coords = project(lat, lng, metrics);
        const x = coords.x;
        const y = coords.y + metrics.gridOffset;

        // Skip if off screen (vertical only, horizontal wraps)
        if (y < -10 || y > ctx.canvas.height + 10) return;

        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 2 * Math.PI); // Radius 4
        ctx.fill();
        ctx.stroke();
    };

    // 1. Prime Meridian Dots (15, 30, 45, 60 N & S)
    const meridianLats = [15, 30, 45, 60, -15, -30, -45, -60];
    meridianLats.forEach(lat => drawDot(lat, 0));

    // 2. Equator Dots (Every 15 degrees)
    // Loop -180 to 165 (180 is same as -180)
    for (let lng = -180; lng < 180; lng += 15) {
        drawDot(0, lng);
    }
}

// Global vars to hold canvas refs to avoid querying DOM every frame
// (Already declared at top)

function drawCalibrationGrid(ctx, metrics) {
    // ... (logic remains but unused)
}

function drawNightShadow(ctx, metrics, sunPos) {
    const declination = sunPos.declination * Math.PI / 180;
    const width = metrics.width;
    const height = metrics.height;

    // FIX: Use gridOffset (Calibrated Y) instead of yOffset (0)
    // The Map was shifted by gridOffset, so Shadow must match.
    const yOffset = metrics.gridOffset;

    const xOffset = metrics.xOffset || 0;

    // console.log('Drawing Shadow. Metrics:', { width, height, yOffset, xOffset, declination });

    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)'; // Reduced opacity as per user feedback
    ctx.beginPath();
    const cvsW = ctx.canvas.width;
    const cvsH = ctx.canvas.height;

    // Fill entire screen with dark (with buffer for blur)
    // Extend margin significantly to handle wide screens/repeating maps and blur
    const blurMargin = Math.max(width, height) * 0.75;
    ctx.fillRect(-blurMargin, -blurMargin, cvsW + blurMargin * 2, cvsH + blurMargin * 2);

    // Cut out the DAY mode
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();

    const dayPoints = [];
    const step = width / 150; // Higher resolution for smooth curve

    // Draw Day Shape
    // Extend loop well beyond screen to ensure smooth terminator at edges
    for (let x = -blurMargin; x <= width + blurMargin; x += step) {
        // Calculate Hour Angle (H) corresponding to this screen X
        // X=0 -> -180 deg (Midnight)
        // X=Width/2 -> 0 deg (Noon)
        // X=Width -> +180 deg (Midnight)

        // Adjust pct to be relative to the actual Map Width
        const pct = x / width;
        const lonRel = (pct * 360) - 180; // -180 to 180 (and beyond)
        const H = lonRel * Math.PI / 180; // Radians

        let termLat;
        if (Math.abs(declination) < 0.01) {
            if (Math.cos(H) > 0) continue; // Equinox: Day is where cos(H) > 0? No.
            // Equinox terminator is Longitude lines (+/- 90 from Sun).
            // H=0 (Noon). H=-PI/2 (Sunrise). H=PI/2 (Sunset).
            // Day is -PI/2 to PI/2.
            // cos(H) > 0 in this range.
            // If we want the Day Polygon points.
            // The latitude is -90 to 90.
            // We just need a box?
            // "continue" skips points.
            // Let's rely on standard formula which handles small Dec fine usually.
            // But if exactly 0, tan(0) is 0. Div by zero.
            // So we need special handling or just min value.
            const safeDec = declination === 0 ? 0.0001 : declination;
            termLat = Math.atan(-Math.cos(H) / Math.tan(safeDec));
        } else {
            // Standard Terminator Formula
            termLat = Math.atan(-Math.cos(H) / Math.tan(declination));
        }

        if (termLat !== undefined) {
            const mercN = Math.log(Math.tan((Math.PI / 4) + (termLat / 2)));
            const yMap = (height / 2) - (width * mercN / (2 * Math.PI));

            dayPoints.push({ x: x, y: yMap + yOffset });
        }
    }

    // Close the polygon for the DAY area
    if (declination > 0) {
        // Northern Summer: Sun North. Day includes North Pole (Top).
        // Curve is "Valley" (High at ends, Low in center).
        // Close at Top.
        dayPoints.push({ x: width + blurMargin, y: -blurMargin }); // Top Right
        dayPoints.push({ x: -blurMargin, y: -blurMargin });     // Top Left
    } else {
        // Northern Winter: Sun South. Day includes South Pole (Bottom).
        // Curve is "Mountain" (Low at ends, High in center).
        // Close at Bottom.
        dayPoints.push({ x: width + blurMargin, y: cvsH + blurMargin }); // Bottom Right
        dayPoints.push({ x: -blurMargin, y: cvsH + blurMargin });     // Bottom Left
    }

    if (dayPoints.length > 0) {
        ctx.moveTo(dayPoints[0].x, dayPoints[0].y);
        for (let i = 1; i < dayPoints.length; i++) {
            ctx.lineTo(dayPoints[i].x, dayPoints[i].y);
        }
        ctx.fill();
    }

    ctx.globalCompositeOperation = 'source-over';
}

function drawCityLights(ctx, metrics, sunPos) {
    if (typeof CITIES === 'undefined') return;
    ctx.fillStyle = '#ffffff';
    // ctx.globalAlpha = 0.8; // Full bright for contrast against fuzzy shadow
    const sunLon = sunPos.longitude;
    const width = metrics.width;
    const yOffset = metrics.gridOffset;

    CITIES.forEach(city => {
        // Use the new project() which centers based on Sun
        const coords = project(city.lat, city.lng, metrics);
        const x = coords.x;
        const y = coords.y + yOffset;

        if (y < 0 || y > ctx.canvas.height) return;
        // Wrap X check? The project() might return outside 0-Width if logic differs, 
        // but our center logic keeps it relative -180 to 180 mapped to screen?
        // Actually, logic is: (diff / 360 * width). range -0.5W to +0.5W. + Center (0.5W) -> 0 to W.
        // So cities "behind" the world seam will be wrapped automatically by the differential logic?
        // Wait, diff logic ensures closest path. So -170 vs +170 might jump? 
        // Ideally we want 0 to W. 
        // If x < 0, x += Width? 
        // Let's assume project handles the view logic.

        // Wrap Check: If city is at edge, drawing a dot is fine.

        // Simple day/night check for lights
        const d2r = Math.PI / 180;
        const centralAngle = Math.acos(
            Math.sin(city.lat * d2r) * Math.sin(sunPos.declination * d2r) +
            Math.cos(city.lat * d2r) * Math.cos(sunPos.declination * d2r) * Math.cos((city.lng - sunLon) * d2r)
        );

        if (centralAngle > Math.PI / 2) {
            ctx.beginPath();
            ctx.arc(x, y, 1.3, 0, 2 * Math.PI);
            ctx.fill();

            // Handle edge wrapping for drawing?
            // If x is near 0, might need to draw at x+W?
            if (x < 2) {
                ctx.beginPath(); ctx.arc(x + width, y, 1.3, 0, 2 * Math.PI); ctx.fill();
            } else if (x > width - 2) {
                ctx.beginPath(); ctx.arc(x - width, y, 1.3, 0, 2 * Math.PI); ctx.fill();
            }
        }
    });
    ctx.globalAlpha = 1.0;
}

// Load Sun Image
const sunImg = new Image();
sunImg.onload = () => console.log('Sun Image Loaded:', sunImg.width, sunImg.height);
sunImg.onerror = (e) => console.error('Sun Image Error:', e);
sunImg.src = 'MonetSun.png';

// Load Moon Image
const moonImg = new Image();
moonImg.onload = () => console.log('Moon Image Loaded:', moonImg.width, moonImg.height);
moonImg.onerror = (e) => console.error('Moon Image Error:', e);
moonImg.src = 'ImLuna.png';

// Load Vitruvian Man Image
const vitruvianImg = new Image();
vitruvianImg.onload = () => console.log('Vitruvian Image Loaded:', vitruvianImg.width, vitruvianImg.height);
vitruvianImg.onerror = (e) => console.error('Vitruvian Image Error:', e);
vitruvianImg.src = 'Vitruvian.png';

function drawSunIcon(ctx, metrics, sunPos) {
    const coords = project(sunPos.declination, sunPos.longitude, metrics);
    const x = coords.x;
    const y = coords.y + metrics.gridOffset;

    if (y < -50 || y > ctx.canvas.height + 50) return;

    // Use relative sizing based on Map Width
    // Base scale: 12px radius on a ~1500px wide map seems to be the baseline.
    // Ratio: 12 / 1500 = 0.008
    const baseR = metrics.width * 0.008;
    const sunRadius = Math.max(baseR, 8); // Minimum size 8px

    if (sunImg.complete && sunImg.naturalWidth > 0) {
        // Draw Corona (Yellow Haze) - BEHIND the Sun Image
        const coronaRadius = sunRadius * 4; // Extend glow
        const glow = ctx.createRadialGradient(x, y, sunRadius, x, y, coronaRadius);
        glow.addColorStop(0, 'rgba(255, 200, 0, 0.6)'); // Yellow/Orange tint
        glow.addColorStop(1, 'rgba(255, 200, 0, 0)');

        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, coronaRadius, 0, 2 * Math.PI);
        ctx.fill();

        // Draw Image centered
        // Note: MonetSun.png likely has transparency/padding. 
        // We render it slightly larger than the "radius * 2" to fill the visual space.
        // Factor of 2.8 seems appropriate if 2.0 looked "tinier".
        const size = sunRadius * 2.8;
        ctx.drawImage(sunImg, x - size / 2, y - size / 2, size, size);
    } else {
        console.log('Sun Image NOT ready. State:', sunImg.readyState, sunImg.src);
        // Fallback: CYAN to indicate failure to load image
        const gradient = ctx.createRadialGradient(x, y, sunRadius, x, y, sunRadius * 2.5);
        gradient.addColorStop(0, 'rgba(0, 255, 255, 0.8)'); // Cyan
        gradient.addColorStop(1, 'rgba(0, 255, 255, 0)');
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(x, y, sunRadius * 2.5, 0, 2 * Math.PI);
        ctx.fill();
        ctx.fillStyle = '#00FFFF'; // Bright Cyan Core
        ctx.beginPath();
        ctx.arc(x, y, sunRadius, 0, 2 * Math.PI);
        ctx.fill();
    }
}

function drawMoonIcon(ctx, metrics, moonPos) {
    const coords = project(moonPos.latitude, moonPos.longitude, metrics);
    const x = coords.x;
    const y = coords.y + metrics.gridOffset;

    if (y < -50 || y > ctx.canvas.height + 50) return;

    // Use same relative sizing metric
    const baseR = metrics.width * 0.008;
    const r = Math.max(baseR, 8); // Radius

    // 1. Draw Corona/Glow
    const glow = ctx.createRadialGradient(x, y, r, x, y, r * 3);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
    glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, r * 3, 0, 2 * Math.PI);
    ctx.fill();

    // 2. Draw Moon Image
    if (moonImg.complete && moonImg.naturalWidth > 0) {
        const size = r * 2.2;
        ctx.drawImage(moonImg, x - size / 2, y - size / 2, size, size);

        // 3. Draw Shadow (Phase Logic) - Rendered ON TOP of the image
        // Using Path Construction to avoid destination-out erasing the image.
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.85)'; // Dark shadow
        ctx.beginPath();

        let p = moonPos.phaseAngle; // 0-360
        // TermWidth: +r to -r.
        // cos(0) = 1. TermWidth = r.
        // cos(180) = -1. TermWidth = -r.
        const termWidth = r * Math.cos(p * Math.PI / 180);

        // STANDARD LOGIC (Waxing=Shadow Left, Waning=Shadow Right)
        if (p < 180) { // Waxing (0-180) -> Lit Right, Shadow Left
            // Base Shadow: Left Semicircle
            ctx.arc(x, y, r, Math.PI / 2, 3 * Math.PI / 2); // Left Side

            if (p < 90) { // Crescent (mostly dark)
                // Shadow on Left + Ellipse on Right
                ctx.ellipse(x, y, Math.abs(termWidth), r, 0, 3 * Math.PI / 2, 5 * Math.PI / 2); // Right side arc
            } else { // Gibbous (mostly lit)
                // Shadow on Left MINUS Ellipse on Left
                ctx.ellipse(x, y, Math.abs(termWidth), r, 0, 3 * Math.PI / 2, Math.PI / 2, true);
            }
        } else { // Waning (180-360) -> Lit Left, Shadow Right
            // Base Shadow: Right Semicircle
            ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2); // Right Side

            if (p < 270) { // Gibbous (mostly lit)
                // Shadow on Right MINUS Ellipse on Right
                ctx.ellipse(x, y, Math.abs(termWidth), r, 0, Math.PI / 2, -Math.PI / 2, true);
            } else { // Crescent (mostly dark)
                // Shadow on Right + Ellipse on Left
                ctx.ellipse(x, y, Math.abs(termWidth), r, 0, Math.PI / 2, 3 * Math.PI / 2, false);
            }
        }
        ctx.fill();
        ctx.restore();

    } else {
        // Fallback
        ctx.fillStyle = '#FFF';
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 2 * Math.PI);
        ctx.fill();
    }
}




function drawPalmTree(ctx, metrics) {
    if (!palmTreeImg.complete || palmTreeImg.naturalWidth === 0) return;

    // California Coordinates (Approximate Center - Fresno)
    const lat = 36.7378;
    const lng = -119.7871;

    const coords = project(lat, lng, metrics);
    const x = coords.x;
    const y = coords.y + metrics.gridOffset;

    if (y < -50 || y > ctx.canvas.height + 50) return;

    // Size of the icon
    const size = 24;

    // Draw centered
    ctx.drawImage(palmTreeImg, x - size / 2, y - size / 2, size, size);
}

window.updateOverlays = updateOverlays;
