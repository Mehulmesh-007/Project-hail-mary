// --- Space Exploration Website Logic ---

// Image Asset References (mapping to generated image assets)
const ASSET_PATHS = {
    hero: "../../.gemini/antigravity-ide/brain/02269c5c-59e0-4689-8119-f9b9f3571bf8/hero_space_nebula_1783787964073.png",
    nebula: "../../.gemini/antigravity-ide/brain/02269c5c-59e0-4689-8119-f9b9f3571bf8/mystical_nebula_1783787988684.png",
    blackhole: "../../.gemini/antigravity-ide/brain/02269c5c-59e0-4689-8119-f9b9f3571bf8/glowing_blackhole_1783788014660.png"
};

// Global App Initialization
document.addEventListener("DOMContentLoaded", () => {
    initStarfield();
    initCustomCursor();
    initNavigation();
    initCelestialCatalog();
    initOrbitSimulator();
    initScaleComparer();
    initTriviaQuiz();
    initAmbientAudio();
});


// ==========================================
// 1. STARFIELD PARTICLES BACKGROUND
// ==========================================
function initStarfield() {
    const canvas = document.getElementById("starfield");
    const ctx = canvas.getContext("2d");
    
    let stars = [];
    let shootingStars = [];
    let mouse = { x: null, y: null, radius: 150 };
    
    // Resize canvas
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        initStars();
    }
    
    // Initialize stars
    function initStars() {
        stars = [];
        const numStars = Math.floor((canvas.width * canvas.height) / 6000);
        for (let i = 0; i < numStars; i++) {
            stars.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: Math.random() * 1.8 + 0.2,
                baseAlpha: Math.random() * 0.7 + 0.3,
                alpha: 0,
                twinkleSpeed: Math.random() * 0.02 + 0.005,
                twinkleDir: 1,
                color: getRandomStarColor(),
                speedX: (Math.random() - 0.5) * 0.08,
                speedY: (Math.random() - 0.5) * 0.08
            });
        }
    }
    
    function getRandomStarColor() {
        const colors = [
            "#ffffff", "#ffffff", "#ffffff", // Standard white
            "#b3e5fc", "#81d4fa",             // Light blue
            "#e1bee7",                         // Light purple
            "#ffecb3"                          // Light yellow tint
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }
    
    // Track mouse
    window.addEventListener("mousemove", (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });
    
    window.addEventListener("mouseleave", () => {
        mouse.x = null;
        mouse.y = null;
    });
    
    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();
    
    // Launch a shooting star occasionally
    setInterval(() => {
        if (Math.random() < 0.4 && shootingStars.length < 2) {
            shootingStars.push({
                x: Math.random() * canvas.width * 0.8,
                y: 0,
                length: Math.random() * 80 + 40,
                speedX: Math.random() * 8 + 4,
                speedY: Math.random() * 6 + 3,
                alpha: 1,
                decay: Math.random() * 0.02 + 0.01
            });
        }
    }, 2000);
    
    // Starfield loop
    function animateStarfield() {
        ctx.fillStyle = "rgba(4, 4, 12, 0.2)"; // Soft trails
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Render regular stars
        stars.forEach(star => {
            // Drifting motion
            star.x += star.speedX;
            star.y += star.speedY;
            
            // Loop around borders
            if (star.x < 0) star.x = canvas.width;
            if (star.x > canvas.width) star.x = 0;
            if (star.y < 0) star.y = canvas.height;
            if (star.y > canvas.height) star.y = 0;
            
            // Twinkle effect
            star.alpha += star.twinkleSpeed * star.twinkleDir;
            if (star.alpha >= star.baseAlpha) {
                star.alpha = star.baseAlpha;
                star.twinkleDir = -1;
            } else if (star.alpha <= 0.1) {
                star.alpha = 0.1;
                star.twinkleDir = 1;
            }
            
            // Mouse gravity attraction (subtle push/pull)
            let dx = star.x - mouse.x;
            let dy = star.y - mouse.y;
            let dist = Math.sqrt(dx*dx + dy*dy);
            let forceX = 0;
            let forceY = 0;
            
            if (mouse.x !== null && dist < mouse.radius) {
                let force = (mouse.radius - dist) / mouse.radius;
                forceX = (dx / dist) * force * 0.4;
                forceY = (dy / dist) * force * 0.4;
            }
            
            ctx.beginPath();
            ctx.arc(star.x + forceX, star.y + forceY, star.size, 0, Math.PI * 2);
            ctx.fillStyle = star.color;
            ctx.globalAlpha = star.alpha;
            ctx.fill();
        });
        
        // Render shooting stars
        for (let i = shootingStars.length - 1; i >= 0; i--) {
            let s = shootingStars[i];
            s.x += s.speedX;
            s.y += s.speedY;
            s.alpha -= s.decay;
            
            if (s.alpha <= 0) {
                shootingStars.splice(i, 1);
                continue;
            }
            
            ctx.beginPath();
            let gradient = ctx.createLinearGradient(s.x, s.y, s.x - s.length, s.y - s.length * (s.speedY/s.speedX));
            gradient.addColorStop(0, `rgba(0, 229, 255, ${s.alpha})`);
            gradient.addColorStop(0.3, `rgba(138, 43, 226, ${s.alpha * 0.5})`);
            gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
            
            ctx.strokeStyle = gradient;
            ctx.lineWidth = 2;
            ctx.moveTo(s.x, s.y);
            ctx.lineTo(s.x - s.length, s.y - s.length * (s.speedY/s.speedX));
            ctx.stroke();
        }
        
        ctx.globalAlpha = 1.0;
        requestAnimationFrame(animateStarfield);
    }
    
    animateStarfield();
}


// ==========================================
// 2. CUSTOM CURSOR
// ==========================================
function initCustomCursor() {
    const cursor = document.getElementById("custom-cursor");
    const cursorGlow = document.getElementById("custom-cursor-glow");
    
    let posX = 0, posY = 0;
    let targetX = 0, targetY = 0;
    
    window.addEventListener("mousemove", (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        
        // Immediate spot follow
        cursor.style.left = targetX + "px";
        cursor.style.top = targetY + "px";
    });
    
    // Smooth glow follow
    function updateGlowPosition() {
        posX += (targetX - posX) * 0.15;
        posY += (targetY - posY) * 0.15;
        
        cursorGlow.style.left = posX + "px";
        cursorGlow.style.top = posY + "px";
        
        requestAnimationFrame(updateGlowPosition);
    }
    updateGlowPosition();
    
    // Add hover listeners to expand cursor
    function addHoverEffects() {
        const hoverElements = document.querySelectorAll("a, button, select, input, .catalog-card, .tick");
        hoverElements.forEach(el => {
            el.addEventListener("mouseenter", () => {
                document.body.classList.add("hovering");
            });
            el.addEventListener("mouseleave", () => {
                document.body.classList.remove("hovering");
            });
        });
    }
    
    // Run periodically to catch dynamically added items
    addHoverEffects();
    setInterval(addHoverEffects, 1000);
}


