// Glass Effects & 3D Tilt

export function initGlassEffects() {
    // Read capability classes stamped on <html> before first paint
    // by the inline detection script in head.html.
    const caps = document.documentElement.classList;
    const hasHover = !caps.contains('cap-no-hover');
    const lowCPU = caps.contains('cap-low-cpu');
    const lowMemory = caps.contains('cap-low-memory');
    const reduced = caps.contains('cap-reduced-motion');
    const slowConn = caps.contains('cap-slow-connection');
    const lowBattery = caps.contains('cap-low-battery');

    // Spotlight: only meaningful with hover; skip on touch devices
    if (hasHover) initSpotlight();

    // 3D tilt: only meaningful with a real pointer; skip on reduced-motion
    if (hasHover && !reduced) initTilt();

    // Mobile scroll tilt: only for touch devices (initTilt is skipped there)
    if (!hasHover) initMobileScrollEffects();

    // Scroll reveal: IntersectionObserver is cheap — always run
    initScrollReveal();

    // Reading progress: cheap scroll handler
    initReadingProgress();

    // Hero parallax: skip if no hover, reduced motion, low-CPU, or low-battery
    if (hasHover && !reduced && !lowCPU && !lowBattery) initHeroParallax();

    // Blob parallax: skip on touch, reduced-motion, low-CPU, slow connection, low-memory
    if (hasHover && !reduced && !lowCPU && !slowConn && !lowMemory) initBlobParallax();
}


function initSpotlight() {
    const spotlights = document.querySelectorAll('.glass-spotlight');
    if (!spotlights.length) return;

    let ticking = false;
    let lastX = 0;
    let lastY = 0;

    document.addEventListener('mousemove', (e) => {
        lastX = e.clientX;
        lastY = e.clientY;
        if (ticking) return;
        ticking = true;

        requestAnimationFrame(() => {
            spotlights.forEach(el => {
                const rect = el.getBoundingClientRect();
                el.style.setProperty('--mouse-x', `${lastX - rect.left}px`);
                el.style.setProperty('--mouse-y', `${lastY - rect.top}px`);
            });
            ticking = false;
        });
    }, { passive: true });
}

function initTilt() {
    const MAX_ROTATE = 18; // ±18° — dramatic, iOS-springboard feel
    const ENTRY_MS = 220; // duration of the smooth pop-in transition
    const cards = document.querySelectorAll('.tilt-card');

    cards.forEach(card => {
        let entryTimer = null;
        let tracking = false; // true once entry animation has settled

        card.addEventListener('mouseenter', (e) => {
            // Stop idle CSS animation
            card.style.animation = 'none';

            // ── Phase 1: smooth entry pop ───────────────────────────────────
            // Apply an eased transition so the scale-up feels satisfying
            card.style.transition =
                `transform ${ENTRY_MS}ms cubic-bezier(0.34, 1.56, 0.64, 1), ` +
                `box-shadow ${ENTRY_MS}ms ease`;

            // Seed the initial tilt from cursor position immediately
            const rect = card.getBoundingClientRect();
            const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
            const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
            const rotateX = ny * -MAX_ROTATE;
            const rotateY = nx * MAX_ROTATE;

            card.style.setProperty('--tilt-x', rotateX.toFixed(2));
            card.style.setProperty('--tilt-y', rotateY.toFixed(2));
            card.style.transform =
                `perspective(1200px) translateY(-8px) scale3d(1.04, 1.04, 1.04) ` +
                `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;

            // ── Phase 2: switch to lag-free tracking after entry settles ───
            tracking = false;
            clearTimeout(entryTimer);
            entryTimer = setTimeout(() => {
                card.style.transition = 'none';
                tracking = true;
            }, ENTRY_MS);
        });

        card.addEventListener('mousemove', (e) => {
            if (!tracking) return; // still in entry animation — don't fight it

            const rect = card.getBoundingClientRect();
            const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
            const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
            const rotateX = ny * -MAX_ROTATE;
            const rotateY = nx * MAX_ROTATE;

            card.style.setProperty('--tilt-x', rotateX.toFixed(2));
            card.style.setProperty('--tilt-y', rotateY.toFixed(2));
            card.style.transform =
                `perspective(1200px) translateY(-8px) scale3d(1.04, 1.04, 1.04) ` +
                `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });

        card.addEventListener('mouseleave', () => {
            clearTimeout(entryTimer);
            tracking = false;

            // Smooth exit back to neutral
            card.style.transition =
                'transform 0.55s cubic-bezier(0.25, 0.8, 0.25, 1), box-shadow 0.55s ease';
            card.style.transform =
                'perspective(1200px) translateY(0px) scale3d(1, 1, 1) rotateX(0deg) rotateY(0deg)';
            card.style.setProperty('--tilt-x', '0');
            card.style.setProperty('--tilt-y', '0');

            // Hand CSS animation back after exit settles
            setTimeout(() => {
                if (!card.matches(':hover')) {
                    card.style.transform = '';
                    card.style.transition = '';
                    card.style.animation = '';
                }
            }, 600);
        });
    });
}

