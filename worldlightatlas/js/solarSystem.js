// Solar System Overlay (Orrery)

console.log('Solar System Script Loaded');

let solarSystemContainer = null;
const PLANET_NAMES = ['Mercury', 'Venus', 'Earth', 'Moon', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];
let planetElements = {};
let orbitElements = {};

function initSolarSystem() {
    console.log('initSolarSystem called');

    // 1. Create Container if missing
    if (!document.getElementById('solar-system-layer')) {
        const app = document.getElementById('app');
        if (app) {
            const container = document.createElement('div');
            container.id = 'solar-system-layer';
            // FORCE INLINE STYLES for Container
            container.style.position = 'absolute';
            container.style.top = '0';
            container.style.left = '0';
            container.style.width = '100%';
            container.style.height = '100%';
            container.style.pointerEvents = 'none';
            container.style.zIndex = '50';
            container.style.overflow = 'hidden';
            container.style.background = 'transparent'; // Ensure transparent
            container.style.border = 'none';

            app.appendChild(container);
        } else {
            return;
        }
    }
    solarSystemContainer = document.getElementById('solar-system-layer');
    solarSystemContainer.innerHTML = ''; // Reset

    // 2. Create Planet Elements & Orbits
    PLANET_NAMES.forEach(name => {
        // Orbit Path (Ring)
        const orbit = document.createElement('div');
        orbit.className = 'planet-orbit';
        orbit.id = `orbit-${name}`;
        // FORCE INLINE STYLES for Orbit
        orbit.style.position = 'absolute';
        orbit.style.border = '1px solid rgba(255, 255, 255, 0.15)'; // Slightly visible ring
        orbit.style.borderRadius = '50%';
        orbit.style.pointerEvents = 'none';
        orbit.style.background = 'transparent';
        orbit.style.boxShadow = 'none';

        solarSystemContainer.appendChild(orbit);
        orbitElements[name] = orbit;

        // Container for Planet Image + Label
        const wrapper = document.createElement('div');
        wrapper.className = `planet-wrapper planet-${name.toLowerCase()}`;
        wrapper.id = `planet-${name}`;
        // FORCE INLINE STYLES for Wrapper
        wrapper.style.position = 'absolute';
        wrapper.style.display = 'block';
        wrapper.style.transform = 'translate(-50%, -50%)';
        wrapper.style.zIndex = '100'; // Higher than container
        wrapper.style.pointerEvents = 'auto'; // Allow hover
        wrapper.style.background = 'transparent';
        wrapper.style.border = 'none';
        wrapper.style.outline = 'none';
        wrapper.style.boxShadow = 'none';

        // Hover Effect
        wrapper.onmouseenter = () => {
            const img = wrapper.querySelector('img');
            const lbl = wrapper.querySelector('.planet-label');
            if (img) img.style.transform = 'scale(1.5)';
            if (lbl) lbl.style.opacity = '1';
        };
        wrapper.onmouseleave = () => {
            const img = wrapper.querySelector('img');
            const lbl = wrapper.querySelector('.planet-label');
            if (img) img.style.transform = 'scale(1.0)';
            if (lbl) lbl.style.opacity = '0';
        };


        // Planet Image
        const img = document.createElement('img');
        img.className = 'planet-img';
        img.src = name === 'Moon' ? 'ImLuna.png' : `${name}.png`;
        img.alt = name;
        // FORCE INLINE STYLES for Image
        img.style.display = 'block';
        if (name === 'Saturn') {
            img.style.width = '96px';
            img.style.height = '96px';
        } else if (name === 'Jupiter') {
            img.style.width = '54px';
            img.style.height = '54px';
        } else if (name === 'Earth') {
            img.style.width = '38px';
            img.style.height = '38px';
        } else if (name === 'Moon') {
            img.src = 'ImLuna.png';
            img.style.width = '12px';
            img.style.height = '12px';
        } else {
            img.style.width = '24px';
            img.style.height = '24px';
        }
        img.style.objectFit = 'contain';
        img.style.border = 'none';            // Explicitly remove border
        img.style.outline = 'none';           // Explicitly remove outline
        img.style.background = 'transparent'; // Explicitly transparent
        img.style.backgroundColor = 'transparent';
        img.style.boxShadow = 'none';
        img.style.padding = '0';
        img.style.margin = '0';
        img.style.transition = 'transform 0.2s';

        // Remove browser default styling for broken images or active links
        img.style.textDecoration = 'none';

        img.onerror = () => console.warn(`Failed to load image: ${name}.png`);
        wrapper.appendChild(img);

        // Add Label
        const label = document.createElement('div');
        label.className = 'planet-label';
        label.innerText = name;
        // FORCE INLINE STYLES for Label
        label.style.position = 'absolute';
        label.style.top = '100%';
        label.style.left = '50%';
        label.style.transform = 'translateX(-50%)';
        label.style.marginTop = '4px';
        label.style.fontSize = '10px';
        label.style.color = 'rgba(255, 255, 255, 0.8)';
        label.style.textShadow = '0 0 2px black';
        label.style.whiteSpace = 'nowrap';
        label.style.opacity = '0'; // Hidden by default
        label.style.transition = 'opacity 0.2s';
        label.style.border = 'none';
        label.style.background = 'transparent';

        wrapper.appendChild(label);

        solarSystemContainer.appendChild(wrapper);
        planetElements[name] = wrapper;
    });
}