// ==========================================
// 3. NAVIGATION & SCROLL ACTIVATE
// ==========================================
function initNavigation() {
    const header = document.getElementById("site-header");
    const navLinks = document.querySelectorAll(".nav-link");
    const sections = document.querySelectorAll("section");
    
    // Header background change on scroll
    window.addEventListener("scroll", () => {
        if (window.scrollY > 50) {
            header.classList.add("scrolled");
        } else {
            header.classList.remove("scrolled");
        }
        
        // Active tab matching section on scroll
        let currentSectionId = "hero";
        sections.forEach(sec => {
            const sectionTop = sec.offsetTop;
            const sectionHeight = sec.clientHeight;
            if (window.scrollY >= sectionTop - 180) {
                currentSectionId = sec.getAttribute("id");
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove("active");
            if (link.getAttribute("href") === `#${currentSectionId}`) {
                link.classList.add("active");
            }
        });
    });
}


// ==========================================
// 4. CELESTIAL CATALOG & 3D TILT
// ==========================================
const CELESTIAL_CATALOG = {
    planets: [
        {
            id: "mars",
            name: "Mars",
            type: "Planet",
            icon: "🪐",
            image: ASSET_PATHS.hero, // Fallback to hero nebula
            tagline: "The Dusty Red Giant",
            desc: "Mars is a cold, desert world with a thin carbon dioxide atmosphere, featuring grand canyons and massive volcanoes.",
            characteristics: {
                "Diameter": "6,779 km (0.53x Earth)",
                "Mass": "6.39 × 10^23 kg (0.11x Earth)",
                "Distance from Sun": "227.9 Million km",
                "Surface Gravity": "3.721 m/s²",
                "Average Temp": "-62 °C",
                "Day Duration": "24h 37m"
            },
            funFact: "Mars hosts Olympus Mons, the largest volcano in the Solar System, standing nearly three times the height of Mount Everest."
        },
        {
            id: "jupiter",
            name: "Jupiter",
            type: "Planet",
            icon: "🟠",
            image: ASSET_PATHS.hero,
            tagline: "King of the Gas Giants",
            desc: "Jupiter is the largest planet in our solar system. A gas giant swirling in stormy bands of hydrogen and helium.",
            characteristics: {
                "Diameter": "139,820 km (11x Earth)",
                "Mass": "1.898 × 10^27 kg (318x Earth)",
                "Distance from Sun": "778.5 Million km",
                "Surface Gravity": "24.79 m/s²",
                "Average Temp": "-108 °C",
                "Moons Count": "95 Confirmed"
            },
            funFact: "Jupiter's Great Red Spot is a persistent high-pressure storm wider than Earth that has raged for at least 300 years."
        }
    ],
    stars: [
        {
            id: "sirius",
            name: "Sirius A",
            type: "Star",
            icon: "✦",
            image: ASSET_PATHS.hero,
            tagline: "The Blazing Dog Star",
            desc: "Sirius is the brightest star in the night sky. It is a binary star system located in the Canis Major constellation.",
            characteristics: {
                "Diameter": "2.38 Million km (1.7x Sun)",
                "Mass": "2.06 Solar Masses",
                "Distance from Earth": "8.6 Light Years",
                "Surface Temp": "9,660 °C",
                "Luminosity": "25.4x Sun",
                "Spectral Class": "A1V (White Main Sequence)"
            },
            funFact: "Sirius is gradually moving closer to our Solar System, meaning its apparent brightness will continue to increase over the next 60,000 years."
        },
        {
            id: "betelgeuse",
            name: "Betelgeuse",
            type: "Star",
            icon: "🔴",
            image: ASSET_PATHS.hero,
            tagline: "The Titan on the Edge",
            desc: "Betelgeuse is a red supergiant in Orion. It is nearing the end of its life cycle and is expected to explode as a supernova.",
            characteristics: {
                "Diameter": "1.25 Billion km (900x Sun)",
                "Mass": "15 to 20 Solar Masses",
                "Distance from Earth": "640 Light Years",
                "Surface Temp": "3,200 °C",
                "Luminosity": "100,000x Sun",
                "Stellar Stage": "Red Supergiant"
            },
            funFact: "If Betelgeuse replaced our Sun, its outer atmosphere would extend past the orbit of Jupiter, engulfing Earth completely."
        }
    ],
    galaxies: [
        {
            id: "andromeda",
            name: "Andromeda Galaxy",
            type: "Galaxy",
            icon: "🌌",
            image: ASSET_PATHS.hero,
            tagline: "Our Spiral Neighbor",
            desc: "Andromeda (M31) is a colossal spiral galaxy and the closest major galaxy to the Milky Way, containing over a trillion stars.",
            characteristics: {
                "Diameter": "220,000 Light Years",
                "Mass": "1.5 × 10^12 Solar Masses",
                "Distance from Earth": "2.5 Million Light Years",
                "Star Count": "1 Trillion (approx)",
                "Velocity": "-110 km/s (Approaching)",
                "Type": "Barred Spiral (SA(s)b)"
            },
            funFact: "The Milky Way and Andromeda are colliding. In 4.5 billion years, they will merge to form a single giant elliptical galaxy nicknamed 'Milkdromeda'."
        }
    ],
    phenomena: [
        {
            id: "blackhole",
            name: "Sagittarius A*",
            type: "Phenomenon",
            icon: "🌀",
            image: ASSET_PATHS.blackhole, // Custom black hole image
            tagline: "The Core Singularity",
            desc: "Sagittarius A* is the supermassive black hole anchor at the very center of our Milky Way Galaxy, millions of times heavier than the Sun.",
            characteristics: {
                "Event Horizon Diam.": "44 Million km",
                "Mass": "4.15 Million Solar Masses",
                "Distance from Earth": "26,673 Light Years",
                "Gravitational Force": "Infinite at Singularity",
                "Disk Temp": "Billions of °C (Accretion)",
                "Spin Velocity": "Nearly Speed of Light"
            },
            funFact: "Due to General Relativity, time slows down to an absolute crawl near the event horizon relative to an outside observer."
        },
        {
            id: "nebula",
            name: "Pillars of Creation",
            type: "Phenomenon",
            icon: "💨",
            image: ASSET_PATHS.nebula, // Custom nebula image
            tagline: "The Nursery of Stars",
            desc: "The Pillars of Creation are giant trunks of dense interstellar gas and dust located within the Eagle Nebula, constantly forming new stars.",
            characteristics: {
                "Height": "4 to 5 Light Years",
                "Composition": "Hydrogen, Dust, Helium",
                "Distance from Earth": "6,500 Light Years",
                "Stellar Status": "Active Starburst Nursery",
                "Discovery Year": "1995 (Hubble)",
                "Local Temp": "-150 °C"
            },
            funFact: "Infrared images captured by the James Webb Space Telescope can look through the thick dust pillars to reveal red-colored embryonic stars forming inside."
        }
    ]
};

function initCelestialCatalog() {
    const grid = document.getElementById("catalog-grid-container");
    const filterBtns = document.querySelectorAll(".filter-btn");
    const modal = document.getElementById("detail-modal");
    const modalClose = document.getElementById("modal-close-btn");
    
    // Render Catalog Cards
    function renderCatalog(filterValue = "all") {
        grid.innerHTML = "";
        
        let list = [];
        if (filterValue === "all") {
            Object.keys(CELESTIAL_CATALOG).forEach(cat => {
                list = list.concat(CELESTIAL_CATALOG[cat]);
            });
        } else {
            list = CELESTIAL_CATALOG[filterValue] || [];
        }
        
        list.forEach(obj => {
            const card = document.createElement("div");
            card.className = "catalog-card glass-card";
            card.setAttribute("data-id", obj.id);
            
            // Generate some simple previews
            const keys = Object.keys(obj.characteristics);
            const preview1 = keys[0];
            const val1 = obj.characteristics[preview1];
            const preview2 = keys[4] || keys[2];
            const val2 = obj.characteristics[preview2];
            
            card.innerHTML = `
                <div class="card-icon">${obj.icon}</div>
                <span class="card-category">${obj.type}</span>
                <h3>${obj.name}</h3>
                <p class="card-tagline">"${obj.tagline}"</p>
                <p class="card-desc">${obj.desc.substring(0, 100)}...</p>
                <div class="card-stats-preview">
                    <div class="card-stat-item">
                        <span class="card-stat-label">${preview1}</span>
                        <span class="card-stat-val">${val1}</span>
                    </div>
                    <div class="card-stat-item">
                        <span class="card-stat-label">${preview2}</span>
                        <span class="card-stat-val">${val2}</span>
                    </div>
                </div>
            `;
            
            // Add click event to open details
            card.addEventListener("click", () => openModal(obj));
            
            // Setup card 3D tilt
            setup3DTilt(card);
            
            grid.appendChild(card);
        });
    }
    
    // 3D Card Tilt Math
    function setup3DTilt(card) {
        card.addEventListener("mousemove", (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left; // x position within element
            const y = e.clientY - rect.top;  // y position within element
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const deltaX = (x - centerX) / centerX; // Range: -1 to 1
            const deltaY = (y - centerY) / centerY; // Range: -1 to 1
            
            const maxTilt = 10; // Maximum tilt angle in degrees
            
            // Rotate opposite to mouse direction
            const rotateX = -deltaY * maxTilt;
            const rotateY = deltaX * maxTilt;
            
            card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
        });
        
        card.addEventListener("mouseleave", () => {
            card.style.transform = "rotateX(0deg) rotateY(0deg) scale(1)";
        });
    }
    
    // Open Modal
    function openModal(obj) {
        document.getElementById("modal-img").src = obj.image;
        document.getElementById("modal-category").innerText = obj.type;
        document.getElementById("modal-title").innerText = obj.name;
        document.getElementById("modal-tagline").innerText = `"${obj.tagline}"`;
        document.getElementById("modal-desc").innerText = obj.desc;
        document.getElementById("modal-funfact-text").innerText = obj.funFact;
        
        // Render detailed specs grid
        const statsGrid = document.getElementById("modal-stats-grid");
        statsGrid.innerHTML = "";
        
        Object.entries(obj.characteristics).forEach(([key, val]) => {
            const statBox = document.createElement("div");
            statBox.className = "stat-box";
            statBox.innerHTML = `
                <span class="stat-label">${key}</span>
                <span class="stat-value">${val}</span>
            `;
            statsGrid.appendChild(statBox);
        });
        
        modal.classList.remove("hidden");
        document.body.style.overflow = "hidden"; // Disable scroll when modal is open
    }
    
    // Close Modal
    function closeModal() {
        modal.classList.add("hidden");
        document.body.style.overflow = "auto";
    }
    
    modalClose.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
    });
    
    // Filter click events
    filterBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            filterBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            renderCatalog(btn.getAttribute("data-filter"));
        });
    });
    
    // Initial Render
    renderCatalog("all");
}