function initMobileScrollEffects() {
    if (!window.matchMedia('(hover: none)').matches) return;

    const cards = document.querySelectorAll('.tilt-card');
    const viewportHeight = window.innerHeight;

    const onScroll = () => {
        cards.forEach(card => {
            const rect = card.getBoundingClientRect();
            if (rect.top <= viewportHeight && rect.bottom >= 0) {
                const cardCenterY = rect.top + (rect.height / 2);
                const viewportCenterY = viewportHeight / 2;
                const distanceRatio = (cardCenterY - viewportCenterY) / viewportCenterY;

                if (Math.abs(distanceRatio) < 0.6) {
                    const rotateX = distanceRatio * -18;
                    const rotateY = distanceRatio * 6;

                    card.style.setProperty('--mouse-x', `${rect.width / 2}px`);
                    card.style.setProperty('--mouse-y', `${rect.height / 2}px`);
                    card.classList.add('mobile-active-tilt');

                    card.style.transform = `perspective(1200px) translateY(-8px) scale3d(1.04, 1.04, 1.04) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
                    card.style.transition = 'transform 0.1s ease-out';
                    card.style.boxShadow = '0 20px 40px rgba(0,0,0,0.35), 0 10px 20px rgba(0,0,0,0.25)';
                    card.style.zIndex = '10';
                } else {
                    card.classList.remove('mobile-active-tilt');
                    card.style.transform = `perspective(1200px) translateY(0px) scale3d(1, 1, 1) rotateX(0deg) rotateY(0deg)`;
                    card.style.transition = 'transform 0.5s cubic-bezier(0.25, 0.8, 0.25, 1)';
                    card.style.boxShadow = '';
                    card.style.zIndex = '';
                }
            }
        });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
}

function initScrollReveal() {
    const revealElements = document.querySelectorAll('.reveal-on-scroll');
    if (!('IntersectionObserver' in window)) {
        revealElements.forEach(el => el.classList.add('reveal-visible'));
        return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('reveal-visible');
                obs.unobserve(entry.target);
            }
        });
    }, { root: null, rootMargin: '0px', threshold: 0.15 });

    revealElements.forEach(el => observer.observe(el));
}

function initReadingProgress() {
    const progressBar = document.getElementById('reading-progress');
    if (!progressBar) return;

    window.addEventListener('scroll', () => {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        if (height > 0) {
            progressBar.style.width = ((winScroll / height) * 100) + '%';
        }
    }, { passive: true });
}

// ── Hero scroll parallax ──────────────────────────────────────────────────────
function initHeroParallax() {
    const hero = document.getElementById('hero-section');
    if (!hero) return;

    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        const maxScroll = 300; // px of scroll that maps to full tilt range
        const maxTilt = 6;   // degrees
        const tilt = Math.min(scrollY / maxScroll * maxTilt, maxTilt);
        hero.style.setProperty('--hero-rx', `${tilt}deg`);
    }, { passive: true });
}

// ── Blob mouse parallax ───────────────────────────────────────────────────────
function initBlobParallax() {
    const blobs = document.querySelectorAll('.ambient-blob');
    if (!blobs.length) return;

    // Different depth multipliers per blob (fraction of viewport offset)
    const depths = [0.025, -0.018, 0.012];

    let ticking = false;
    document.addEventListener('mousemove', (e) => {
        if (ticking) return;
        ticking = true;

        requestAnimationFrame(() => {
            const cx = window.innerWidth / 2;
            const cy = window.innerHeight / 2;
            const dx = e.clientX - cx;
            const dy = e.clientY - cy;

            blobs.forEach((blob, i) => {
                const d = depths[i] ?? 0.01;
                const tx = (dx * d).toFixed(1);
                const ty = (dy * d).toFixed(1);
                blob.style.setProperty('--blob-tx', `${tx}px`);
                blob.style.setProperty('--blob-ty', `${ty}px`);
            });

            ticking = false;
        });
    }, { passive: true });
}