function updateSolarSystem(now) {
    if (!solarSystemContainer) {
        initSolarSystem();
        return;
    }

    if (typeof getMapMetrics !== 'function' || typeof getSunPosition !== 'function' || typeof getPlanetHeliocentricLon !== 'function') {
        return;
    }

    const metrics = getMapMetrics();
    const sunPos = getSunPosition(now);

    // 1. Find Sun CENTER on screen - Logic synced with overlays.js
    const width = metrics.width;
    const height = metrics.height;

    // Hardcoded cal from overlays.js (match these values)
    const calX = 0.6;
    const calV = 1.28;

    const sunScreenX = (width / 2) + (calX / 360 * width);

    let latRad = sunPos.declination * Math.PI / 180;
    const mercN = Math.log(Math.tan((Math.PI / 4) + (latRad / 2)));
    let yPct = 0.5 - (mercN / (2 * Math.PI));
    yPct = 0.5 + (yPct - 0.5) * calV;
    const sunScreenY = yPct * height + metrics.gridOffset;

    // 3. Planet Radii
    const minDim = Math.min(width, height);
    const AU = minDim * 0.15; // 1 AU = 15% of screen min dimension

    const ORBIT_RADII = {
        Mercury: 0.4 * AU,
        Venus: 0.72 * AU,
        Earth: 1.0 * AU,
        Mars: 1.52 * AU,
        Jupiter: 2.5 * AU,
        Saturn: 3.2 * AU,
        Uranus: 4.0 * AU,
        Neptune: 4.8 * AU
    };

    // 4. Calculate Positions
    let earthPX = 0, earthPY = 0, earthThetaRad = 0;

    PLANET_NAMES.forEach(name => {
        let pX, pY, radius;

        if (name === 'Moon') {
            const moonPos = typeof getMoonPosition === 'function' ? getMoonPosition(now) : { phaseAngle: 0 };
            radius = 0.25 * AU; // Orbit size relative to Earth (increased to prevent overlap)

            // visually, from Earth to Sun is angle: earthThetaRad + Math.PI
            // phaseAngle = 0 (New Moon) means Moon is between Earth and Sun
            // angle from Earth to Moon = earthThetaRad + Math.PI - (moonPos.phaseAngle * Math.PI / 180)
            const moonThetaRad = earthThetaRad + Math.PI - (moonPos.phaseAngle * Math.PI / 180);

            pX = earthPX + radius * Math.cos(moonThetaRad);
            pY = earthPY + radius * Math.sin(moonThetaRad);

            const orb = orbitElements[name];
            if (orb) {
                orb.style.width = `${radius * 2}px`;
                orb.style.height = `${radius * 2}px`;
                orb.style.left = `${earthPX - radius}px`;
                orb.style.top = `${earthPY - radius}px`;
            }

        } else {
            const helioLon = getPlanetHeliocentricLon(name, now);
            radius = ORBIT_RADII[name];

            const visualThetaRad = (10 - helioLon) * Math.PI / 180;

            pX = sunScreenX + radius * Math.cos(visualThetaRad);
            pY = sunScreenY + radius * Math.sin(visualThetaRad);

            if (name === 'Earth') {
                earthPX = pX;
                earthPY = pY;
                earthThetaRad = visualThetaRad;
            }

            const orb = orbitElements[name];
            if (orb) {
                orb.style.width = `${radius * 2}px`;
                orb.style.height = `${radius * 2}px`;
                orb.style.left = `${sunScreenX - radius}px`;
                orb.style.top = `${sunScreenY - radius}px`;
            }
        }

        const el = planetElements[name];
        if (el) {
            el.style.left = `${pX}px`;
            el.style.top = `${pY}px`;
        }
    });
}

window.initSolarSystem = initSolarSystem;
window.updateSolarSystem = updateSolarSystem;