// ==========================================
// 5. ORBIT SANDBOX SIMULATOR
// ==========================================
function initOrbitSimulator() {
    const canvas = document.getElementById("orbit-canvas");
    const ctx = canvas.getContext("2d");
    
    const presetSelect = document.getElementById("simulation-preset");
    const speedSlider = document.getElementById("sim-speed");
    const gravitySlider = document.getElementById("sim-gravity");
    const zoomSlider = document.getElementById("sim-zoom");
    const valSpeed = document.getElementById("val-speed");
    const valGravity = document.getElementById("val-gravity");
    const valZoom = document.getElementById("val-zoom");
    
    const playPauseBtn = document.getElementById("sim-play-pause");
    const resetBtn = document.getElementById("sim-reset");
    
    const inspectorPanel = document.getElementById("inspector-panel");
    const inspectName = document.getElementById("inspect-name");
    const inspectRadius = document.getElementById("inspect-radius");
    const inspectSpeed = document.getElementById("inspect-speed");
    const inspectMass = document.getElementById("inspect-mass");
    
    let isPaused = false;
    let speedMult = 1.0;
    let gravityMult = 1.0;
    let zoomMult = 1.0;
    
    let centerStar = { x: 0, y: 0, r: 25, mass: 10000, name: "Stellar Core", color: "#ffd54f" };
    let secondaryStar = null; // Used in binary
    let orbitingBodies = [];
    let selectedBody = null;
    
    function resizeCanvas() {
        // Find container width/height
        const container = canvas.parentElement;
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
        centerStar.x = canvas.width / 2;
        centerStar.y = canvas.height / 2;
    }
    window.addEventListener("resize", resizeCanvas);
    
    // Simulator object presets
    function loadPreset(presetName) {
        selectedBody = null;
        inspectorPanel.classList.add("hidden");
        
        orbitingBodies = [];
        secondaryStar = null;
        centerStar.x = canvas.width / 2;
        centerStar.y = canvas.height / 2;
        
        if (presetName === "solar") {
            // Solar System Setup
            centerStar.r = 22;
            centerStar.mass = 10000;
            centerStar.name = "The Sun";
            centerStar.color = "#ffb300";
            
            orbitingBodies = [
                { name: "Mercury", r: 4, dist: 65, color: "#9e9e9e", mass: 1, angle: Math.random() * Math.PI * 2, trail: [] },
                { name: "Venus", r: 7, dist: 110, color: "#ffb74d", mass: 4, angle: Math.random() * Math.PI * 2, trail: [] },
                { name: "Earth", r: 8, dist: 170, color: "#4fc3f7", mass: 5, angle: Math.random() * Math.PI * 2, trail: [] },
                { name: "Mars", r: 6, dist: 230, color: "#e57373", mass: 2.5, angle: Math.random() * Math.PI * 2, trail: [] }
            ];
        } else if (presetName === "binary") {
            // Binary Star Setup
            centerStar.name = "Sirius A";
            centerStar.color = "#b3e5fc";
            centerStar.r = 18;
            centerStar.mass = 7000;
            centerStar.x = canvas.width / 2 - 40;
            
            secondaryStar = {
                name: "Sirius B (White Dwarf)",
                color: "#e1bee7",
                r: 10,
                mass: 4000,
                x: canvas.width / 2 + 70,
                y: canvas.height / 2,
                angle: 0,
                dist: 110
            };
            
            orbitingBodies = [
                { name: "Exoplanet Alpha", r: 5, dist: 220, color: "#81c784", mass: 2, angle: Math.random() * Math.PI * 2, trail: [] }
            ];
        } else if (presetName === "blackhole") {
            // Black Hole Setup
            centerStar.name = "Sagittarius A*";
            centerStar.color = "#000000";
            centerStar.r = 15;
            centerStar.mass = 35000;
            
            orbitingBodies = [
                { name: "Accretion Star 1", r: 3, dist: 50, color: "#ff7043", mass: 5, angle: Math.random() * Math.PI * 2, trail: [] },
                { name: "Accretion Star 2", r: 4, dist: 90, color: "#ffd54f", mass: 8, angle: Math.random() * Math.PI * 2, trail: [] },
                { name: "Inner Star S2", r: 3.5, dist: 140, color: "#ba68c8", mass: 12, angle: Math.random() * Math.PI * 2, trail: [] },
                { name: "Outskirts Star S62", r: 5, dist: 220, color: "#4db6ac", mass: 18, angle: Math.random() * Math.PI * 2, trail: [] }
            ];
        }
    }
    
    // Physics Updates
    function updatePhysics() {
        if (isPaused) return;
        
        const dt = 0.05 * speedMult;
        const G = 0.5 * gravityMult;
        
        // If binary, update star orbits first
        if (secondaryStar) {
            secondaryStar.angle += (Math.sqrt((G * (centerStar.mass + secondaryStar.mass)) / Math.pow(secondaryStar.dist, 3))) * dt;
            
            // Orbit relative to Barycenter
            const bx = canvas.width / 2;
            const by = canvas.height / 2;
            
            // Mass distribution offsets
            const distRatioCenter = secondaryStar.mass / (centerStar.mass + secondaryStar.mass);
            const distRatioSecondary = centerStar.mass / (centerStar.mass + secondaryStar.mass);
            
            centerStar.x = bx - Math.cos(secondaryStar.angle) * (secondaryStar.dist * distRatioCenter);
            centerStar.y = by - Math.sin(secondaryStar.angle) * (secondaryStar.dist * distRatioCenter);
            
            secondaryStar.x = bx + Math.cos(secondaryStar.angle) * (secondaryStar.dist * distRatioSecondary);
            secondaryStar.y = by + Math.sin(secondaryStar.angle) * (secondaryStar.dist * distRatioSecondary);
        }
        
        // Update orbiting bodies
        orbitingBodies.forEach(body => {
            // Standard orbit calculation around center star (Sun/Black hole)
            let coreX = centerStar.x;
            let coreY = centerStar.y;
            let coreM = centerStar.mass;
            
            // Combined gravitational pull in case of Binary Star
            if (secondaryStar) {
                // Approximate: Orbits barycenter primarily, perturbed by distance
                const bx = canvas.width / 2;
                const by = canvas.height / 2;
                coreX = bx;
                coreY = by;
                coreM = centerStar.mass + secondaryStar.mass;
            }
            
            // Kepler speed: v = sqrt(GM/r)
            const speed = Math.sqrt((G * coreM) / Math.pow(body.dist, 3));
            body.angle += speed * dt;
            
            // Update trail
            const targetX = coreX + Math.cos(body.angle) * body.dist;
            const targetY = coreY + Math.sin(body.angle) * body.dist;
            
            body.trail.push({ x: targetX, y: targetY });
            if (body.trail.length > 150) {
                body.trail.shift();
            }
        });
    }
    
    // Draw elements
    function drawSimulation() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Draw coordinate grid (subtle space feel)
        ctx.strokeStyle = "rgba(255, 255, 255, 0.02)";
        ctx.lineWidth = 1;
        const spacing = 40;
        for (let x = 0; x < canvas.width; x += spacing) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
        }
        for (let y = 0; y < canvas.height; y += spacing) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
        }
        
        ctx.save();
        // Zoom Matrix Translation relative to Barycenter
        const bx = canvas.width / 2;
        const by = canvas.height / 2;
        ctx.translate(bx, by);
        ctx.scale(zoomMult, zoomMult);
        ctx.translate(-bx, -by);
        
        // Draw orbital orbits tracks
        orbitingBodies.forEach(body => {
            let coreX = centerStar.x;
            let coreY = centerStar.y;
            if (secondaryStar) {
                coreX = canvas.width / 2;
                coreY = canvas.height / 2;
            }
            ctx.beginPath();
            ctx.arc(coreX, coreY, body.dist, 0, Math.PI * 2);
            ctx.strokeStyle = "rgba(255, 255, 255, 0.05)";
            ctx.stroke();
        });
        
        // Draw trails
        orbitingBodies.forEach(body => {
            if (body.trail.length < 2) return;
            ctx.beginPath();
            ctx.moveTo(body.trail[0].x, body.trail[0].y);
            for (let i = 1; i < body.trail.length; i++) {
                ctx.lineTo(body.trail[i].x, body.trail[i].y);
            }
            ctx.strokeStyle = body.color + "33"; // Semi transparent
            ctx.lineWidth = 1.5;
            ctx.stroke();
        });
        
        // Draw center star
        ctx.beginPath();
        ctx.arc(centerStar.x, centerStar.y, centerStar.r, 0, Math.PI * 2);
        
        if (centerStar.color === "#000000") {
            // Black hole singularity glow
            ctx.fillStyle = "#000000";
            ctx.fill();
            ctx.lineWidth = 4;
            ctx.strokeStyle = "rgba(255, 112, 67, 0.85)"; // Einstein ring glow
            ctx.stroke();
            
            // Accretion disk rings
            ctx.beginPath();
            ctx.ellipse(centerStar.x, centerStar.y, centerStar.r * 2.5, centerStar.r * 0.8, -0.2, 0, Math.PI * 2);
            ctx.strokeStyle = "rgba(255, 167, 38, 0.3)";
            ctx.lineWidth = 6;
            ctx.stroke();
        } else {
            ctx.fillStyle = centerStar.color;
            ctx.fill();
            
            // Halo glow
            const glowGradient = ctx.createRadialGradient(centerStar.x, centerStar.y, centerStar.r * 0.8, centerStar.x, centerStar.y, centerStar.r * 2.5);
            glowGradient.addColorStop(0, centerStar.color + "66");
            glowGradient.addColorStop(1, centerStar.color + "00");
            ctx.beginPath();
            ctx.arc(centerStar.x, centerStar.y, centerStar.r * 2.5, 0, Math.PI * 2);
            ctx.fillStyle = glowGradient;
            ctx.fill();
        }
        
        // Draw secondary star if exists
        if (secondaryStar) {
            ctx.beginPath();
            ctx.arc(secondaryStar.x, secondaryStar.y, secondaryStar.r, 0, Math.PI * 2);
            ctx.fillStyle = secondaryStar.color;
            ctx.fill();
            
            // Orbit path of stars
            ctx.beginPath();
            ctx.arc(canvas.width / 2, canvas.height / 2, secondaryStar.dist * (centerStar.mass / (centerStar.mass + secondaryStar.mass)), 0, Math.PI * 2);
            ctx.strokeStyle = "rgba(138, 43, 226, 0.15)";
            ctx.stroke();
        }
        
        // Draw orbiting bodies
        orbitingBodies.forEach(body => {
            let coreX = centerStar.x;
            let coreY = centerStar.y;
            if (secondaryStar) {
                coreX = canvas.width / 2;
                coreY = canvas.height / 2;
            }
            const currentX = coreX + Math.cos(body.angle) * body.dist;
            const currentY = coreY + Math.sin(body.angle) * body.dist;
            
            ctx.beginPath();
            ctx.arc(currentX, currentY, body.r, 0, Math.PI * 2);
            ctx.fillStyle = body.color;
            ctx.fill();
            
            // Draw a subtle orbit direction arrow or dot glow
            if (selectedBody && selectedBody.name === body.name) {
                ctx.beginPath();
                ctx.arc(currentX, currentY, body.r + 5, 0, Math.PI * 2);
                ctx.strokeStyle = varColorToHex("secondary");
                ctx.lineWidth = 1;
                ctx.stroke();
            }
        });
        
        ctx.restore();
    }
    
    function varColorToHex(varName) {
        return varName === "secondary" ? "#00e5ff" : "#8a2be2";
    }
    
    // Core Simulator Loop
    function loop() {
        updatePhysics();
        drawSimulation();
        requestAnimationFrame(loop);
    }
    
    // Click inspection
    canvas.addEventListener("click", (e) => {
        const rect = canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        // Translate click according to zoom matrix
        const bx = canvas.width / 2;
        const by = canvas.height / 2;
        
        const simX = (mouseX - bx) / zoomMult + bx;
        const simY = (mouseY - by) / zoomMult + by;
        
        let found = false;
        
        // Check orbiting bodies
        for (let body of orbitingBodies) {
            let coreX = centerStar.x;
            let coreY = centerStar.y;
            if (secondaryStar) {
                coreX = canvas.width / 2;
                coreY = canvas.height / 2;
            }
            const currentX = coreX + Math.cos(body.angle) * body.dist;
            const currentY = coreY + Math.sin(body.angle) * body.dist;
            
            let dx = simX - currentX;
            let dy = simY - currentY;
            let dist = Math.sqrt(dx*dx + dy*dy);
            
            if (dist < body.r + 15) {
                selectedBody = body;
                inspectName.innerText = body.name;
                inspectRadius.innerText = Math.round(body.dist * 1.5) + "K km";
                
                const G = 0.5 * gravityMult;
                const coreM = secondaryStar ? centerStar.mass + secondaryStar.mass : centerStar.mass;
                const speedVal = Math.sqrt((G * coreM) / Math.pow(body.dist, 3)) * 100;
                inspectSpeed.innerText = speedVal.toFixed(2) + " km/s";
                
                inspectMass.innerText = body.mass + "x Scale";
                inspectorPanel.classList.remove("hidden");
                found = true;
                break;
            }
        }
        
        if (!found) {
            // Check central body
            let dx = simX - centerStar.x;
            let dy = simY - centerStar.y;
            let dist = Math.sqrt(dx*dx + dy*dy);
            if (dist < centerStar.r + 15) {
                selectedBody = centerStar;
                inspectName.innerText = centerStar.name;
                inspectRadius.innerText = "0 (System Center)";
                inspectSpeed.innerText = "0 km/s (Core)";
                inspectMass.innerText = centerStar.mass + "x Scale";
                inspectorPanel.classList.remove("hidden");
                found = true;
            }
        }
        
        if (!found && secondaryStar) {
            // Check binary secondary star
            let dx = simX - secondaryStar.x;
            let dy = simY - secondaryStar.y;
            let dist = Math.sqrt(dx*dx + dy*dy);
            if (dist < secondaryStar.r + 15) {
                selectedBody = secondaryStar;
                inspectName.innerText = secondaryStar.name;
                inspectRadius.innerText = Math.round(secondaryStar.dist * 1.5) + "K km (bary)";
                inspectSpeed.innerText = "Variable Orbit";
                inspectMass.innerText = secondaryStar.mass + "x Scale";
                inspectorPanel.classList.remove("hidden");
                found = true;
            }
        }
    });
    
    // Sliders bind
    speedSlider.addEventListener("input", (e) => {
        speedMult = parseFloat(e.target.value);
        valSpeed.innerText = speedMult + "x";
    });
    gravitySlider.addEventListener("input", (e) => {
        gravityMult = parseFloat(e.target.value);
        valGravity.innerText = gravityMult + "x";
    });
    zoomSlider.addEventListener("input", (e) => {
        let zoomVal = parseInt(e.target.value);
        zoomMult = zoomVal / 100;
        valZoom.innerText = zoomVal + "%";
    });
    
    // Preset bind
    presetSelect.addEventListener("change", (e) => {
        loadPreset(e.target.value);
    });
    
    // Buttons bind
    playPauseBtn.addEventListener("click", () => {
        isPaused = !isPaused;
        if (isPaused) {
            playPauseBtn.innerText = "Play";
            playPauseBtn.classList.add("paused");
        } else {
            playPauseBtn.innerText = "Pause";
            playPauseBtn.classList.remove("paused");
        }
    });
    
    resetBtn.addEventListener("click", () => {
        loadPreset(presetSelect.value);
    });
    
    // Initialize
    resizeCanvas();
    loadPreset("solar");
    loop();
}


// ==========================================
// 6. SCALE COMPARER
// ==========================================
const SCALE_ITEMS = [
    {
        name: "The Moon",
        category: "Earth's Satellite",
        desc: "The Moon is Earth's only natural satellite. It is the fifth-largest satellite in the Solar System and is a rocky body that stabilizes Earth's axial wobble.",
        ratio: "0.27x Earth's Diameter",
        km: "3,474 km",
        scale: 0.27,
        glow: "rgba(255,255,255,0.1)",
        grad: "radial-gradient(circle at 30% 30%, #aaaaaa, #444444 60%, #111111)"
    },
    {
        name: "Earth",
        category: "Our Home Planet",
        desc: "Earth is the third planet from the Sun and the only astronomical object known to harbor life. Its atmosphere, rich in oxygen and liquid surface water, makes it unique.",
        ratio: "1x Reference Scale",
        km: "12,742 km",
        scale: 1.0,
        glow: "rgba(0, 229, 255, 0.4)",
        grad: "radial-gradient(circle at 30% 30%, #4fc3f7, #1565c0 60%, #031430)"
    },
    {
        name: "Jupiter",
        category: "Gas Giant Planet",
        desc: "Jupiter is the largest planet in our Solar System. It is a gas giant with a mass more than two and a half times that of all the other planets in the Solar System combined.",
        ratio: "11.2x Earth's Diameter",
        km: "139,820 km",
        scale: 2.2, // Visual scaled down for comparison bounds
        glow: "rgba(255, 167, 38, 0.35)",
        grad: "radial-gradient(circle at 30% 30%, #ffcc80, #e65100 65%, #270d00)"
    },
    {
        name: "The Sun",
        category: "G-Type Main Sequence Star",
        desc: "The Sun is the star at the center of the Solar System. It is a nearly perfect sphere of hot plasma, containing 99.86% of the system's total mass.",
        ratio: "109x Earth's Diameter",
        km: "1.39 Million km",
        scale: 3.5,
        glow: "rgba(255, 235, 59, 0.5)",
        grad: "radial-gradient(circle at 30% 30%, #fff59d, #f57f17 50%, #d84315)"
    },
    {
        name: "Betelgeuse",
        category: "Red Supergiant Star",
        desc: "Betelgeuse is a massive red supergiant located in the constellation of Orion. If placed at the center of our solar system, its surface would engulf Jupiter.",
        ratio: "900x Earth's (8x Sun's) Diameter",
        km: "1.25 Billion km",
        scale: 5.5,
        glow: "rgba(244, 67, 54, 0.5)",
        grad: "radial-gradient(circle at 30% 30%, #ff8a80, #c62828 50%, #3e0c0c)"
    },
    {
        name: "Sagittarius A*",
        category: "Supermassive Black Hole Horizon",
        desc: "The Event Horizon boundary of the supermassive black hole at the center of the Milky Way. Its gravity is so intense that not even light can escape.",
        ratio: "3,400x Earth's (31x Sun's) Diameter",
        km: "44 Million km",
        scale: 7.0,
        glow: "rgba(138, 43, 226, 0.6)",
        grad: "radial-gradient(circle, #000 30%, #1a0033 50%, #4a0080 80%, #00e5ff 95%)"
    },
    {
        name: "Andromeda Galaxy",
        category: "Spiral Galaxy",
        desc: "Andromeda is a barred spiral galaxy and the largest galaxy of the Local Group. It contains approximately one trillion stars, dwarf satellite galaxies, and massive stellar nurseries.",
        ratio: "1.5 Billion x Earth's scale",
        km: "220,000 Light Years (2.1x 10^18 km)",
        scale: 8.5,
        glow: "rgba(0, 229, 255, 0.4)",
        grad: "radial-gradient(circle at center, #fff, #80deea 30%, #311b92 70%, #04040c)"
    }
];

function initScaleComparer() {
    const range = document.getElementById("scale-range");
    const ticks = document.querySelectorAll(".tick");
    
    const compCircle = document.getElementById("comp-circle");
    const compLabel = document.getElementById("comp-label");
    
    const refCircle = document.getElementById("ref-circle");
    const refLabel = document.getElementById("ref-label");
    
    const nameTxt = document.getElementById("scale-object-name");
    const categoryTxt = document.getElementById("scale-object-category");
    const descTxt = document.getElementById("scale-object-desc");
    const ratioTxt = document.getElementById("scale-metric-ratio");
    const kmTxt = document.getElementById("scale-metric-km");
    
    function updateCompareScale(index) {
        const item = SCALE_ITEMS[index];
        if (!item) return;
        
        // Set info panel
        nameTxt.innerText = item.name;
        categoryTxt.innerText = item.category;
        descTxt.innerText = item.desc;
        ratioTxt.innerText = item.ratio;
        kmTxt.innerText = item.km;
        
        // Base width of reference Earth circle in CSS is 120px.
        // We adjust comp circle visually. Since differences are too vast,
        // we use a graphical scaling factor (scale * 20) with minimum size limits
        const targetSize = Math.max(10, item.scale * 24);
        
        compCircle.style.width = targetSize + "px";
        compCircle.style.height = targetSize + "px";
        compCircle.style.background = item.grad;
        compCircle.style.boxShadow = `0 0 25px ${item.glow}`;
        compLabel.innerText = `${item.name} (${item.scale === 1.0 ? "Reference" : item.ratio.split(" ")[0]})`;
        
        // Update ticks highlight
        ticks.forEach(t => t.classList.remove("active"));
        ticks[index].classList.add("active");
        
        // Special references adjustment to keep visuals clean
        if (index === 0) {
            // Earth is the reference (120px), Moon is compared (32.4px)
            refCircle.style.display = "block";
            refLabel.innerText = "Earth (1x Scale)";
            refCircle.style.background = SCALE_ITEMS[1].grad;
            refCircle.style.boxShadow = `0 0 30px ${SCALE_ITEMS[1].glow}`;
        } else if (index === 1) {
            // Earth compared with Moon (reference becomes Moon)
            refLabel.innerText = "Moon (0.27x Scale)";
            refCircle.style.background = SCALE_ITEMS[0].grad;
            refCircle.style.boxShadow = `0 0 15px ${SCALE_ITEMS[0].glow}`;
            
            // Adjust ref circle size dynamically
            refCircle.style.width = "32.4px";
            refCircle.style.height = "32.4px";
        } else {
            // Reference becomes Earth (120px)
            refCircle.style.display = "block";
            refCircle.style.width = "120px";
            refCircle.style.height = "120px";
            refCircle.style.background = SCALE_ITEMS[1].grad;
            refCircle.style.boxShadow = `0 0 30px ${SCALE_ITEMS[1].glow}`;
            refLabel.innerText = "Earth (1x Scale)";
        }
    }
    
    range.addEventListener("input", (e) => {
        updateCompareScale(parseInt(e.target.value));
    });
    
    ticks.forEach(tick => {
        tick.addEventListener("click", () => {
            const idx = parseInt(tick.getAttribute("data-index"));
            range.value = idx;
            updateCompareScale(idx);
        });
    });
    
    // Init
    updateCompareScale(0);
}


// ==========================================
// 7. TRIVIA QUIZ
// ==========================================
const QUIZ_QUESTIONS = [
    {
        q: "Which cosmic body contains the highest mass relative to the total mass of our entire Solar System?",
        options: [
            "Jupiter, the Gas Giant",
            "The Sun, our Central Star",
            "Sagittarius A*, the Black Hole",
            "Betelgeuse, the Orion Giant"
        ],
        answer: 1,
        exp: "The Sun is incredibly massive, accounting for approximately 99.86% of the total mass of the entire Solar System."
    },
    {
        q: "What astronomical telescope captured the infrared light showing stars forming inside the Pillars of Creation?",
        options: [
            "Hubble Space Telescope",
            "Chandra X-Ray Observatory",
            "James Webb Space Telescope",
            "Kepler Exoplanet Tracker"
        ],
        answer: 2,
        exp: "The James Webb Space Telescope (JWST), launched in 2021, uses advanced near-infrared and mid-infrared detectors to pierce through thick dust clouds like the Pillars of Creation."
    },
    {
        q: "If Betelgeuse replaced our Sun, its outer atmosphere would extend past which planetary orbit?",
        options: [
            "Mars",
            "Jupiter",
            "Earth",
            "Saturn"
        ],
        answer: 1,
        exp: "Betelgeuse is a red supergiant. Its diameter is so large (approx. 900x Sun) that it would engulf all inner planets, extending past the orbit of Jupiter."
    },
    {
        q: "What happens to time as you approach the Event Horizon of a supermassive black hole?",
        options: [
            "Time accelerates significantly",
            "Time stops completely everywhere",
            "Time flows backwards",
            "Time slows down relative to an outside observer"
        ],
        answer: 3,
        exp: "According to Einstein's Theory of General Relativity, gravitational time dilation dictates that the stronger the gravity, the slower time flows relative to an observer in a weaker field."
    },
    {
        q: "What is the expected fate of the Andromeda Galaxy and our Milky Way Galaxy?",
        options: [
            "They will collide and merge in 4.5 Billion years",
            "They are drifting apart at near light-speed",
            "Andromeda will orbit the Milky Way as a satellite",
            "One will absorb the other leaving a massive black hole"
        ],
        answer: 0,
        exp: "Andromeda and the Milky Way are bound by gravity and rushing toward each other. In about 4.5 billion years, they will merge to form a massive elliptical galaxy."
    }
];

function initTriviaQuiz() {
    const startView = document.getElementById("quiz-start-view");
    const activeView = document.getElementById("quiz-active-view");
    const completeView = document.getElementById("quiz-complete-view");
    
    const startBtn = document.getElementById("start-quiz-btn");
    const restartBtn = document.getElementById("restart-quiz-btn");
    const nextBtn = document.getElementById("next-question-btn");
    
    const questionText = document.getElementById("quiz-question-text");
    const optionsContainer = document.getElementById("quiz-options-container");
    const explanationBox = document.getElementById("quiz-explanation");
    const explanationText = document.getElementById("quiz-explanation-text");
    
    const qNumText = document.getElementById("quiz-q-num");
    const scoreText = document.getElementById("quiz-score-num");
    const progressFill = document.getElementById("quiz-progress-fill");
    
    const resultSummary = document.getElementById("quiz-result-summary");
    const resultFill = document.getElementById("quiz-result-fill");
    
    let currentQ = 0;
    let score = 0;
    let answered = false;
    
    function startQuiz() {
        currentQ = 0;
        score = 0;
        startView.classList.add("hidden");
        completeView.classList.add("hidden");
        activeView.classList.remove("hidden");
        loadQuestion();
    }
    
    function loadQuestion() {
        answered = false;
        explanationBox.classList.add("hidden");
        nextBtn.classList.add("hidden");
        
        const qData = QUIZ_QUESTIONS[currentQ];
        questionText.innerText = qData.q;
        
        qNumText.innerText = `Question ${currentQ + 1} of ${QUIZ_QUESTIONS.length}`;
        scoreText.innerText = `Score: ${score * 20}`;
        progressFill.style.width = ((currentQ + 1) / QUIZ_QUESTIONS.length) * 100 + "%";
        
        optionsContainer.innerHTML = "";
        qData.options.forEach((opt, idx) => {
            const btn = document.createElement("button");
            btn.className = "option-btn";
            btn.innerText = opt;
            btn.addEventListener("click", () => handleAnswer(idx, btn));
            optionsContainer.appendChild(btn);
        });
    }
    
    function handleAnswer(selectedIdx, clickedBtn) {
        if (answered) return;
        answered = true;
        
        const qData = QUIZ_QUESTIONS[currentQ];
        const buttons = optionsContainer.querySelectorAll(".option-btn");
        
        // Disable all buttons
        buttons.forEach(btn => btn.disabled = true);
        
        if (selectedIdx === qData.answer) {
            score++;
            clickedBtn.classList.add("correct");
            scoreText.innerText = `Score: ${score * 20}`;
            triggerHapticFeedback("success");
        } else {
            clickedBtn.classList.add("incorrect");
            buttons[qData.answer].classList.add("correct");
            triggerHapticFeedback("error");
        }
        
        explanationText.innerText = qData.exp;
        explanationBox.classList.remove("hidden");
        nextBtn.classList.remove("hidden");
    }
    
    function triggerHapticFeedback(status) {
        // Visual vibration of the quiz box on error
        const box = document.getElementById("quiz-box");
        if (status === "error") {
            box.style.animation = "none";
            setTimeout(() => {
                box.style.animation = "shake 0.4s ease-in-out";
            }, 10);
        } else {
            box.style.animation = "none";
            setTimeout(() => {
                box.style.animation = "successGlow 0.4s ease-in-out";
            }, 10);
        }
    }
    
    function handleNext() {
        currentQ++;
        if (currentQ < QUIZ_QUESTIONS.length) {
            loadQuestion();
        } else {
            showResults();
        }
    }
    
    function showResults() {
        activeView.classList.add("hidden");
        completeView.classList.remove("hidden");
        
        const percentage = (score / QUIZ_QUESTIONS.length) * 100;
        
        let msg = "";
        if (score === QUIZ_QUESTIONS.length) msg = `Flawless Victory! Score: ${percentage}%. You are a Cosmic Archmage!`;
        else if (score >= 3) msg = `Congratulations! Score: ${percentage}%. You are an Astro Explorer!`;
        else msg = `Mission compromised. Score: ${percentage}%. Review the Catalog and try again!`;
        
        resultSummary.innerText = msg;
        
        setTimeout(() => {
            resultFill.style.width = percentage + "%";
        }, 150);
    }
    
    // Bind buttons
    startBtn.addEventListener("click", startQuiz);
    restartBtn.addEventListener("click", startQuiz);
    nextBtn.addEventListener("click", handleNext);
}


// ==========================================
// 8. AMBIENT AUDIO SYNTHESIZER
// ==========================================
function initAmbientAudio() {
    const toggle = document.getElementById("audio-toggle");
    const iconsOn = toggle.querySelectorAll(".audio-icon.on");
    const iconsOff = toggle.querySelectorAll(".audio-icon.off");
    
    let audioCtx = null;
    let oscillator1 = null;
    let oscillator2 = null;
    let lowpassFilter = null;
    let gainNode = null;
    let isPlaying = false;
    
    function startSynthesis() {
        // Create browser audio context
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        
        // Deep LFO/Sub-bass drone
        oscillator1 = audioCtx.createOscillator();
        oscillator2 = audioCtx.createOscillator();
        
        lowpassFilter = audioCtx.createBiquadFilter();
        gainNode = audioCtx.createGain();
        
        // Oscillators settings (very low frequencies for space drone)
        oscillator1.type = "sine";
        oscillator1.frequency.setValueAtTime(65.41, audioCtx.currentTime); // C2 Note
        
        oscillator2.type = "sawtooth";
        oscillator2.frequency.setValueAtTime(65.75, audioCtx.currentTime); // Subtle detune
        
        // Lowpass filter settings to make it smooth and warm
        lowpassFilter.type = "lowpass";
        lowpassFilter.frequency.setValueAtTime(150, audioCtx.currentTime);
        lowpassFilter.Q.setValueAtTime(2.0, audioCtx.currentTime);
        
        // Low gain to keep it gentle
        gainNode.gain.setValueAtTime(0.0, audioCtx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.06, audioCtx.currentTime + 3); // Slow fade-in
        
        // Connections
        oscillator1.connect(lowpassFilter);
        oscillator2.connect(lowpassFilter);
        lowpassFilter.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        // Start playing
        oscillator1.start();
        oscillator2.start();
        isPlaying = true;
    }
    
    function stopSynthesis() {
        if (gainNode) {
            gainNode.gain.setValueAtTime(gainNode.gain.value, audioCtx.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.0, audioCtx.currentTime + 1.0); // Slow fade-out
            
            setTimeout(() => {
                if (oscillator1) oscillator1.stop();
                if (oscillator2) oscillator2.stop();
                if (audioCtx) audioCtx.close();
                isPlaying = false;
            }, 1100);
        }
    }
    
    toggle.addEventListener("click", () => {
        if (!isPlaying) {
            startSynthesis();
            iconsOn.forEach(i => i.classList.remove("hidden"));
            iconsOff.forEach(i => i.classList.add("hidden"));
            toggle.style.borderColor = "var(--color-success)";
        } else {
            stopSynthesis();
            iconsOn.forEach(i => i.classList.add("hidden"));
            iconsOff.forEach(i => i.classList.remove("hidden"));
            toggle.style.borderColor = "";
        }
    });
}

// Add supplementary animation styles for quiz feedback shaking and glow
const stylesNode = document.createElement("style");
stylesNode.innerHTML = `
@keyframes shake {
    0%, 100% { transform: translateX(0); }
    20%, 60% { transform: translateX(-8px); }
    40%, 80% { transform: translateX(8px); }
}
@keyframes successGlow {
    0%, 100% { box-shadow: var(--shadow-card); }
    50% { box-shadow: 0 0 25px rgba(0, 255, 135, 0.4), inset 0 0 10px rgba(0, 255, 135, 0.2); }
}
`;
document.head.appendChild(stylesNode);
