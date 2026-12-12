/**
 * Full-Screen Dreamy Pastel Springtime Meadow 3D Environment — Loads 'Asset/Deskv2.glb'
 * Farrel Dio Imansyah — Creative Technologist Portfolio
 *
 * Features:
 * - Dreamy springtime flower-meadow fantasy with nostalgic 90s pastel aesthetic
 * - Pastel turquoise-to-baby-blue sky dome, drifting cumulus clouds & soft afternoon sunlight
 * - Procedural pastel daytime PMREM environment map for warm PBR reflections
 * - 16,000 wind-swaying sunlit sage grass blades + 2,600 multi-petal 3D wildflowers + floating petals
 * - Loads custom Blender asset 'Asset/Deskv2.glb' via GLTFLoader:
 *   • Fixes Blender UV2 ('texCoord: 1') mapping on Wood Natural, Black metal, bolts & latte art
 *   • Fixes detached keyframed chair parts & removes stray origin cube from Blender export
 *   • Fixes Shade Smooth diagonal shading on Laptop chassis via Auto Smooth 35° normals
 *   • Auto-detects 'LayarLaptop' ("Layar_laptop" / "Layar laptop") & 'LayarMonitor'
 *   • Computes clean upright world-space planar UVs on both screens
 *   • Daylight-calibrated interactive Home & Projects displays on Monitor and Laptop
 * - Hover highlight & tooltip per screen; click zooms straight into screen & opens portfolio
 * - Floating "3D Space" button to return anytime
 */

(function () {
    const canvasContainer = document.getElementById('env3d-canvas');
    const overlay = document.getElementById('env3d-overlay');
    const portalTransition = document.getElementById('portalTransition');
    const portalBloom = document.getElementById('portalBloom');
    const portalWash = document.getElementById('portalWash');
    const portalMessage = document.getElementById('portalMessage');
    const appContainer = document.querySelector('.app-container');
    const btnReturn3D = document.getElementById('btnReturn3D');
    const btnSkip3D = document.getElementById('btnSkip3D');
    const musicPill = document.getElementById('musicPill');
    const musicToggleBtn = document.getElementById('musicToggleBtn');
    const musicPillLabel = document.getElementById('musicPillLabel');
    const musicNextBtn = document.getElementById('musicNextBtn');
    const tooltip = document.getElementById('env3dTooltip');
    const tooltipText = tooltip ? tooltip.querySelector('.tooltip-text') : null;
    const env3dLoader = document.getElementById('env3dLoader');
    const env3dLoaderBar = document.getElementById('env3dLoaderBar');
    const env3dLoaderStatus = document.getElementById('env3dLoaderStatus');
    const env3dLoaderPercent = document.getElementById('env3dLoaderPercent');
    const env3dBrand = document.querySelector('.env3d-brand');

    // Lagu lokal saat headset 3D diklik (taruh file .mp3/.ogg/.wav di folder Asset/music/)
    const LOCAL_PLAYLIST = [
        'Asset/music/1.mp3',
        'Asset/music/2.mp3',
        'Asset/music/3.mp3',
        'Asset/music/4.mp3',
        'Asset/music/5.mp3'
    ];
    const LOCAL_MUSIC_VOLUME = 0.55;

    // --- Session & Return Navigation State ---
    function setSessionFlag(key, value) {
        try {
            if (value) sessionStorage.setItem(key, value);
            else sessionStorage.removeItem(key);
        } catch (err) {}
    }

    function getSessionFlag(key) {
        try {
            return sessionStorage.getItem(key) || '';
        } catch (err) {
            return '';
        }
    }

    function clearSessionFlags() {
        setSessionFlag('portoEntered3D', '');
        setSessionFlag('portoReturnView', '');
    }

    const hasSkipParam = (window.location.search || '').includes('skip3d=1');
    const navEntries = window.performance && performance.getEntriesByType
        ? performance.getEntriesByType('navigation')
        : [];
    const navType = navEntries.length ? navEntries[0].type : '';
    const isManualReload = navType === 'reload';
    if (isManualReload && !hasSkipParam) {
        clearSessionFlags();
    }

    const prefersReducedMotion = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const isCoarsePointer = Boolean(window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches);
    const isMobileEntry = isCoarsePointer || window.innerWidth <= 860;

    const shouldSkipInitial3D = isMobileEntry || hasSkipParam || (!isManualReload && (
        document.documentElement.classList.contains('skip-3d-entry') ||
        getSessionFlag('portoEntered3D') === '1' ||
        /\/(projects|about|contact|project-detail)(\.html)?/i.test(document.referrer || '') ||
        navType === 'back_forward'
    ));

    const isReturningToPortfolio = hasSkipParam || (!isManualReload && (
        getSessionFlag('portoEntered3D') === '1' ||
        /\/(projects|about|contact|project-detail)(\.html)?/i.test(document.referrer || '') ||
        navType === 'back_forward'
    ));
    const shouldPlayMobileWelcome = isMobileEntry && !isReturningToPortfolio;

    // --- Shared Outer State (Zero Three.js execution when skipped!) ---
    let is3DMode = false;
    let isTransitioning = false;
    let isCameraAnimating = false;
    let hasCompletedPortalOnce = false;
    let hasBooted3D = false;
    let reenter3DScene = null;
    let resetScreenVisuals = null;
    let isMusicPlaying = false;
    let isMusicStarting = false;
    let userPausedMusic = false;
    let awaitingAutoplayUnlock = false;
    let lastAutoplayUnlockAt = 0;
    let current3DTimeKey = 'pagi';
    let autoplayGestureArmed = false;
    let localAudio = null;
    let currentTrackIndex = 0;
    let audioFadeRaf = 0;
    let updateHeadsetVisualState = null;
    let portalAudioCtx = null;
    const portalTimers = [];

    function schedulePortal(fn, ms) {
        const id = setTimeout(() => {
            const idx = portalTimers.indexOf(id);
            if (idx !== -1) portalTimers.splice(idx, 1);
            fn();
        }, ms);
        portalTimers.push(id);
        return id;
    }

    function clearPortalTimers() {
        while (portalTimers.length > 0) {
            clearTimeout(portalTimers.pop());
        }
    }

    function resetPortalLayer() {
        clearPortalTimers();
        if (portalTransition) {
            portalTransition.classList.remove(
                'is-active',
                'is-blooming',
                'is-message-visible',
                'is-message-leaving',
                'is-lifting'
            );
            portalTransition.style.setProperty('--portal-x', '50%');
            portalTransition.style.setProperty('--portal-y', '50%');
        }
        if (portalBloom) {
            portalBloom.style.opacity = '';
            portalBloom.style.transform = '';
        }
        if (portalWash) {
            portalWash.style.opacity = '';
        }
        if (canvasContainer) {
            canvasContainer.style.opacity = '';
            canvasContainer.style.filter = '';
        }
        if (overlay) {
            overlay.classList.remove('is-portal-entering');
        }
        if (musicPill) {
            musicPill.classList.remove('is-portal-hidden');
        }
        document.documentElement.classList.remove('mobile-welcome-entry');
        document.body.classList.remove('portal-staging', 'portal-revealing');
        syncMusicUI();
    }

    function playPortalSound(direction) {
        if (prefersReducedMotion) return;
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return;
            if (!portalAudioCtx) {
                portalAudioCtx = new AudioCtx();
            }
            const ctx = portalAudioCtx;
            if (ctx.state === 'suspended' && ctx.resume) {
                ctx.resume().catch(() => {});
            }

            const now = ctx.currentTime;
            const master = ctx.createGain();
            master.connect(ctx.destination);

            if (direction === 'return') {
                master.gain.setValueAtTime(0.0001, now);
                master.gain.linearRampToValueAtTime(0.03, now + 0.09);
                master.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);

                const osc = ctx.createOscillator();
                osc.type = 'sine';
                osc.frequency.setValueAtTime(440, now);
                osc.frequency.exponentialRampToValueAtTime(240, now + 0.68);
                osc.connect(master);
                osc.start(now);
                osc.stop(now + 0.74);
                return;
            }

            master.gain.setValueAtTime(0.0001, now);
            master.gain.linearRampToValueAtTime(0.04, now + 0.22);
            master.gain.exponentialRampToValueAtTime(0.0001, now + 1.08);

            const osc1 = ctx.createOscillator();
            osc1.type = 'sine';
            osc1.frequency.setValueAtTime(220, now);
            osc1.frequency.exponentialRampToValueAtTime(330, now + 0.95);
            osc1.connect(master);
            osc1.start(now);
            osc1.stop(now + 1.08);

            const osc2 = ctx.createOscillator();
            osc2.type = 'triangle';
            const osc2Gain = ctx.createGain();
            osc2Gain.gain.setValueAtTime(0.45, now);
            osc2.frequency.setValueAtTime(440, now);
            osc2.frequency.exponentialRampToValueAtTime(660, now + 0.95);
            osc2.connect(osc2Gain);
            osc2Gain.connect(master);
            osc2.start(now);
            osc2.stop(now + 1.08);

            const bufLen = Math.floor(ctx.sampleRate * 0.95);
            const noiseBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
            const data = noiseBuf.getChannelData(0);
            for (let i = 0; i < bufLen; i++) {
                data[i] = Math.random() * 2 - 1;
            }
            const noise = ctx.createBufferSource();
            noise.buffer = noiseBuf;
            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(380, now);
            filter.frequency.exponentialRampToValueAtTime(1400, now + 0.72);
            const noiseGain = ctx.createGain();
            noiseGain.gain.setValueAtTime(0.18, now);
            noise.connect(filter);
            filter.connect(noiseGain);
            noiseGain.connect(master);
            noise.start(now);
            noise.stop(now + 0.96);
        } catch (err) {}
    }

    function cancelAudioFade() {
        if (audioFadeRaf) {
            cancelAnimationFrame(audioFadeRaf);
            audioFadeRaf = 0;
        }
    }

    function fadeAudioVolume(audio, fromVol, toVol, durationMs, onComplete) {
        cancelAudioFade();
        const start = performance.now();
        const dur = Math.max(1, durationMs || 220);
        audio.volume = Math.max(0, Math.min(1, fromVol));

        function step(now) {
            const p = Math.min(1, (now - start) / dur);
            audio.volume = Math.max(0, Math.min(1, fromVol + (toVol - fromVol) * p));
            if (p < 1) {
                audioFadeRaf = requestAnimationFrame(step);
            } else {
                audioFadeRaf = 0;
                if (onComplete) onComplete();
            }
        }
        audioFadeRaf = requestAnimationFrame(step);
    }

    function getTargetMusicVolume() {
        return is3DMode ? LOCAL_MUSIC_VOLUME : LOCAL_MUSIC_VOLUME * 0.58;
    }

    function syncMusicUI() {
        if (!musicPill) return;
        musicPill.classList.toggle('is-playing', isMusicPlaying);
        musicPill.classList.toggle('is-awaiting', !isMusicPlaying && awaitingAutoplayUnlock);
        musicPill.classList.toggle('is-3d-night', is3DMode && current3DTimeKey === 'malam');
        if (btnSkip3D) {
            btnSkip3D.classList.toggle('is-3d-night', is3DMode && current3DTimeKey === 'malam');
        }

        if (musicToggleBtn) {
            musicToggleBtn.setAttribute('aria-pressed', String(isMusicPlaying));
        }

        if (musicPillLabel) {
            const trackInfo = (currentTrackIndex + 1) + '/' + LOCAL_PLAYLIST.length;
            if (isMusicPlaying) {
                musicPillLabel.textContent = `Playing · ${trackInfo}`;
            } else if (awaitingAutoplayUnlock) {
                musicPillLabel.textContent = 'Tap for music';
            } else {
                musicPillLabel.textContent = `Paused · ${trackInfo}`;
            }
        }
    }

    function showMusicPill() {
        if (musicPill) {
            musicPill.classList.add('is-visible');
        }
        syncMusicUI();
    }

    const AUTOPLAY_UNLOCK_EVENTS = ['pointerdown', 'mouseup', 'touchend', 'click', 'keydown'];

    function onFirstUserGesture(e) {
        if (e && e.target && musicPill && musicPill.contains(e.target)) return;
        if (userPausedMusic || isMusicPlaying || !awaitingAutoplayUnlock) {
            disarmAutoplayUnlock();
            return;
        }
        if (isMusicStarting) return;
        lastAutoplayUnlockAt = performance.now();
        startLocalMusic({ fromUnlockGesture: true });
    }

    function armAutoplayUnlock() {
        if (autoplayGestureArmed) return;
        autoplayGestureArmed = true;
        AUTOPLAY_UNLOCK_EVENTS.forEach((evtName) => {
            window.addEventListener(evtName, onFirstUserGesture, { capture: true, passive: true });
        });
    }

    function disarmAutoplayUnlock() {
        if (!autoplayGestureArmed) return;
        autoplayGestureArmed = false;
        AUTOPLAY_UNLOCK_EVENTS.forEach((evtName) => {
            window.removeEventListener(evtName, onFirstUserGesture, { capture: true });
        });
    }

    function ensureLocalAudio() {
        if (localAudio) return localAudio;
        const audio = new Audio();
        audio.preload = 'auto';

        audio.addEventListener('ended', () => {
            if (!LOCAL_PLAYLIST.length) return;
            currentTrackIndex = (currentTrackIndex + 1) % LOCAL_PLAYLIST.length;
            if (LOCAL_PLAYLIST.length === 1) {
                audio.currentTime = 0;
            } else {
                audio.src = LOCAL_PLAYLIST[currentTrackIndex];
            }
            syncMusicUI();
            if (isMusicPlaying) {
                audio.volume = getTargetMusicVolume();
                const p = audio.play();
                if (p && p.catch) {
                    p.catch((err) => {
                        console.warn('Gagal memutar lagu berikutnya:', LOCAL_PLAYLIST[currentTrackIndex], err);
                        isMusicPlaying = false;
                        if (updateHeadsetVisualState) updateHeadsetVisualState(false);
                        syncMusicUI();
                    });
                }
            }
        });

        audio.addEventListener('error', () => {
            console.warn('File lagu lokal tidak ditemukan atau gagal dimuat:', LOCAL_PLAYLIST[currentTrackIndex]);
            cancelAudioFade();
            isMusicStarting = false;
            isMusicPlaying = false;
            if (updateHeadsetVisualState) updateHeadsetVisualState(false);
            syncMusicUI();
        });

        localAudio = audio;
        return localAudio;
    }

    function startLocalMusic(options) {
        if (!LOCAL_PLAYLIST.length || isMusicStarting) return;
        const opts = options || {};
        const audio = ensureLocalAudio();
        const trackPath = LOCAL_PLAYLIST[currentTrackIndex];
        if (!audio.getAttribute('src')) {
            audio.setAttribute('src', trackPath);
        }

        cancelAudioFade();
        audio.volume = 0;
        isMusicStarting = true;
        const playPromise = audio.play();
        if (playPromise && playPromise.then) {
            playPromise.then(() => {
                isMusicStarting = false;
                if (userPausedMusic) {
                    audio.pause();
                    return;
                }
                if (opts.fromUnlockGesture) {
                    lastAutoplayUnlockAt = performance.now();
                }
                isMusicPlaying = true;
                awaitingAutoplayUnlock = false;
                disarmAutoplayUnlock();
                if (updateHeadsetVisualState) updateHeadsetVisualState(false);
                syncMusicUI();
                fadeAudioVolume(audio, 0, getTargetMusicVolume(), 320);
            }).catch((err) => {
                isMusicStarting = false;
                isMusicPlaying = false;
                if (updateHeadsetVisualState) updateHeadsetVisualState(false);
                if ((opts.isAutoAttempt || opts.fromUnlockGesture) && !userPausedMusic) {
                    awaitingAutoplayUnlock = true;
                    armAutoplayUnlock();
                } else {
                    console.warn('Tidak bisa memutar lagu lokal (' + trackPath + '). Pastikan file tersedia di Asset/music/.', err);
                }
                syncMusicUI();
            });
        } else {
            isMusicStarting = false;
            if (opts.fromUnlockGesture) {
                lastAutoplayUnlockAt = performance.now();
            }
            isMusicPlaying = true;
            awaitingAutoplayUnlock = false;
            disarmAutoplayUnlock();
            if (updateHeadsetVisualState) updateHeadsetVisualState(false);
            syncMusicUI();
            fadeAudioVolume(audio, 0, getTargetMusicVolume(), 320);
        }
    }

    function tryAutoplayMusic() {
        if (isMusicPlaying || isMusicStarting || userPausedMusic || !LOCAL_PLAYLIST.length) return;
        startLocalMusic({ isAutoAttempt: true });
    }

    function toggleLocalMusic() {
        if (!LOCAL_PLAYLIST.length) return;
        const audio = ensureLocalAudio();

        if (isMusicPlaying) {
            if (performance.now() - lastAutoplayUnlockAt < 450) {
                return;
            }
            userPausedMusic = true;
            awaitingAutoplayUnlock = false;
            disarmAutoplayUnlock();
            isMusicPlaying = false;
            if (updateHeadsetVisualState) updateHeadsetVisualState(false);
            syncMusicUI();
            fadeAudioVolume(audio, audio.volume, 0, 220, () => {
                if (!isMusicPlaying) audio.pause();
            });
            return;
        }

        userPausedMusic = false;
        awaitingAutoplayUnlock = false;
        disarmAutoplayUnlock();
        startLocalMusic({ isAutoAttempt: false });
    }

    function nextLocalTrack() {
        if (!LOCAL_PLAYLIST.length) return;
        currentTrackIndex = (currentTrackIndex + 1) % LOCAL_PLAYLIST.length;
        const audio = ensureLocalAudio();
        audio.src = LOCAL_PLAYLIST[currentTrackIndex];
        audio.currentTime = 0;
        userPausedMusic = false;
        awaitingAutoplayUnlock = false;
        disarmAutoplayUnlock();
        startLocalMusic({ isAutoAttempt: false });
    }

    if (musicToggleBtn) {
        musicToggleBtn.addEventListener('click', toggleLocalMusic);
    }
    if (musicNextBtn) {
        musicNextBtn.addEventListener('click', nextLocalTrack);
    }

    function activatePortfolioView(viewId, instant) {
        if (!viewId) return;
        const viewIndexMap = { profile: 0, home: 1, project: 2, contact: 3 };
        const applyView = () => {
            if (window.innerWidth > 860) {
                if (viewId === 'home') {
                    const homeWheelItem = document.querySelector('.wheel-item[data-index="1"]');
                    if (homeWheelItem && !homeWheelItem.classList.contains('active')) {
                        homeWheelItem.click();
                    }
                } else if (viewIndexMap[viewId] !== undefined) {
                    const targetViewEl = document.querySelector(`.page-view[data-view="${viewId}"]`);
                    if (!targetViewEl || !targetViewEl.classList.contains('active')) {
                        const currentHash = (window.location.hash || '').replace('#', '').toLowerCase();
                        if (currentHash !== viewId) {
                            window.location.hash = '#' + viewId;
                        } else {
                            window.dispatchEvent(new Event('hashchange'));
                        }
                    }
                }
            } else {
                const targetEl = document.getElementById(viewId);
                if (targetEl) {
                    targetEl.scrollIntoView({ behavior: instant ? 'auto' : 'smooth' });
                }
            }
        };

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => requestAnimationFrame(applyView), { once: true });
        } else {
            requestAnimationFrame(applyView);
        }
    }

    function showPortfolioState(preferredView, options) {
        const opts = options || {};
        is3DMode = false;
        if (!opts.keepTransitionLock) {
            isTransitioning = false;
        }
        setSessionFlag('portoEntered3D', '1');

        if ((window.location.search || '').includes('skip3d=1')) {
            try {
                window.history.replaceState(null, '', 'index.html' + (window.location.hash || ''));
            } catch (err) {}
        }

        if (tooltip) tooltip.classList.remove('is-visible');

        if (overlay) {
            overlay.classList.add('is-hidden');
            overlay.style.display = 'none';
            overlay.style.opacity = '1';
        }

        if (opts.stagePortalReveal) {
            document.body.classList.add('portal-staging');
        }

        if (appContainer) {
            appContainer.classList.add('portfolio-active');
        }

        if (btnReturn3D && !opts.deferReturnButton) {
            btnReturn3D.classList.add('is-visible');
        }

        if (resetScreenVisuals) {
            resetScreenVisuals();
        }

        if (preferredView) {
            activatePortfolioView(preferredView, Boolean(opts.instantScroll));
        }

        showMusicPill();
        if (!opts.keepTransitionLock) {
            tryAutoplayMusic();
        }

        requestAnimationFrame(() => {
            document.documentElement.classList.remove('skip-3d-entry');
        });
    }

    function playMobileWelcomeSequence(preferredView) {
        if (!portalTransition) {
            document.documentElement.classList.remove('mobile-welcome-entry');
            showPortfolioState(preferredView);
            return;
        }

        resetPortalLayer();
        isTransitioning = true;

        showPortfolioState(preferredView, {
            keepTransitionLock: true,
            deferReturnButton: true,
            stagePortalReveal: true,
            instantScroll: true
        });

        if (musicPill) {
            musicPill.classList.add('is-portal-hidden');
        }

        portalTransition.classList.add('is-active', 'is-blooming');
        if (portalWash) {
            portalWash.style.opacity = '1';
        }
        if (portalBloom) {
            portalBloom.style.opacity = '0.52';
            portalBloom.style.transform = 'scale(1.12)';
        }

        document.documentElement.classList.remove('mobile-welcome-entry');

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                portalTransition.classList.add('is-message-visible');
            });
        });

        const messageHoldMs = prefersReducedMotion ? 550 : 1250;
        schedulePortal(() => {
            portalTransition.classList.add('is-message-leaving');

            schedulePortal(() => {
                document.body.classList.remove('portal-staging');
                void document.body.offsetWidth;
                document.body.classList.add('portal-revealing');
                window.dispatchEvent(new CustomEvent('portfolio:entered', { detail: { view: preferredView || 'home' } }));

                portalTransition.classList.add('is-lifting');
                if (btnReturn3D) {
                    btnReturn3D.classList.add('is-visible');
                }
                if (musicPill) {
                    musicPill.classList.remove('is-portal-hidden');
                }
                tryAutoplayMusic();

                schedulePortal(() => {
                    resetPortalLayer();
                    isTransitioning = false;
                }, 720);
            }, 320);
        }, messageHoldMs);
    }

    // Isolate wheel & arrow keys in 3D mode so js/main.js does not push history behind the overlay
    if (overlay) {
        overlay.addEventListener('wheel', (e) => {
            if (is3DMode || isTransitioning) {
                e.stopPropagation();
            }
        }, { passive: true });
    }

    window.addEventListener('keydown', (e) => {
        if (!is3DMode && !isTransitioning) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'PageDown' || e.key === 'PageUp') {
            e.preventDefault();
            e.stopImmediatePropagation();
        }
    }, true);

    if (btnSkip3D) {
        btnSkip3D.addEventListener('click', (e) => {
            e.stopPropagation();
            if (isTransitioning) return;
            if (env3dLoader) {
                env3dLoader.classList.add('is-loaded');
            }
            showPortfolioState('home');
            window.dispatchEvent(new CustomEvent('portfolio:entered', { detail: { view: 'home' } }));
        });
    }

    if (btnReturn3D) {
        btnReturn3D.addEventListener('click', () => {
            if (isTransitioning) return;
            clearSessionFlags();
            document.documentElement.classList.remove('skip-3d-entry');
            btnReturn3D.classList.remove('is-visible');

            if (!hasBooted3D) {
                if (overlay) {
                    overlay.style.display = '';
                    overlay.classList.remove('is-hidden');
                }
                boot3DWorkspace();
            } else if (reenter3DScene) {
                reenter3DScene();
            }
        });
    }

    window.addEventListener('pageshow', (e) => {
        if (e.persisted && getSessionFlag('portoEntered3D') === '1') {
            showPortfolioState(getSessionFlag('portoReturnView') || 'home');
        }
    });

    function boot3DWorkspace() {
        if (hasBooted3D) return;
        if (!canvasContainer || typeof THREE === 'undefined') {
            if (env3dLoaderStatus) {
                env3dLoaderStatus.textContent = 'Renderer 3D tidak tersedia. Silakan muat ulang halaman.';
            }
            return;
        }

        hasBooted3D = true;
        is3DMode = true;
        let hoveredObject = null;
        let lastEnteredScreen = null;
        let customModel = null;
        const screenMeshes = [];
        const interactiveTargets = [];
        const headsetMeshes = [];
        const headsetOnlyMeshes = [];
        const vrMeshes = [];
        const cupMeshes = [];
        let headsetAnchorWorld = null;
        let coffeeSteamOrigin = null;
        let coffeeSteamRadius = 0.08;
        let coffeeSteamSprites = [];
        let musicNoteSprites = [];
        let musicNotesEnergy = 0;
        let updateVRVisualState = null;
        let vrPulseTime = 0;

        if (overlay) {
            overlay.style.display = '';
            overlay.style.opacity = '1';
            overlay.classList.remove('is-hidden');
        }
        if (appContainer) {
            appContainer.classList.remove('portfolio-active');
        }
        if (env3dLoader) {
            env3dLoader.classList.remove('is-loaded');
        }

    // --- Scene & Dreamy Pastel Springtime Sky Haze ---
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xa9daf2);
    scene.fog = new THREE.FogExp2(0xe4f2f7, 0.0135);

    const isMobileDevice = isCoarsePointer || window.innerWidth <= 860;
    const renderer = new THREE.WebGLRenderer({ antialias: !isMobileDevice, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileDevice ? 1.0 : 1.25));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    canvasContainer.appendChild(renderer.domElement);

    // ============================================
    // 1. PROCEDURAL PBR ENVIRONMENTS, SHADER SKY, STARS & CLOUDS
    // ============================================
    const TIME_ENV_PALETTES = {
        pagi: {
            zenith: '#6bbce6',
            mid: '#9ed9f3',
            horizon: '#fff4e4',
            groundTop: '#a6c494',
            groundBottom: '#7da670',
            sunX: 176,
            sunY: 36,
            glowInner: 'rgba(255, 252, 238, 0.92)',
            glowOuter: 'rgba(255, 240, 212, 0.45)'
        },
        sore: {
            zenith: '#5c79b0',
            mid: '#e596a0',
            horizon: '#ffd0a3',
            groundTop: '#8c7858',
            groundBottom: '#695941',
            sunX: 196,
            sunY: 54,
            glowInner: 'rgba(255, 224, 165, 0.94)',
            glowOuter: 'rgba(255, 164, 118, 0.50)'
        },
        malam: {
            zenith: '#0b1429',
            mid: '#17274a',
            horizon: '#2d3f68',
            groundTop: '#1a2b2d',
            groundBottom: '#111c20',
            sunX: 74,
            sunY: 34,
            glowInner: 'rgba(218, 234, 255, 0.72)',
            glowOuter: 'rgba(130, 165, 225, 0.28)'
        }
    };

    function createEnvironmentMap(webglRenderer, palette, pmrem) {
        const envCanvas = document.createElement('canvas');
        envCanvas.width = 256;
        envCanvas.height = 128;
        const ctx = envCanvas.getContext('2d');

        const vGrad = ctx.createLinearGradient(0, 0, 0, 128);
        vGrad.addColorStop(0.0, palette.zenith);
        vGrad.addColorStop(0.28, palette.mid);
        vGrad.addColorStop(0.46, palette.horizon);
        vGrad.addColorStop(0.54, palette.horizon);
        vGrad.addColorStop(0.68, palette.groundTop);
        vGrad.addColorStop(1.0, palette.groundBottom);
        ctx.fillStyle = vGrad;
        ctx.fillRect(0, 0, 256, 128);

        const sunGlow = ctx.createRadialGradient(palette.sunX, palette.sunY, 3, palette.sunX, palette.sunY, 62);
        sunGlow.addColorStop(0.0, palette.glowInner);
        sunGlow.addColorStop(0.4, palette.glowOuter);
        sunGlow.addColorStop(1.0, 'rgba(255, 240, 212, 0)');
        ctx.fillStyle = sunGlow;
        ctx.fillRect(0, 0, 256, 110);

        const envTex = new THREE.CanvasTexture(envCanvas);
        envTex.mapping = THREE.EquirectangularReflectionMapping;
        envTex.encoding = THREE.sRGBEncoding;

        const envRT = pmrem.fromEquirectangular(envTex);
        envTex.dispose();
        return envRT.texture;
    }

    const pmremGen = new THREE.PMREMGenerator(renderer);
    pmremGen.compileEquirectangularShader();
    const envMaps = {
        pagi: createEnvironmentMap(renderer, TIME_ENV_PALETTES.pagi, pmremGen),
        sore: createEnvironmentMap(renderer, TIME_ENV_PALETTES.sore, pmremGen),
        malam: createEnvironmentMap(renderer, TIME_ENV_PALETTES.malam, pmremGen)
    };
    pmremGen.dispose();
    scene.environment = envMaps.pagi;

    const skyUniforms = {
        uZenithColor: { value: new THREE.Color(0x6bbce6) },
        uMidColor: { value: new THREE.Color(0x9ed9f3) },
        uHorizonColor: { value: new THREE.Color(0xfff4e4) },
        uGroundColor: { value: new THREE.Color(0x7ba46c) },
        uSunDir: { value: new THREE.Vector3(0.58, 0.54, 0.61).normalize() },
        uSunColor: { value: new THREE.Color(0xfff8e6) },
        uSunStrength: { value: 0.85 }
    };

    const skyDomeGeo = new THREE.SphereGeometry(95, 32, 24);
    const skyDomeMat = new THREE.ShaderMaterial({
        uniforms: skyUniforms,
        vertexShader: [
            'varying vec3 vWorldDir;',
            'void main() {',
            '    vWorldDir = position;',
            '    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);',
            '}'
        ].join('\n'),
        fragmentShader: [
            'uniform vec3 uZenithColor;',
            'uniform vec3 uMidColor;',
            'uniform vec3 uHorizonColor;',
            'uniform vec3 uGroundColor;',
            'uniform vec3 uSunDir;',
            'uniform vec3 uSunColor;',
            'uniform float uSunStrength;',
            'varying vec3 vWorldDir;',
            'void main() {',
            '    vec3 dir = normalize(vWorldDir);',
            '    float h = dir.y;',
            '    vec3 col;',
            '    if (h < 0.04) {',
            '        col = mix(uGroundColor, uHorizonColor, smoothstep(-0.35, 0.04, h));',
            '    } else if (h < 0.28) {',
            '        col = mix(uHorizonColor, uMidColor, smoothstep(0.04, 0.28, h));',
            '    } else {',
            '        col = mix(uMidColor, uZenithColor, smoothstep(0.28, 0.85, h));',
            '    }',
            '    float sunCos = max(dot(dir, normalize(uSunDir)), 0.0);',
            '    float halo = (pow(sunCos, 10.0) * 0.45 + pow(sunCos, 64.0) * 0.55) * uSunStrength;',
            '    col += uSunColor * halo;',
            '    gl_FragColor = vec4(col, 1.0);',
            '}'
        ].join('\n'),
        side: THREE.BackSide,
        fog: false,
        depthWrite: false
    });
    const skyDomeMesh = new THREE.Mesh(skyDomeGeo, skyDomeMat);
    skyDomeMesh.raycast = () => {};
    scene.add(skyDomeMesh);

    // 3D Starfield (Upper Hemisphere, revealed during Dusk / Night)
    function createStarTexture() {
        const c = document.createElement('canvas');
        c.width = 32;
        c.height = 32;
        const ctx = c.getContext('2d');
        const g = ctx.createRadialGradient(16, 16, 1, 16, 16, 15);
        g.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
        g.addColorStop(0.35, 'rgba(255, 252, 240, 0.72)');
        g.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 32, 32);
        return new THREE.CanvasTexture(c);
    }

    const starCount = 360;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const starPalette = [0xffffff, 0xfff3d1, 0xcce4ff, 0xffe4e8];
    const tmpStarCol = new THREE.Color();
    for (let i = 0; i < starCount; i++) {
        const phi = Math.random() * Math.PI * 2;
        const cosTheta = 0.08 + Math.random() * 0.90;
        const sinTheta = Math.sqrt(1 - cosTheta * cosTheta);
        const r = 86;
        starPositions[i * 3] = r * sinTheta * Math.cos(phi);
        starPositions[i * 3 + 1] = r * cosTheta;
        starPositions[i * 3 + 2] = r * sinTheta * Math.sin(phi);

        tmpStarCol.setHex(starPalette[i % starPalette.length]);
        starColors[i * 3] = tmpStarCol.r;
        starColors[i * 3 + 1] = tmpStarCol.g;
        starColors[i * 3 + 2] = tmpStarCol.b;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
        map: createStarTexture(),
        size: 0.95,
        vertexColors: true,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        fog: false,
        blending: THREE.AdditiveBlending
    });
    const starPoints = new THREE.Points(starGeo, starMat);
    starPoints.raycast = () => {};
    scene.add(starPoints);

    function createCloudTexture(variant) {
        const c = document.createElement('canvas');
        c.width = 512;
        c.height = 256;
        const ctx = c.getContext('2d');

        const puffs = variant === 0
            ? [
                { x: 150, y: 152, r: 78, col: 'rgba(216, 237, 248, 0.55)' },
                { x: 256, y: 156, r: 92, col: 'rgba(216, 237, 248, 0.55)' },
                { x: 362, y: 150, r: 74, col: 'rgba(216, 237, 248, 0.52)' },
                { x: 175, y: 130, r: 74, col: 'rgba(255, 253, 249, 0.88)' },
                { x: 254, y: 108, r: 96, col: 'rgba(255, 253, 249, 0.94)' },
                { x: 338, y: 126, r: 78, col: 'rgba(255, 253, 249, 0.88)' },
                { x: 215, y: 120, r: 68, col: 'rgba(255, 251, 244, 0.85)' }
            ]
            : [
                { x: 170, y: 150, r: 70, col: 'rgba(216, 237, 248, 0.50)' },
                { x: 268, y: 152, r: 82, col: 'rgba(216, 237, 248, 0.52)' },
                { x: 348, y: 148, r: 66, col: 'rgba(216, 237, 248, 0.48)' },
                { x: 192, y: 128, r: 70, col: 'rgba(255, 253, 249, 0.86)' },
                { x: 264, y: 112, r: 84, col: 'rgba(255, 253, 249, 0.92)' },
                { x: 332, y: 128, r: 66, col: 'rgba(255, 253, 249, 0.84)' }
            ];

        puffs.forEach(p => {
            const g = ctx.createRadialGradient(p.x, p.y, p.r * 0.15, p.x, p.y, p.r);
            g.addColorStop(0.0, p.col);
            g.addColorStop(0.65, p.col.replace(/[\d.]+\)$/, '0.35)'));
            g.addColorStop(1.0, 'rgba(255, 253, 249, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        });

        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
    }

    const cloudTextures = [createCloudTexture(0), createCloudTexture(1)];
    const cloudItems = [];
    for (let i = 0; i < 16; i++) {
        const angle = (i / 16) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        const radius = 42 + Math.random() * 24;
        const y = 14 + Math.random() * 15;
        const baseOpacity = 0.72 + Math.random() * 0.20;
        const spriteMat = new THREE.SpriteMaterial({
            map: cloudTextures[i % 2],
            transparent: true,
            opacity: baseOpacity,
            fog: false,
            depthWrite: false
        });
        const sprite = new THREE.Sprite(spriteMat);
        sprite.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
        const wScale = 20 + Math.random() * 16;
        sprite.scale.set(wScale, wScale * 0.45, 1);
        sprite.raycast = () => {};
        scene.add(sprite);
        cloudItems.push({
            sprite,
            angle,
            radius,
            y,
            speed: 0.008 + Math.random() * 0.010,
            baseOpacity
        });
    }

    function createMeadowGroundTexture() {
        const size = 512;
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');

        ctx.fillStyle = '#669458';
        ctx.fillRect(0, 0, size, size);

        // Organic sunlit sage & moss meadow patches
        for (let i = 0; i < 60; i++) {
            const px = Math.random() * size;
            const py = Math.random() * size;
            const pr = 28 + Math.random() * 68;
            const warm = i % 2 === 0;
            const g = ctx.createRadialGradient(px, py, pr * 0.15, px, py, pr);
            g.addColorStop(0.0, warm ? 'rgba(139, 183, 126, 0.42)' : 'rgba(89, 134, 78, 0.38)');
            g.addColorStop(1.0, 'rgba(102, 148, 88, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(px, py, pr, 0, Math.PI * 2);
            ctx.fill();
        }

        // Gentle earthy-clover micro texture
        for (let i = 0; i < 4200; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            ctx.fillStyle = i % 3 === 0 ? 'rgba(176, 209, 148, 0.18)' : 'rgba(68, 108, 59, 0.18)';
            ctx.fillRect(x, y, 2, 2);
        }

        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        tex.wrapS = THREE.MirroredRepeatWrapping;
        tex.wrapT = THREE.MirroredRepeatWrapping;
        tex.repeat.set(5, 5);
        return tex;
    }

    // --- Camera & Spherical Angle Presets (Low Angle, Eye Level, High Angle Default) ---
    const CAMERA_PRESETS = {
        low:  { theta: 0.22, elevation: -0.19, radius: 11.4, lookY: 3.45 },
        eye:  { theta: 0.16, elevation:  0.04, radius: 10.2, lookY: 3.35 },
        high: { theta: 0.34, elevation:  0.56, radius: 12.2, lookY: 2.55 }
    };

    const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 160);

    function computeSphericalPos(theta, elev, radius, lookY, outVec) {
        const horizR = radius * Math.cos(elev);
        outVec.set(
            horizR * Math.sin(theta),
            Math.max(0.75, lookY + radius * Math.sin(elev)),
            horizR * Math.cos(theta)
        );
        return outVec;
    }

    computeSphericalPos(
        CAMERA_PRESETS.high.theta,
        CAMERA_PRESETS.high.elevation,
        CAMERA_PRESETS.high.radius,
        CAMERA_PRESETS.high.lookY,
        camera.position
    );
    camera.lookAt(0, CAMERA_PRESETS.high.lookY, 0);

    // --- Soft Natural Afternoon Sunlight (Warm Dreamy Springtime Mood) ---
    const ambientLight = new THREE.AmbientLight(0xfff7ec, 0.48);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xbde4fa, 0x8eb57d, 1.05);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff2dc, 1.55);
    sunLight.position.set(14, 18, 12);
    sunLight.target.position.set(0, 1.5, 0);
    sunLight.castShadow = true;
    const shadowRes = isMobileDevice ? 512 : 1024;
    sunLight.shadow.mapSize.width = shadowRes;
    sunLight.shadow.mapSize.height = shadowRes;
    sunLight.shadow.camera.left = -16;
    sunLight.shadow.camera.right = 16;
    sunLight.shadow.camera.top = 16;
    sunLight.shadow.camera.bottom = -16;
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 55;
    sunLight.shadow.bias = -0.0004;
    sunLight.shadow.normalBias = 0.045;
    sunLight.shadow.radius = 2;
    scene.add(sunLight);
    scene.add(sunLight.target);

    const deskGlowLight = new THREE.PointLight(0xffe2bd, 0, 13, 1.8);
    deskGlowLight.position.set(0, 4.35, 0.85);
    scene.add(deskGlowLight);

    // --- Master Diorama Group ---
    const dioramaGroup = new THREE.Group();
    scene.add(dioramaGroup);

    // ============================================
    // 2. SUNLIT MEADOW GROUND, SAGE GRASS, 3D WILDFLOWERS & FLOATING PETALS
    // ============================================
    const meadowGroundTex = createMeadowGroundTexture();
    const groundGeo = new THREE.CircleGeometry(36, 64);
    const matGround = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: meadowGroundTex,
        roughness: 0.96,
        metalness: 0.0,
        envMapIntensity: 0.22
    });
    const ground = new THREE.Mesh(groundGeo, matGround);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    ground.receiveShadow = true;
    dioramaGroup.add(ground);

    // Shared GPU Wind Sway Shader for Grass & Wildflowers
    const grassUniforms = {
        uTime: { value: 0 },
        uGustCenter: { value: new THREE.Vector2(999, 999) },
        uGustAge: { value: 99.0 },
        uGustStrength: { value: 0.0 }
    };

    function applyWindSway(material, strength) {
        const swayMult = typeof strength === 'number' ? strength : 1.0;
        material.onBeforeCompile = (shader) => {
            shader.uniforms.uTime = grassUniforms.uTime;
            shader.uniforms.uGustCenter = grassUniforms.uGustCenter;
            shader.uniforms.uGustAge = grassUniforms.uGustAge;
            shader.uniforms.uGustStrength = grassUniforms.uGustStrength;
            shader.uniforms.uSwayStrength = { value: swayMult };
            shader.vertexShader = shader.vertexShader
                .replace(
                    '#include <common>',
                    '#include <common>\nuniform float uTime;\nuniform vec2 uGustCenter;\nuniform float uGustAge;\nuniform float uGustStrength;\nuniform float uSwayStrength;'
                )
                .replace(
                    '#include <begin_vertex>',
                    [
                        '#include <begin_vertex>',
                        '#ifdef USE_INSTANCING',
                        'vec2 wXZ = vec2(instanceMatrix[3][0], instanceMatrix[3][2]);',
                        'float wPhase = uTime * 1.35 + wXZ.x * 0.42 + wXZ.y * 0.34;',
                        'float wBend = clamp(position.y, 0.0, 1.25);',
                        'wBend *= wBend;',
                        'transformed.x += (sin(wPhase) * 0.12 + sin(wPhase * 2.05 + wXZ.y) * 0.03) * wBend * uSwayStrength;',
                        'transformed.z += cos(wPhase * 0.85 + wXZ.x * 0.48) * 0.09 * wBend * uSwayStrength;',
                        'vec2 gDelta = wXZ - uGustCenter;',
                        'float gDist = length(gDelta);',
                        'float waveRadius = uGustAge * 7.2;',
                        'float ringBand = exp(-pow((gDist - waveRadius) * 0.62, 2.0));',
                        'float nearCenter = exp(-gDist * 0.34) * exp(-uGustAge * 2.2);',
                        'float gustEnv = max(ringBand, nearCenter) * uGustStrength;',
                        'vec2 gDir = gDist > 0.001 ? (gDelta / gDist) : vec2(1.0, 0.0);',
                        'float gustFlutter = 0.68 + 0.32 * sin(uTime * 11.5 - gDist * 2.4);',
                        'transformed.x += gDir.x * gustEnv * gustFlutter * 0.42 * wBend * uSwayStrength;',
                        'transformed.z += gDir.y * gustEnv * gustFlutter * 0.42 * wBend * uSwayStrength;',
                        '#endif'
                    ].join('\n')
                );
        };
    }

    // 2A. Dense 3D Instanced Sunlit Sage Grass Field (16,000 blades)
    function createGrassBladeGeometry() {
        const positions = new Float32Array([
            -0.048, 0.00, 0.00,
             0.048, 0.00, 0.00,
            -0.038, 0.22, 0.03,
             0.038, 0.22, 0.03,
            -0.022, 0.46, 0.10,
             0.022, 0.46, 0.10,
             0.000, 0.68, 0.21
        ]);
        const colors = new Float32Array([
            0.22, 0.36, 0.20,
            0.22, 0.36, 0.20,
            0.38, 0.58, 0.32,
            0.38, 0.58, 0.32,
            0.58, 0.76, 0.44,
            0.58, 0.76, 0.44,
            0.80, 0.92, 0.60
        ]);
        const indices = [
            0, 1, 2,
            1, 3, 2,
            2, 3, 4,
            3, 5, 4,
            4, 5, 6
        ];

        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geo.setIndex(indices);
        geo.computeVertexNormals();

        const nAttr = geo.attributes.normal;
        for (let i = 0; i < nAttr.count; i++) {
            const nx = nAttr.getX(i) * 0.55;
            const ny = nAttr.getY(i) * 0.55 + 0.45;
            const nz = nAttr.getZ(i) * 0.55;
            const len = Math.hypot(nx, ny, nz) || 1;
            nAttr.setXYZ(i, nx / len, ny / len, nz / len);
        }
        nAttr.needsUpdate = true;

        return geo;
    }

    const grassGeo = createGrassBladeGeometry();
    const grassMat = new THREE.MeshLambertMaterial({
        color: 0xffffff,
        vertexColors: true,
        side: THREE.DoubleSide
    });
    applyWindSway(grassMat, 1.0);

    const GRASS_COUNT = isMobileDevice ? 2200 : 5500;
    const grassMesh = new THREE.InstancedMesh(grassGeo, grassMat, GRASS_COUNT);
    grassMesh.receiveShadow = false;
    grassMesh.castShadow = false;
    grassMesh.frustumCulled = false;
    grassMesh.raycast = () => {};

    const tuftCount = 220;
    const tufts = [];
    for (let t = 0; t < tuftCount; t++) {
        const ang = Math.random() * Math.PI * 2;
        const rad = Math.sqrt(Math.random()) * 14.0;
        tufts.push({
            x: Math.cos(ang) * rad,
            z: Math.sin(ang) * rad,
            radius: 0.28 + Math.random() * 0.7
        });
    }

    const dummy = new THREE.Object3D();
    dummy.rotation.order = 'YXZ';
    const tmpColor = new THREE.Color();

    for (let i = 0; i < GRASS_COUNT; i++) {
        let gx, gz;
        const inCoreZone = i < GRASS_COUNT * 0.72;

        if (inCoreZone && Math.random() < 0.55) {
            const tuft = tufts[i % tuftCount];
            const a = Math.random() * Math.PI * 2;
            const r = Math.random() * tuft.radius;
            gx = tuft.x + Math.cos(a) * r;
            gz = tuft.z + Math.sin(a) * r;
        } else if (inCoreZone) {
            const a = Math.random() * Math.PI * 2;
            const r = Math.sqrt(Math.random()) * 12.0;
            gx = Math.cos(a) * r;
            gz = Math.sin(a) * r;
        } else {
            const a = Math.random() * Math.PI * 2;
            const r = 12.0 + Math.random() * 14.0;
            gx = Math.cos(a) * r;
            gz = Math.sin(a) * r;
        }

        const underDeskFootprint = Math.abs(gx) < 3.4 && gz > -2.3 && gz < 3.7;
        let scaleY;
        if (underDeskFootprint) {
            scaleY = 0.30 + Math.random() * 0.26;
        } else {
            scaleY = 0.68 + Math.random() * 1.02;
            if (!inCoreZone && Math.random() < 0.22) {
                scaleY += Math.random() * 0.3;
            }
        }

        const scaleX = 0.75 + Math.random() * 0.6;
        dummy.position.set(gx, 0, gz);
        dummy.rotation.set(
            (Math.random() - 0.5) * 0.42,
            Math.random() * Math.PI * 2,
            (Math.random() - 0.5) * 0.42
        );
        dummy.scale.set(scaleX, scaleY, 1);
        dummy.updateMatrix();
        grassMesh.setMatrixAt(i, dummy.matrix);

        tmpColor.setHSL(
            0.24 + Math.random() * 0.08,
            0.32 + Math.random() * 0.20,
            0.44 + Math.random() * 0.20
        );
        grassMesh.setColorAt(i, tmpColor);
    }

    grassMesh.instanceMatrix.needsUpdate = true;
    if (grassMesh.instanceColor) grassMesh.instanceColor.needsUpdate = true;
    dioramaGroup.add(grassMesh);

    // 2B. 2,600 Multi-Petal 3D Blooming Wildflowers (Synced Stem + Petals + Golden Center)
    function createFlowerStemGeometry() {
        const positions = [];
        const colors = [];
        const indices = [];
        const rings = 4;
        for (let r = 0; r < rings; r++) {
            const t = r / (rings - 1);
            const y = t;
            const bowX = Math.sin(t * Math.PI) * 0.022;
            const rad = 0.016 - 0.007 * t;
            const cShade = 0.36 + 0.14 * t;
            for (let k = 0; k < 3; k++) {
                const a = (k / 3) * Math.PI * 2;
                positions.push(bowX + Math.cos(a) * rad, y, Math.sin(a) * rad);
                colors.push(cShade * 0.85, cShade + 0.12, cShade * 0.72);
            }
        }
        for (let r = 0; r < rings - 1; r++) {
            for (let k = 0; k < 3; k++) {
                const next = (k + 1) % 3;
                const a = r * 3 + k;
                const b = r * 3 + next;
                const c = (r + 1) * 3 + k;
                const d = (r + 1) * 3 + next;
                indices.push(a, b, d, a, d, c);
            }
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        geo.setIndex(indices);
        geo.computeVertexNormals();
        return geo;
    }

    function createFlowerHeadGeometry() {
        const petals = 10;
        const positions = [];
        const colors = [];
        const indices = [];

        for (let p = 0; p < petals; p++) {
            const ang = (p / petals) * Math.PI * 2;
            const cosA = Math.cos(ang);
            const sinA = Math.sin(ang);
            const tx = -sinA;
            const tz = cosA;
            const cupLift = (p % 2 === 0) ? 0.058 : 0.044;
            const base = p * 4;

            // 0: inner base near hub
            positions.push(cosA * 0.028, 1.002, sinA * 0.028);
            colors.push(0.84, 0.80, 0.78);
            // 1: left mid
            positions.push(cosA * 0.145 - tx * 0.044, 1.0 + cupLift * 0.55, sinA * 0.145 - tz * 0.044);
            colors.push(0.96, 0.95, 0.94);
            // 2: right mid
            positions.push(cosA * 0.145 + tx * 0.044, 1.0 + cupLift * 0.55, sinA * 0.145 + tz * 0.044);
            colors.push(0.96, 0.95, 0.94);
            // 3: rounded outer tip
            positions.push(cosA * 0.245, 1.0 + cupLift, sinA * 0.245);
            colors.push(1.0, 1.0, 1.0);

            indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
        }

        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        geo.setIndex(indices);
        geo.computeVertexNormals();

        const nAttr = geo.attributes.normal;
        for (let i = 0; i < nAttr.count; i++) {
            const nx = nAttr.getX(i) * 0.45;
            const ny = nAttr.getY(i) * 0.45 + 0.55;
            const nz = nAttr.getZ(i) * 0.45;
            const len = Math.hypot(nx, ny, nz) || 1;
            nAttr.setXYZ(i, nx / len, ny / len, nz / len);
        }
        nAttr.needsUpdate = true;

        return geo;
    }

    function createFlowerCenterGeometry() {
        const geo = new THREE.SphereGeometry(0.064, 6, 4);
        geo.scale(1.0, 0.55, 1.0);
        geo.translate(0, 1.015, 0);
        return geo;
    }

    const stemGeo = createFlowerStemGeometry();
    const petalGeo = createFlowerHeadGeometry();
    const centerGeo = createFlowerCenterGeometry();

    const stemMat = new THREE.MeshLambertMaterial({
        color: 0x6f9e64,
        vertexColors: true
    });
    const petalMat = new THREE.MeshLambertMaterial({
        color: 0xffffff,
        vertexColors: true,
        side: THREE.DoubleSide
    });
    const centerMat = new THREE.MeshLambertMaterial({
        color: 0xffffff
    });

    applyWindSway(stemMat, 1.15);
    applyWindSway(petalMat, 1.15);
    applyWindSway(centerMat, 1.15);

    const FLOWER_COUNT = isMobileDevice ? 350 : 900;
    const stemMesh = new THREE.InstancedMesh(stemGeo, stemMat, FLOWER_COUNT);
    const petalMesh = new THREE.InstancedMesh(petalGeo, petalMat, FLOWER_COUNT);
    const centerMesh = new THREE.InstancedMesh(centerGeo, centerMat, FLOWER_COUNT);

    [stemMesh, petalMesh, centerMesh].forEach(mesh => {
        mesh.receiveShadow = false;
        mesh.castShadow = false;
        mesh.frustumCulled = false;
        mesh.raycast = () => {};
    });

    const flowerClusters = [];
    for (let c = 0; c < 130; c++) {
        const ang = Math.random() * Math.PI * 2;
        const rad = 2.6 + Math.sqrt(Math.random()) * 16.5;
        flowerClusters.push({
            x: Math.cos(ang) * rad,
            z: Math.sin(ang) * rad,
            radius: 0.45 + Math.random() * 1.1
        });
    }

    const flowerPalettes = {
        pink: [0xf9b8c8, 0xf7c6d4, 0xf29bb5, 0xfbcfe8],
        cream: [0xfffdf7, 0xfff5df, 0xfdecc8],
        peach: [0xfbc4ae, 0xfad1bc],
        lavender: [0xc9bce8, 0xa8c6ed, 0xd8c7f0],
        yellow: [0xfde68a]
    };
    const centerHexes = [0xf5b82e, 0xfacc15, 0xeab308];

    const flowerDummy = new THREE.Object3D();
    flowerDummy.rotation.order = 'YXZ';
    const petalColor = new THREE.Color();
    const centerColor = new THREE.Color();
    const stemColor = new THREE.Color();

    for (let i = 0; i < FLOWER_COUNT; i++) {
        let fx = 0, fz = 0, underFootprint = false;
        for (let tries = 0; tries < 6; tries++) {
            const inNear = i < FLOWER_COUNT * 0.72;
            if (inNear && Math.random() < 0.62) {
                const cl = flowerClusters[i % flowerClusters.length];
                const a = Math.random() * Math.PI * 2;
                const r = Math.random() * cl.radius;
                fx = cl.x + Math.cos(a) * r;
                fz = cl.z + Math.sin(a) * r;
            } else if (inNear) {
                const a = Math.random() * Math.PI * 2;
                const r = Math.sqrt(Math.random()) * 14.5;
                fx = Math.cos(a) * r;
                fz = Math.sin(a) * r;
            } else {
                const a = Math.random() * Math.PI * 2;
                const r = 14.5 + Math.random() * 10.5;
                fx = Math.cos(a) * r;
                fz = Math.sin(a) * r;
            }
            underFootprint = Math.abs(fx) < 3.6 && fz > -2.4 && fz < 3.8;
            if (!underFootprint || Math.random() < 0.15) break;
        }

        const stemH = underFootprint ? (0.22 + Math.random() * 0.14) : (0.62 + Math.random() * 0.80);
        const bloomScale = underFootprint ? (0.45 + Math.random() * 0.20) : (0.72 + Math.random() * 0.73);

        flowerDummy.position.set(fx, 0, fz);
        flowerDummy.rotation.set(
            (Math.random() - 0.5) * 0.28,
            Math.random() * Math.PI * 2,
            (Math.random() - 0.5) * 0.28
        );
        flowerDummy.scale.set(bloomScale, stemH, bloomScale);
        flowerDummy.updateMatrix();

        stemMesh.setMatrixAt(i, flowerDummy.matrix);
        petalMesh.setMatrixAt(i, flowerDummy.matrix);
        centerMesh.setMatrixAt(i, flowerDummy.matrix);

        const roll = Math.random();
        let hexList;
        if (roll < 0.38) hexList = flowerPalettes.pink;
        else if (roll < 0.68) hexList = flowerPalettes.cream;
        else if (roll < 0.82) hexList = flowerPalettes.peach;
        else if (roll < 0.94) hexList = flowerPalettes.lavender;
        else hexList = flowerPalettes.yellow;

        petalColor.setHex(hexList[Math.floor(Math.random() * hexList.length)]);
        petalMesh.setColorAt(i, petalColor);

        centerColor.setHex(centerHexes[i % centerHexes.length]);
        centerMesh.setColorAt(i, centerColor);

        stemColor.setHSL(0.27 + Math.random() * 0.05, 0.34, 0.44 + Math.random() * 0.12);
        stemMesh.setColorAt(i, stemColor);
    }

    [stemMesh, petalMesh, centerMesh].forEach(mesh => {
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
        dioramaGroup.add(mesh);
    });

    // 2C. Floating Pastel Blossom Petals & Sunlit Pollen Motes
    function createPetalParticleTexture() {
        const c = document.createElement('canvas');
        c.width = 64;
        c.height = 64;
        const ctx = c.getContext('2d');
        const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
        g.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
        g.addColorStop(0.45, 'rgba(255, 250, 245, 0.72)');
        g.addColorStop(1.0, 'rgba(255, 250, 245, 0.0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.ellipse(32, 32, 26, 18, 0.4, 0, Math.PI * 2);
        ctx.fill();
        return new THREE.CanvasTexture(c);
    }

    const petalCount = 180;
    const petalPositions = new Float32Array(petalCount * 3);
    const petalColors = new Float32Array(petalCount * 3);
    const petalSpeeds = [];
    const floatingColors = [0xfbcfe8, 0xfffbeb, 0xdbeafe, 0xfad1bc];
    const tmpFloatColor = new THREE.Color();

    for (let i = 0; i < petalCount; i++) {
        petalPositions[i * 3] = (Math.random() - 0.5) * 28;
        petalPositions[i * 3 + 1] = 0.25 + Math.random() * 9.5;
        petalPositions[i * 3 + 2] = (Math.random() - 0.5) * 28;

        tmpFloatColor.setHex(floatingColors[i % floatingColors.length]);
        petalColors[i * 3] = tmpFloatColor.r;
        petalColors[i * 3 + 1] = tmpFloatColor.g;
        petalColors[i * 3 + 2] = tmpFloatColor.b;

        petalSpeeds.push({
            vx: 0.16 + Math.random() * 0.22,
            vy: 0.04 + Math.random() * 0.08,
            vz: (Math.random() - 0.5) * 0.16,
            swayPhase: Math.random() * Math.PI * 2
        });
    }
    const petalParticleGeo = new THREE.BufferGeometry();
    petalParticleGeo.setAttribute('position', new THREE.BufferAttribute(petalPositions, 3));
    petalParticleGeo.setAttribute('color', new THREE.BufferAttribute(petalColors, 3));
    const petalParticleMat = new THREE.PointsMaterial({
        map: createPetalParticleTexture(),
        size: 0.14,
        vertexColors: true,
        transparent: true,
        opacity: 0.72,
        depthWrite: false
    });
    const petalParticles = new THREE.Points(petalParticleGeo, petalParticleMat);
    petalParticles.raycast = () => {};
    scene.add(petalParticles);

    // ============================================
    // 2D. TIME-OF-DAY SYSTEM (VR HEADSET CYCLING) & COFFEE STEAM
    // ============================================
    const TIME_ORDER = ['pagi', 'sore', 'malam'];
    const TIME_PRESETS = {
        pagi: {
            skyZenith: new THREE.Color(0x6bbce6),
            skyMid: new THREE.Color(0x9ed9f3),
            skyHorizon: new THREE.Color(0xfff4e4),
            skyGround: new THREE.Color(0x7ba46c),
            sunDir: new THREE.Vector3(0.58, 0.54, 0.61).normalize(),
            skySunColor: new THREE.Color(0xfff8e6),
            skySunStrength: 0.85,
            bgColor: new THREE.Color(0xa9daf2),
            fogColor: new THREE.Color(0xe4f2f7),
            fogDensity: 0.0135,
            exposure: 1.06,
            ambientColor: new THREE.Color(0xfff7ec),
            ambientIntensity: 0.48,
            hemiSkyColor: new THREE.Color(0xbde4fa),
            hemiGroundColor: new THREE.Color(0x8eb57d),
            hemiIntensity: 1.05,
            sunColor: new THREE.Color(0xfff2dc),
            sunIntensity: 1.55,
            sunPos: new THREE.Vector3(14, 18, 12),
            deskGlowColor: new THREE.Color(0xffe2bd),
            deskGlowIntensity: 0.0,
            cloudTint: new THREE.Color(0xffffff),
            cloudOpacityScale: 1.0,
            starOpacity: 0.0,
            petalColor: new THREE.Color(0xffffff),
            petalOpacity: 0.72,
            petalSize: 0.14,
            petalAdditive: false,
            steamColor: new THREE.Color(0xfffdf8),
            steamOpacityScale: 1.0,
            butterflyOpacity: 1.0,
            brandColor: '#223632',
            brandShadow: '0 1px 10px rgba(255, 250, 244, 0.85)',
            screenBase: 0.28,
            screenHover: 0.45
        },
        sore: {
            skyZenith: new THREE.Color(0x5c79b0),
            skyMid: new THREE.Color(0xe596a0),
            skyHorizon: new THREE.Color(0xffd0a3),
            skyGround: new THREE.Color(0x8c7858),
            sunDir: new THREE.Vector3(0.74, 0.24, 0.63).normalize(),
            skySunColor: new THREE.Color(0xffc17e),
            skySunStrength: 1.15,
            bgColor: new THREE.Color(0xe8a89d),
            fogColor: new THREE.Color(0xf4c8ab),
            fogDensity: 0.0155,
            exposure: 1.04,
            ambientColor: new THREE.Color(0xffdfbe),
            ambientIntensity: 0.45,
            hemiSkyColor: new THREE.Color(0xffb796),
            hemiGroundColor: new THREE.Color(0x6e6a49),
            hemiIntensity: 0.95,
            sunColor: new THREE.Color(0xffab63),
            sunIntensity: 1.75,
            sunPos: new THREE.Vector3(18, 7.5, 9),
            deskGlowColor: new THREE.Color(0xffd099),
            deskGlowIntensity: 0.32,
            cloudTint: new THREE.Color(0xffd3b8),
            cloudOpacityScale: 0.90,
            starOpacity: 0.15,
            petalColor: new THREE.Color(0xffe2b5),
            petalOpacity: 0.80,
            petalSize: 0.15,
            petalAdditive: false,
            steamColor: new THREE.Color(0xffebd4),
            steamOpacityScale: 1.05,
            butterflyOpacity: 0.82,
            brandColor: '#2b2430',
            brandShadow: '0 1px 12px rgba(255, 232, 208, 0.9)',
            screenBase: 0.38,
            screenHover: 0.56
        },
        malam: {
            skyZenith: new THREE.Color(0x0b1429),
            skyMid: new THREE.Color(0x17274a),
            skyHorizon: new THREE.Color(0x2d3f68),
            skyGround: new THREE.Color(0x142126),
            sunDir: new THREE.Vector3(-0.52, 0.64, 0.56).normalize(),
            skySunColor: new THREE.Color(0xcfe4ff),
            skySunStrength: 0.78,
            bgColor: new THREE.Color(0x121e38),
            fogColor: new THREE.Color(0x1b2948),
            fogDensity: 0.0165,
            exposure: 0.98,
            ambientColor: new THREE.Color(0x8eaad6),
            ambientIntensity: 0.36,
            hemiSkyColor: new THREE.Color(0x5c7eb8),
            hemiGroundColor: new THREE.Color(0x20362f),
            hemiIntensity: 0.60,
            sunColor: new THREE.Color(0xa7c8ff),
            sunIntensity: 0.84,
            sunPos: new THREE.Vector3(-12, 18, 10),
            deskGlowColor: new THREE.Color(0xffe2bd),
            deskGlowIntensity: 1.10,
            cloudTint: new THREE.Color(0x4b618a),
            cloudOpacityScale: 0.40,
            starOpacity: 0.95,
            petalColor: new THREE.Color(0xffe899),
            petalOpacity: 0.95,
            petalSize: 0.22,
            petalAdditive: true,
            steamColor: new THREE.Color(0xe4eeff),
            steamOpacityScale: 0.95,
            butterflyOpacity: 0.0,
            brandColor: '#f4f7ff',
            brandShadow: '0 2px 14px rgba(15, 25, 50, 0.85)',
            screenBase: 0.58,
            screenHover: 0.78
        }
    };

    let currentTimeIndex = 0;
    let timeFromState = null;
    let timeToPreset = null;
    let timeTargetKey = 'pagi';
    let timeTransitionT = 1;
    let swappedMidEnv = true;
    const TIME_TRANSITION_DURATION = 1.15;

    let currentScreenBaseEmissive = 0.28;
    let currentScreenHoverEmissive = 0.45;
    let currentCloudTint = new THREE.Color(0xffffff);
    let currentCloudOpacityScale = 1.0;
    let currentSteamColor = new THREE.Color(0xfffdf8);
    let currentSteamOpacityScale = 1.0;
    let currentButterflyOpacity = 1.0;
    let nextShootingStarTimer = 2.0;

    function snapshotCurrentTimeState() {
        return {
            skyZenith: skyUniforms.uZenithColor.value.clone(),
            skyMid: skyUniforms.uMidColor.value.clone(),
            skyHorizon: skyUniforms.uHorizonColor.value.clone(),
            skyGround: skyUniforms.uGroundColor.value.clone(),
            sunDir: skyUniforms.uSunDir.value.clone(),
            skySunColor: skyUniforms.uSunColor.value.clone(),
            skySunStrength: skyUniforms.uSunStrength.value,
            bgColor: scene.background.clone(),
            fogColor: scene.fog.color.clone(),
            fogDensity: scene.fog.density,
            exposure: renderer.toneMappingExposure,
            ambientColor: ambientLight.color.clone(),
            ambientIntensity: ambientLight.intensity,
            hemiSkyColor: hemiLight.color.clone(),
            hemiGroundColor: hemiLight.groundColor.clone(),
            hemiIntensity: hemiLight.intensity,
            sunColor: sunLight.color.clone(),
            sunIntensity: sunLight.intensity,
            sunPos: sunLight.position.clone(),
            deskGlowColor: deskGlowLight.color.clone(),
            deskGlowIntensity: deskGlowLight.intensity,
            cloudTint: currentCloudTint.clone(),
            cloudOpacityScale: currentCloudOpacityScale,
            starOpacity: starMat.opacity,
            petalColor: petalParticleMat.color.clone(),
            petalOpacity: petalParticleMat.opacity,
            petalSize: petalParticleMat.size,
            steamColor: currentSteamColor.clone(),
            steamOpacityScale: currentSteamOpacityScale,
            butterflyOpacity: currentButterflyOpacity,
            screenBase: currentScreenBaseEmissive,
            screenHover: currentScreenHoverEmissive
        };
    }

    function cycleTimeOfDay() {
        currentTimeIndex = (currentTimeIndex + 1) % TIME_ORDER.length;
        timeTargetKey = TIME_ORDER[currentTimeIndex];
        current3DTimeKey = timeTargetKey;
        timeFromState = snapshotCurrentTimeState();
        timeToPreset = TIME_PRESETS[timeTargetKey];
        timeTransitionT = 0;
        swappedMidEnv = false;
        vrPulseTime = 0.45;

        if (timeTargetKey === 'malam') {
            nextShootingStarTimer = 1.6;
        }

        if (env3dBrand) {
            env3dBrand.style.color = timeToPreset.brandColor;
            env3dBrand.style.textShadow = timeToPreset.brandShadow;
        }
        syncMusicUI();
    }

    function updateTimeTransition(delta) {
        if (!timeFromState || !timeToPreset || timeTransitionT >= 1) return;

        timeTransitionT = Math.min(1, timeTransitionT + delta / TIME_TRANSITION_DURATION);
        const t = timeTransitionT;
        const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

        skyUniforms.uZenithColor.value.copy(timeFromState.skyZenith).lerp(timeToPreset.skyZenith, e);
        skyUniforms.uMidColor.value.copy(timeFromState.skyMid).lerp(timeToPreset.skyMid, e);
        skyUniforms.uHorizonColor.value.copy(timeFromState.skyHorizon).lerp(timeToPreset.skyHorizon, e);
        skyUniforms.uGroundColor.value.copy(timeFromState.skyGround).lerp(timeToPreset.skyGround, e);
        skyUniforms.uSunDir.value.copy(timeFromState.sunDir).lerp(timeToPreset.sunDir, e).normalize();
        skyUniforms.uSunColor.value.copy(timeFromState.skySunColor).lerp(timeToPreset.skySunColor, e);
        skyUniforms.uSunStrength.value = THREE.MathUtils.lerp(timeFromState.skySunStrength, timeToPreset.skySunStrength, e);

        scene.background.copy(timeFromState.bgColor).lerp(timeToPreset.bgColor, e);
        scene.fog.color.copy(timeFromState.fogColor).lerp(timeToPreset.fogColor, e);
        scene.fog.density = THREE.MathUtils.lerp(timeFromState.fogDensity, timeToPreset.fogDensity, e);
        renderer.toneMappingExposure = THREE.MathUtils.lerp(timeFromState.exposure, timeToPreset.exposure, e);

        ambientLight.color.copy(timeFromState.ambientColor).lerp(timeToPreset.ambientColor, e);
        ambientLight.intensity = THREE.MathUtils.lerp(timeFromState.ambientIntensity, timeToPreset.ambientIntensity, e);
        hemiLight.color.copy(timeFromState.hemiSkyColor).lerp(timeToPreset.hemiSkyColor, e);
        hemiLight.groundColor.copy(timeFromState.hemiGroundColor).lerp(timeToPreset.hemiGroundColor, e);
        hemiLight.intensity = THREE.MathUtils.lerp(timeFromState.hemiIntensity, timeToPreset.hemiIntensity, e);

        sunLight.color.copy(timeFromState.sunColor).lerp(timeToPreset.sunColor, e);
        sunLight.intensity = THREE.MathUtils.lerp(timeFromState.sunIntensity, timeToPreset.sunIntensity, e);
        sunLight.position.copy(timeFromState.sunPos).lerp(timeToPreset.sunPos, e);
        renderer.shadowMap.needsUpdate = true;
        deskGlowLight.color.copy(timeFromState.deskGlowColor).lerp(timeToPreset.deskGlowColor, e);
        if (!isTransitioning) {
            deskGlowLight.intensity = THREE.MathUtils.lerp(timeFromState.deskGlowIntensity, timeToPreset.deskGlowIntensity, e);
        }

        currentCloudTint.copy(timeFromState.cloudTint).lerp(timeToPreset.cloudTint, e);
        currentCloudOpacityScale = THREE.MathUtils.lerp(timeFromState.cloudOpacityScale, timeToPreset.cloudOpacityScale, e);
        for (let i = 0; i < cloudItems.length; i++) {
            const cl = cloudItems[i];
            cl.sprite.material.color.copy(currentCloudTint);
            cl.sprite.material.opacity = cl.baseOpacity * currentCloudOpacityScale;
        }

        starMat.opacity = THREE.MathUtils.lerp(timeFromState.starOpacity, timeToPreset.starOpacity, e);

        petalParticleMat.color.copy(timeFromState.petalColor).lerp(timeToPreset.petalColor, e);
        petalParticleMat.opacity = THREE.MathUtils.lerp(timeFromState.petalOpacity, timeToPreset.petalOpacity, e);
        petalParticleMat.size = THREE.MathUtils.lerp(timeFromState.petalSize, timeToPreset.petalSize, e);

        currentSteamColor.copy(timeFromState.steamColor).lerp(timeToPreset.steamColor, e);
        currentSteamOpacityScale = THREE.MathUtils.lerp(timeFromState.steamOpacityScale, timeToPreset.steamOpacityScale, e);
        currentButterflyOpacity = THREE.MathUtils.lerp(timeFromState.butterflyOpacity, timeToPreset.butterflyOpacity, e);

        currentScreenBaseEmissive = THREE.MathUtils.lerp(timeFromState.screenBase, timeToPreset.screenBase, e);
        currentScreenHoverEmissive = THREE.MathUtils.lerp(timeFromState.screenHover, timeToPreset.screenHover, e);
        if (!isTransitioning) {
            screenMeshes.forEach((mesh) => {
                if (mesh.material && mesh.material.emissive) {
                    mesh.material.emissiveIntensity = (hoveredObject === mesh)
                        ? currentScreenHoverEmissive
                        : currentScreenBaseEmissive;
                }
            });
        }

        if (!swappedMidEnv && e >= 0.45) {
            swappedMidEnv = true;
            if (envMaps[timeTargetKey]) {
                scene.environment = envMaps[timeTargetKey];
            }
            const targetBlend = timeToPreset.petalAdditive ? THREE.AdditiveBlending : THREE.NormalBlending;
            if (petalParticleMat.blending !== targetBlend) {
                petalParticleMat.blending = targetBlend;
                petalParticleMat.needsUpdate = true;
            }
        }
    }

    function createCoffeeSteamTexture() {
        const c = document.createElement('canvas');
        c.width = 128;
        c.height = 128;
        const ctx = c.getContext('2d');

        const lobes = [
            { x: 64, y: 66, r: 42, a: 0.42 },
            { x: 52, y: 54, r: 30, a: 0.34 },
            { x: 76, y: 56, r: 28, a: 0.30 },
            { x: 60, y: 80, r: 26, a: 0.28 },
            { x: 68, y: 42, r: 24, a: 0.24 }
        ];
        lobes.forEach((l) => {
            const g = ctx.createRadialGradient(l.x, l.y, l.r * 0.12, l.x, l.y, l.r);
            g.addColorStop(0.0, `rgba(255, 255, 255, ${l.a})`);
            g.addColorStop(0.5, `rgba(255, 255, 255, ${(l.a * 0.42).toFixed(2)})`);
            g.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
            ctx.fill();
        });

        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
    }

    function buildCoffeeSteam(origin, radius) {
        if (!origin) return;
        coffeeSteamSprites.forEach((item) => {
            if (item.sprite && item.sprite.parent) item.sprite.parent.remove(item.sprite);
            if (item.sprite && item.sprite.material) item.sprite.material.dispose();
        });
        coffeeSteamSprites = [];

        const steamTex = createCoffeeSteamTexture();
        const count = 16;
        for (let i = 0; i < count; i++) {
            const mat = new THREE.SpriteMaterial({
                map: steamTex,
                color: currentSteamColor.clone(),
                transparent: true,
                opacity: 0,
                depthWrite: false
            });
            const sprite = new THREE.Sprite(mat);
            sprite.raycast = () => {};
            dioramaGroup.add(sprite);

            coffeeSteamSprites.push({
                sprite,
                age: i / count,
                speed: 0.26 + Math.random() * 0.14,
                riseHeight: 0.68 + Math.random() * 0.37,
                baseScale: 0.14 + Math.random() * 0.10,
                maxOpacity: 0.26 + Math.random() * 0.12,
                swayFreq: 1.4 + Math.random() * 1.1,
                phase: Math.random() * Math.PI * 2,
                rotOffset: Math.random() * Math.PI * 2,
                rotSpeed: (Math.random() - 0.5) * 0.65,
                offsetX: (Math.random() - 0.5) * radius * 0.7,
                offsetZ: (Math.random() - 0.5) * radius * 0.7,
                origin: origin.clone()
            });
        }
    }

    function updateCoffeeSteam(delta, elapsed) {
        for (let i = 0; i < coffeeSteamSprites.length; i++) {
            const w = coffeeSteamSprites[i];
            w.age = (w.age + delta * w.speed) % 1;
            const a = w.age;

            const curl = 0.04 + a * 0.11;
            const driftX = w.offsetX + Math.sin(elapsed * w.swayFreq + w.phase + a * 3.1) * curl + a * 0.06;
            const driftZ = w.offsetZ + Math.cos(elapsed * w.swayFreq * 0.85 + w.phase + a * 2.6) * curl;

            w.sprite.position.set(
                w.origin.x + driftX,
                w.origin.y + a * w.riseHeight,
                w.origin.z + driftZ
            );

            const scale = w.baseScale * (0.72 + a * 1.45);
            w.sprite.scale.set(scale, scale * 1.18, 1);

            const fadeIn = a < 0.22 ? (a / 0.22) : 1.0;
            const fadeOut = Math.pow(1 - a, 1.4);
            w.sprite.material.color.copy(currentSteamColor);
            w.sprite.material.opacity = w.maxOpacity * currentSteamOpacityScale * fadeIn * fadeOut;
            w.sprite.material.rotation = w.rotOffset + elapsed * w.rotSpeed;
        }
    }

    function createMusicNoteTexture(symbol, tintHex) {
        const c = document.createElement('canvas');
        c.width = 64;
        c.height = 64;
        const ctx = c.getContext('2d');

        const glow = ctx.createRadialGradient(32, 32, 3, 32, 32, 28);
        glow.addColorStop(0.0, 'rgba(255, 255, 255, 0.38)');
        glow.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, 64, 64);

        ctx.font = 'bold 34px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = 'rgba(255, 255, 255, 0.85)';
        ctx.shadowBlur = 6;
        ctx.fillStyle = tintHex || '#fff7e8';
        ctx.fillText(symbol, 32, 34);

        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
    }

    function buildMusicNotes(origin) {
        if (!origin) return;
        musicNoteSprites.forEach((item) => {
            if (item.sprite && item.sprite.parent) item.sprite.parent.remove(item.sprite);
            if (item.sprite && item.sprite.material) item.sprite.material.dispose();
        });
        musicNoteSprites = [];

        const textures = [
            createMusicNoteTexture('♪', '#d8f7e7'),
            createMusicNoteTexture('♫', '#ffd6e6'),
            createMusicNoteTexture('♪', '#fff7e8')
        ];
        const count = 7;
        for (let i = 0; i < count; i++) {
            const mat = new THREE.SpriteMaterial({
                map: textures[i % textures.length],
                transparent: true,
                opacity: 0,
                depthWrite: false
            });
            const sprite = new THREE.Sprite(mat);
            sprite.raycast = () => {};
            dioramaGroup.add(sprite);

            musicNoteSprites.push({
                sprite,
                age: i / count,
                speed: 0.30 + Math.random() * 0.14,
                riseHeight: 0.60 + Math.random() * 0.32,
                baseScale: 0.11 + Math.random() * 0.05,
                swayAmp: 0.08 + Math.random() * 0.06,
                swayFreq: 2.0 + Math.random() * 1.1,
                phase: Math.random() * Math.PI * 2,
                offsetX: (Math.random() - 0.5) * 0.14,
                offsetZ: (Math.random() - 0.5) * 0.14,
                origin: origin.clone()
            });
        }
    }

    function updateMusicNotes(delta, elapsed) {
        const targetEnergy = isMusicPlaying ? 1 : 0;
        musicNotesEnergy += (targetEnergy - musicNotesEnergy) * Math.min(1, delta * 3.5);
        if (Math.abs(targetEnergy - musicNotesEnergy) < 0.004) {
            musicNotesEnergy = targetEnergy;
        }

        if (musicNotesEnergy <= 0.005) {
            for (let i = 0; i < musicNoteSprites.length; i++) {
                musicNoteSprites[i].sprite.material.opacity = 0;
            }
            return;
        }

        for (let i = 0; i < musicNoteSprites.length; i++) {
            const n = musicNoteSprites[i];
            n.age = (n.age + delta * n.speed) % 1;
            const a = n.age;

            n.sprite.position.set(
                n.origin.x + n.offsetX + Math.sin(elapsed * n.swayFreq + n.phase + a * 3.2) * n.swayAmp,
                n.origin.y + a * n.riseHeight,
                n.origin.z + n.offsetZ + Math.cos(elapsed * n.swayFreq * 0.85 + n.phase) * n.swayAmp * 0.7
            );

            const s = n.baseScale * (0.82 + Math.sin(a * Math.PI) * 0.38);
            n.sprite.scale.set(s, s, 1);

            const fadeIn = a < 0.2 ? (a / 0.2) : 1.0;
            const fadeOut = Math.pow(1 - a, 1.35);
            n.sprite.material.opacity = 0.88 * musicNotesEnergy * fadeIn * fadeOut;
        }
    }

    function createBurstPetalTexture(fillHex) {
        const c = document.createElement('canvas');
        c.width = 64;
        c.height = 64;
        const ctx = c.getContext('2d');

        ctx.save();
        ctx.translate(32, 32);
        ctx.rotate(-0.35);
        ctx.shadowColor = 'rgba(255, 252, 246, 0.72)';
        ctx.shadowBlur = 5;
        ctx.fillStyle = fillHex;
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.bezierCurveTo(14, -14, 15, 10, 0, 18);
        ctx.bezierCurveTo(-15, 10, -14, -14, 0, -18);
        ctx.closePath();
        ctx.fill();

        const gloss = ctx.createRadialGradient(-3, -5, 1, 0, 0, 16);
        gloss.addColorStop(0.0, 'rgba(255, 255, 255, 0.55)');
        gloss.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
        ctx.fillStyle = gloss;
        ctx.fill();
        ctx.restore();

        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
    }

    const burstPetalTextures = [
        createBurstPetalTexture('#f9b8c8'),
        createBurstPetalTexture('#fff8ea'),
        createBurstPetalTexture('#fbc4ae'),
        createBurstPetalTexture('#d4c5f2')
    ];
    const burstPetals = [];
    let burstPoolCursor = 0;
    const BURST_PETAL_POOL_SIZE = 64;
    for (let i = 0; i < BURST_PETAL_POOL_SIZE; i++) {
        const mat = new THREE.SpriteMaterial({
            map: burstPetalTextures[i % burstPetalTextures.length],
            transparent: true,
            opacity: 0,
            depthWrite: false
        });
        const sprite = new THREE.Sprite(mat);
        sprite.visible = false;
        sprite.raycast = () => {};
        dioramaGroup.add(sprite);

        burstPetals.push({
            sprite,
            active: false,
            life: 0,
            maxLife: 2.0,
            x: 0,
            y: 0,
            z: 0,
            vx: 0,
            vy: 0,
            vz: 0,
            baseScale: 0.15,
            flutterFreq: 4.0,
            phase: 0,
            rotOffset: 0,
            rotSpeed: 0
        });
    }

    const WIND_GUST_DURATION = 1.65;
    let gustActive = false;

    function triggerWindBurst(worldPoint) {
        if (!worldPoint) return;

        grassUniforms.uGustCenter.value.set(worldPoint.x, worldPoint.z);
        grassUniforms.uGustAge.value = 0;
        grassUniforms.uGustStrength.value = 1.0;
        gustActive = true;

        for (let i = 0; i < butterflies.length; i++) {
            const b = butterflies[i];
            if (Math.hypot(b.prevPos.x - worldPoint.x, b.prevPos.z - worldPoint.z) < 5.0) {
                b.gustLift = Math.min(1.4, b.gustLift + 0.65);
            }
        }

        const baseY = Math.max(0.12, worldPoint.y + 0.14);
        for (let i = 0; i < 20; i++) {
            const p = burstPetals[burstPoolCursor];
            burstPoolCursor = (burstPoolCursor + 1) % BURST_PETAL_POOL_SIZE;

            const ang = (i / 20) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
            const radialOff = 0.08 + Math.random() * 0.35;
            const speedOut = 0.8 + Math.random() * 1.6;
            const swirl = (Math.random() - 0.5) * 0.85;

            p.active = true;
            p.life = 0;
            p.maxLife = 1.6 + Math.random() * 0.9;
            p.x = worldPoint.x + Math.cos(ang) * radialOff;
            p.y = baseY + Math.random() * 0.22;
            p.z = worldPoint.z + Math.sin(ang) * radialOff;
            p.vx = Math.cos(ang) * speedOut - Math.sin(ang) * swirl;
            p.vy = 1.3 + Math.random() * 1.4;
            p.vz = Math.sin(ang) * speedOut + Math.cos(ang) * swirl;
            p.baseScale = 0.11 + Math.random() * 0.10;
            p.flutterFreq = 3.2 + Math.random() * 2.4;
            p.phase = Math.random() * Math.PI * 2;
            p.rotOffset = Math.random() * Math.PI * 2;
            p.rotSpeed = (Math.random() - 0.5) * 3.8;

            p.sprite.position.set(p.x, p.y, p.z);
            p.sprite.scale.set(p.baseScale, p.baseScale, 1);
            p.sprite.material.opacity = 0;
            p.sprite.visible = true;
        }
    }

    function updateWindBurst(delta, elapsed) {
        if (gustActive) {
            grassUniforms.uGustAge.value += delta;
            const p = Math.min(1, grassUniforms.uGustAge.value / WIND_GUST_DURATION);
            grassUniforms.uGustStrength.value = Math.pow(1 - p, 1.5);
            if (p >= 1) {
                gustActive = false;
                grassUniforms.uGustStrength.value = 0;
            }
        }

        const drag = Math.exp(-delta * 1.45);
        for (let i = 0; i < burstPetals.length; i++) {
            const p = burstPetals[i];
            if (!p.active) continue;

            p.life += delta;
            if (p.life >= p.maxLife) {
                p.active = false;
                p.sprite.visible = false;
                p.sprite.material.opacity = 0;
                continue;
            }

            p.vx *= drag;
            p.vz *= drag;
            p.vy = Math.max(-0.38, p.vy * drag - delta * 0.52);

            const flutterX = Math.sin(elapsed * p.flutterFreq + p.phase) * 0.42;
            const flutterZ = Math.cos(elapsed * p.flutterFreq * 0.85 + p.phase) * 0.36;
            p.x += (p.vx + flutterX + 0.18) * delta;
            p.y = Math.max(0.06, p.y + p.vy * delta);
            p.z += (p.vz + flutterZ) * delta;

            const norm = p.life / p.maxLife;
            const fadeIn = norm < 0.14 ? (norm / 0.14) : 1.0;
            const fadeOut = norm > 0.55 ? (1 - (norm - 0.55) / 0.45) : 1.0;
            const s = p.baseScale * (0.85 + Math.sin(norm * Math.PI) * 0.25);

            p.sprite.position.set(p.x, p.y, p.z);
            p.sprite.scale.set(s, s, 1);
            p.sprite.material.opacity = 0.90 * fadeIn * Math.max(0, fadeOut);
            p.sprite.material.rotation = p.rotOffset + p.life * p.rotSpeed;
        }
    }

    // 2E. Pastel 3D Butterflies (Pagi & Sore) & Night Shooting Stars (Malam)
    function createButterflyWingTexture(primaryHex, accentHex) {
        const c = document.createElement('canvas');
        c.width = 128;
        c.height = 128;
        const ctx = c.getContext('2d');

        // Upper forewing extending rightward from x = 4 (body hinge) toward +Y(top = front +Z)
        const foreGrad = ctx.createRadialGradient(26, 48, 4, 62, 42, 64);
        foreGrad.addColorStop(0.0, accentHex);
        foreGrad.addColorStop(0.58, primaryHex);
        foreGrad.addColorStop(1.0, 'rgba(255, 252, 248, 0.92)');

        ctx.fillStyle = foreGrad;
        ctx.beginPath();
        ctx.moveTo(4, 58);
        ctx.bezierCurveTo(22, 14, 96, 4, 116, 28);
        ctx.bezierCurveTo(124, 48, 92, 68, 4, 64);
        ctx.closePath();
        ctx.fill();

        // Lower hindwing extending downward-right
        const hindGrad = ctx.createRadialGradient(20, 74, 3, 48, 86, 52);
        hindGrad.addColorStop(0.0, primaryHex);
        hindGrad.addColorStop(0.7, accentHex);
        hindGrad.addColorStop(1.0, 'rgba(255, 250, 244, 0.88)');

        ctx.fillStyle = hindGrad;
        ctx.beginPath();
        ctx.moveTo(4, 64);
        ctx.bezierCurveTo(68, 62, 102, 86, 78, 114);
        ctx.bezierCurveTo(50, 126, 12, 102, 4, 72);
        ctx.closePath();
        ctx.fill();

        // Delicate luminous shimmer spots & wing border accent
        ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
        ctx.beginPath();
        ctx.arc(76, 36, 9, 0, Math.PI * 2);
        ctx.arc(92, 44, 5, 0, Math.PI * 2);
        ctx.arc(54, 92, 7, 0, Math.PI * 2);
        ctx.fill();

        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
    }

    const butterflyBodyGeo = new THREE.CylinderGeometry(0.012, 0.008, 0.16, 6);
    butterflyBodyGeo.rotateX(Math.PI / 2);
    const butterflyWingGeo = new THREE.PlaneGeometry(0.24, 0.24);
    butterflyWingGeo.rotateX(Math.PI / 2);

    function createButterflyRig(primaryHex, accentHex, scale) {
        const group = new THREE.Group();
        group.scale.setScalar(scale || 1.0);

        const bodyMat = new THREE.MeshBasicMaterial({
            color: 0x4b4248,
            transparent: true,
            opacity: 0.92,
            depthWrite: false
        });
        const body = new THREE.Mesh(butterflyBodyGeo, bodyMat);
        body.castShadow = false;
        body.raycast = () => {};
        group.add(body);

        const wingTex = createButterflyWingTexture(primaryHex, accentHex);
        const wingMat = new THREE.MeshStandardMaterial({
            map: wingTex,
            transparent: true,
            opacity: 0.92,
            side: THREE.DoubleSide,
            roughness: 0.55,
            metalness: 0.0,
            emissive: new THREE.Color(primaryHex),
            emissiveIntensity: 0.22,
            depthWrite: false
        });

        const rightWingPivot = new THREE.Group();
        const rightWing = new THREE.Mesh(butterflyWingGeo, wingMat);
        rightWing.position.set(0.12, 0, 0);
        rightWing.castShadow = false;
        rightWing.raycast = () => {};
        rightWingPivot.add(rightWing);
        group.add(rightWingPivot);

        const leftWingPivot = new THREE.Group();
        const leftWing = new THREE.Mesh(butterflyWingGeo, wingMat);
        leftWing.position.set(-0.12, 0, 0);
        leftWing.scale.x = -1;
        leftWing.castShadow = false;
        leftWing.raycast = () => {};
        leftWingPivot.add(leftWing);
        group.add(leftWingPivot);

        dioramaGroup.add(group);
        return { group, leftWingPivot, rightWingPivot, bodyMat, wingMat };
    }

    const BUTTERFLY_CONFIGS = [
        { primary: '#fff7e6', accent: '#f8c6a0', scale: 1.05, baseRadius: 3.6, baseY: 1.45, speed: 0.25 },
        { primary: '#f9b8cf', accent: '#fff4f7', scale: 1.16, baseRadius: 4.9, baseY: 2.15, speed: 0.21 },
        { primary: '#aedcf7', accent: '#eef8ff', scale: 0.98, baseRadius: 6.1, baseY: 1.80, speed: 0.24 },
        { primary: '#d5c2f2', accent: '#fad4e4', scale: 1.12, baseRadius: 7.4, baseY: 2.75, speed: 0.17 },
        { primary: '#fef0a8', accent: '#fff9dc', scale: 1.02, baseRadius: 4.3, baseY: 3.05, speed: 0.22 }
    ];

    const butterflies = BUTTERFLY_CONFIGS.map((cfg, idx) => {
        const rig = createButterflyRig(cfg.primary, cfg.accent, cfg.scale);
        const startAngle = (idx / BUTTERFLY_CONFIGS.length) * Math.PI * 2 + 0.4;
        const startX = Math.cos(startAngle) * cfg.baseRadius;
        const startZ = Math.sin(startAngle) * cfg.baseRadius;
        rig.group.position.set(startX, cfg.baseY, startZ);

        return {
            group: rig.group,
            leftWingPivot: rig.leftWingPivot,
            rightWingPivot: rig.rightWingPivot,
            bodyMat: rig.bodyMat,
            wingMat: rig.wingMat,
            baseRadius: cfg.baseRadius,
            angle: startAngle,
            angularSpeed: cfg.speed * (idx % 2 === 0 ? 1 : -1),
            radialAmp: 0.55 + Math.random() * 0.55,
            radialFreq: 1.1 + Math.random() * 0.6,
            baseY: cfg.baseY,
            bobAmp: 0.24 + Math.random() * 0.18,
            bobFreq: 1.7 + Math.random() * 0.8,
            flapSpeed: 9.5 + Math.random() * 3.5,
            phase: Math.random() * Math.PI * 2,
            gustLift: 0,
            prevPos: new THREE.Vector3(startX, cfg.baseY, startZ)
        };
    });

    function updateButterflies(delta, elapsed) {
        if (currentButterflyOpacity <= 0.01) {
            for (let i = 0; i < butterflies.length; i++) {
                butterflies[i].group.visible = false;
            }
            return;
        }

        const fadeUp = (1 - currentButterflyOpacity) * 1.4;
        const wingMatOpacity = 0.92 * currentButterflyOpacity;

        for (let i = 0; i < butterflies.length; i++) {
            const b = butterflies[i];
            b.group.visible = true;
            b.gustLift *= Math.exp(-delta * 1.6);

            b.angle += b.angularSpeed * delta;
            const r = b.baseRadius + Math.sin(elapsed * b.radialFreq + b.phase) * b.radialAmp;
            const nx = Math.cos(b.angle) * r;
            const nz = Math.sin(b.angle) * r;
            const ny = b.baseY + Math.sin(elapsed * b.bobFreq + b.phase) * b.bobAmp + b.gustLift + fadeUp;

            const dx = nx - b.prevPos.x;
            const dz = nz - b.prevPos.z;
            const dy = ny - b.prevPos.y;
            b.group.position.set(nx, ny, nz);

            if (dx * dx + dz * dz > 1e-7) {
                const targetYaw = Math.atan2(dx, dz);
                const yawDiff = Math.atan2(Math.sin(targetYaw - b.group.rotation.y), Math.cos(targetYaw - b.group.rotation.y));
                b.group.rotation.y += yawDiff * Math.min(1, delta * 8.0);
            }
            b.group.rotation.x = THREE.MathUtils.clamp(-dy * 1.8, -0.35, 0.35);
            b.group.rotation.z = Math.sin(elapsed * 2.2 + b.phase) * 0.14;
            b.prevPos.set(nx, ny, nz);

            const flapBoost = b.gustLift > 0.05 ? (1 + b.gustLift * 0.45) : 1.0;
            const flap = 0.22 + Math.sin(elapsed * b.flapSpeed * flapBoost + b.phase) * 0.88;
            b.rightWingPivot.rotation.z = flap;
            b.leftWingPivot.rotation.z = -flap;

            b.bodyMat.opacity = wingMatOpacity;
            b.wingMat.opacity = wingMatOpacity;
        }
    }

    function createShootingStarTailTexture() {
        const c = document.createElement('canvas');
        c.width = 256;
        c.height = 32;
        const ctx = c.getContext('2d');

        const hGrad = ctx.createLinearGradient(0, 0, 256, 0);
        hGrad.addColorStop(0.0, 'rgba(180, 218, 255, 0.0)');
        hGrad.addColorStop(0.45, 'rgba(205, 232, 255, 0.28)');
        hGrad.addColorStop(0.84, 'rgba(242, 250, 255, 0.82)');
        hGrad.addColorStop(1.0, 'rgba(255, 255, 255, 1.0)');
        ctx.fillStyle = hGrad;
        ctx.fillRect(0, 0, 256, 32);

        ctx.globalCompositeOperation = 'destination-in';
        const vGrad = ctx.createLinearGradient(0, 0, 0, 32);
        vGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.0)');
        vGrad.addColorStop(0.5, 'rgba(255, 255, 255, 1.0)');
        vGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
        ctx.fillStyle = vGrad;
        ctx.fillRect(0, 0, 256, 32);

        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
    }

    function createStarFlareTexture() {
        const c = document.createElement('canvas');
        c.width = 64;
        c.height = 64;
        const ctx = c.getContext('2d');

        const glow = ctx.createRadialGradient(32, 32, 1, 32, 32, 28);
        glow.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
        glow.addColorStop(0.28, 'rgba(225, 242, 255, 0.72)');
        glow.addColorStop(1.0, 'rgba(180, 215, 255, 0.0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, 64, 64);

        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.beginPath();
        ctx.ellipse(32, 32, 22, 2.2, 0, 0, Math.PI * 2);
        ctx.ellipse(32, 32, 2.2, 22, 0, 0, Math.PI * 2);
        ctx.fill();

        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
    }

    const shootingTailGeo = new THREE.PlaneGeometry(1, 0.34);
    shootingTailGeo.translate(-0.5, 0, 0);
    const shootingTailTex = createShootingStarTailTexture();
    const shootingFlareTex = createStarFlareTexture();

    const shootingStars = [];
    for (let i = 0; i < 2; i++) {
        const tailMat = new THREE.MeshBasicMaterial({
            map: shootingTailTex,
            transparent: true,
            opacity: 0,
            depthWrite: false,
            fog: false,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide
        });
        const tailMesh = new THREE.Mesh(shootingTailGeo, tailMat);
        tailMesh.visible = false;
        tailMesh.raycast = () => {};
        scene.add(tailMesh);

        const headMat = new THREE.SpriteMaterial({
            map: shootingFlareTex,
            color: 0xffffff,
            transparent: true,
            opacity: 0,
            depthWrite: false,
            fog: false,
            blending: THREE.AdditiveBlending
        });
        const headSprite = new THREE.Sprite(headMat);
        headSprite.visible = false;
        headSprite.raycast = () => {};
        scene.add(headSprite);

        shootingStars.push({
            tailMesh,
            headSprite,
            active: false,
            life: 0,
            duration: 1.0,
            tailLen: 9.0,
            startPos: new THREE.Vector3(),
            endPos: new THREE.Vector3()
        });
    }

    const tmpCamDir = new THREE.Vector3();
    const tmpStarDir = new THREE.Vector3();
    const tmpToCam = new THREE.Vector3();
    const tmpRibbonSide = new THREE.Vector3();
    const tmpStarUp = new THREE.Vector3();
    const tmpHeadPos = new THREE.Vector3();
    const tmpRotMat = new THREE.Matrix4();

    function spawnShootingStar() {
        let slot = null;
        for (let i = 0; i < shootingStars.length; i++) {
            if (!shootingStars[i].active) {
                slot = shootingStars[i];
                break;
            }
        }
        if (!slot) return;

        camera.getWorldDirection(tmpCamDir);
        const camAzimuth = Math.atan2(tmpCamDir.z, tmpCamDir.x);
        const startAzimuth = camAzimuth + (Math.random() - 0.5) * 1.65;
        const sideSign = Math.random() < 0.5 ? 1 : -1;
        const endAzimuth = startAzimuth + sideSign * (0.35 + Math.random() * 0.22);

        const skyR = 78;
        const startY = 24 + Math.random() * 26;
        const endY = startY - (14 + Math.random() * 10);

        const startHorizR = Math.sqrt(Math.max(100, skyR * skyR - startY * startY));
        const endHorizR = Math.sqrt(Math.max(100, skyR * skyR - endY * endY));

        slot.startPos.set(
            Math.cos(startAzimuth) * startHorizR,
            startY,
            Math.sin(startAzimuth) * startHorizR
        );
        slot.endPos.set(
            Math.cos(endAzimuth) * endHorizR,
            endY,
            Math.sin(endAzimuth) * endHorizR
        );

        slot.active = true;
        slot.life = 0;
        slot.duration = 0.85 + Math.random() * 0.40;
        slot.tailLen = 7.5 + Math.random() * 4.0;
        slot.tailMesh.visible = true;
        slot.headSprite.visible = true;
        slot.tailMesh.material.opacity = 0;
        slot.headSprite.material.opacity = 0;
    }

    function updateShootingStars(delta) {
        if (starMat.opacity > 0.55) {
            nextShootingStarTimer -= delta;
            if (nextShootingStarTimer <= 0) {
                spawnShootingStar();
                nextShootingStarTimer = 3.8 + Math.random() * 4.2;
            }
        }

        for (let i = 0; i < shootingStars.length; i++) {
            const s = shootingStars[i];
            if (!s.active) continue;

            s.life += delta;
            if (s.life >= s.duration) {
                s.active = false;
                s.tailMesh.visible = false;
                s.headSprite.visible = false;
                s.tailMesh.material.opacity = 0;
                s.headSprite.material.opacity = 0;
                continue;
            }

            const p = s.life / s.duration;
            const ease = 1 - Math.pow(1 - p, 2);
            tmpHeadPos.lerpVectors(s.startPos, s.endPos, ease);

            tmpStarDir.subVectors(s.endPos, s.startPos).normalize();
            tmpToCam.subVectors(camera.position, tmpHeadPos).normalize();
            tmpRibbonSide.crossVectors(tmpToCam, tmpStarDir);
            if (tmpRibbonSide.lengthSq() < 1e-6) {
                tmpRibbonSide.set(0, 1, 0);
            } else {
                tmpRibbonSide.normalize();
            }
            tmpStarUp.crossVectors(tmpStarDir, tmpRibbonSide).normalize();
            tmpRotMat.makeBasis(tmpStarDir, tmpRibbonSide, tmpStarUp);

            const lenFactor = 0.35 + 0.65 * Math.min(1, p * 3.0);
            s.tailMesh.position.copy(tmpHeadPos);
            s.tailMesh.quaternion.setFromRotationMatrix(tmpRotMat);
            s.tailMesh.scale.set(s.tailLen * lenFactor, 1, 1);

            const fadeIn = p < 0.15 ? (p / 0.15) : 1.0;
            const fadeOut = p > 0.60 ? (1 - (p - 0.60) / 0.40) : 1.0;
            const nightVis = THREE.MathUtils.clamp((starMat.opacity - 0.35) / 0.45, 0, 1);
            const alpha = Math.max(0, fadeIn * fadeOut * nightVis);

            s.tailMesh.material.opacity = alpha * 0.92;
            s.headSprite.position.copy(tmpHeadPos);
            const headSize = 1.45 * (0.7 + 0.3 * fadeIn);
            s.headSprite.scale.set(headSize, headSize, 1);
            s.headSprite.material.opacity = alpha;
        }
    }

    // ============================================
    // 3. GEOMETRY HELPERS: AUTO SMOOTH & PLANAR UVS
    // ============================================
    function applyAutoSmoothNormals(geometry, creaseAngleDeg) {
        const nonIndexed = geometry.index ? geometry.toNonIndexed() : geometry.clone();
        const pos = nonIndexed.attributes.position;
        if (!pos) return geometry;

        const vertCount = pos.count;
        const triCount = Math.floor(vertCount / 3);
        const cosThreshold = Math.cos(THREE.MathUtils.degToRad(creaseAngleDeg || 35));

        const faceNormals = new Array(triCount);
        const vertexToTris = new Map();

        const pA = new THREE.Vector3();
        const pB = new THREE.Vector3();
        const pC = new THREE.Vector3();
        const cb = new THREE.Vector3();
        const ab = new THREE.Vector3();

        for (let t = 0; t < triCount; t++) {
            const i0 = t * 3;
            const i1 = i0 + 1;
            const i2 = i0 + 2;

            pA.fromBufferAttribute(pos, i0);
            pB.fromBufferAttribute(pos, i1);
            pC.fromBufferAttribute(pos, i2);

            cb.subVectors(pC, pB);
            ab.subVectors(pA, pB);
            cb.cross(ab);
            if (cb.lengthSq() > 1e-12) cb.normalize();

            faceNormals[t] = cb.clone();

            for (let k = 0; k < 3; k++) {
                const vi = i0 + k;
                const key = `${Math.round(pos.getX(vi) * 10000)}_${Math.round(pos.getY(vi) * 10000)}_${Math.round(pos.getZ(vi) * 10000)}`;
                let list = vertexToTris.get(key);
                if (!list) {
                    list = [];
                    vertexToTris.set(key, list);
                }
                list.push(t);
            }
        }

        const newNormals = new Float32Array(vertCount * 3);
        const accum = new THREE.Vector3();

        for (let t = 0; t < triCount; t++) {
            const fn = faceNormals[t];
            for (let k = 0; k < 3; k++) {
                const vi = t * 3 + k;
                const key = `${Math.round(pos.getX(vi) * 10000)}_${Math.round(pos.getY(vi) * 10000)}_${Math.round(pos.getZ(vi) * 10000)}`;
                const adjTris = vertexToTris.get(key) || [t];

                accum.set(0, 0, 0);
                for (let j = 0; j < adjTris.length; j++) {
                    const adjN = faceNormals[adjTris[j]];
                    if (fn.dot(adjN) >= cosThreshold) {
                        accum.add(adjN);
                    }
                }
                if (accum.lengthSq() > 1e-12) {
                    accum.normalize();
                } else {
                    accum.copy(fn);
                }

                newNormals[vi * 3] = accum.x;
                newNormals[vi * 3 + 1] = accum.y;
                newNormals[vi * 3 + 2] = accum.z;
            }
        }

        nonIndexed.setAttribute('normal', new THREE.BufferAttribute(newNormals, 3));
        return nonIndexed;
    }

    function computeWorldPlanarScreenUVs(mesh) {
        mesh.updateMatrixWorld(true);
        const geom = mesh.geometry;
        const posAttr = geom.attributes.position;
        if (!posAttr) return;

        const avgNormal = new THREE.Vector3();
        const v0 = new THREE.Vector3();
        const v1 = new THREE.Vector3();
        const v2 = new THREE.Vector3();
        const e1 = new THREE.Vector3();
        const e2 = new THREE.Vector3();
        const crossN = new THREE.Vector3();

        const indexAttr = geom.index;
        const count = indexAttr ? indexAttr.count : posAttr.count;

        for (let i = 0; i + 2 < count; i += 3) {
            const a = indexAttr ? indexAttr.getX(i) : i;
            const b = indexAttr ? indexAttr.getX(i + 1) : i + 1;
            const c = indexAttr ? indexAttr.getX(i + 2) : i + 2;

            v0.fromBufferAttribute(posAttr, a).applyMatrix4(mesh.matrixWorld);
            v1.fromBufferAttribute(posAttr, b).applyMatrix4(mesh.matrixWorld);
            v2.fromBufferAttribute(posAttr, c).applyMatrix4(mesh.matrixWorld);

            e1.subVectors(v1, v0);
            e2.subVectors(v2, v0);
            crossN.crossVectors(e1, e2);
            avgNormal.add(crossN);
        }

        if (avgNormal.lengthSq() < 1e-10) {
            avgNormal.set(0, 0, 1);
        } else {
            avgNormal.normalize();
        }

        // Ensure outward normal points generally towards +Z (towards camera)
        if (avgNormal.z < 0) {
            avgNormal.negate();
        }
        mesh.userData = mesh.userData || {};
        mesh.userData.screenNormal = avgNormal.clone();

        const worldUp = new THREE.Vector3(0, 1, 0);
        const screenRight = new THREE.Vector3().crossVectors(worldUp, avgNormal);
        if (screenRight.lengthSq() < 1e-6) {
            screenRight.set(1, 0, 0);
        } else {
            screenRight.normalize();
        }
        const screenUp = new THREE.Vector3().crossVectors(avgNormal, screenRight).normalize();

        const uVals = new Float32Array(posAttr.count);
        const vVals = new Float32Array(posAttr.count);
        let minU = Infinity, maxU = -Infinity;
        let minV = Infinity, maxV = -Infinity;

        for (let i = 0; i < posAttr.count; i++) {
            v0.fromBufferAttribute(posAttr, i).applyMatrix4(mesh.matrixWorld);
            const u = v0.dot(screenRight);
            const v = v0.dot(screenUp);
            uVals[i] = u;
            vVals[i] = v;
            if (u < minU) minU = u;
            if (u > maxU) maxU = u;
            if (v < minV) minV = v;
            if (v > maxV) maxV = v;
        }

        const spanU = Math.max(maxU - minU, 1e-5);
        const spanV = Math.max(maxV - minV, 1e-5);

        const uvArray = new Float32Array(posAttr.count * 2);
        for (let i = 0; i < posAttr.count; i++) {
            uvArray[i * 2] = (uVals[i] - minU) / spanU;
            uvArray[i * 2 + 1] = (vVals[i] - minV) / spanV;
        }

        geom.setAttribute('uv', new THREE.BufferAttribute(uvArray, 2));
        geom.attributes.uv.needsUpdate = true;
    }

    // ============================================
    // 4. DEDICATED PORTFOLIO & PROJECTS DISPLAY SCREENS
    // ============================================
    const UI_COLORS = {
        bg: '#F7F5EF',
        slate: '#223632',
        accentSage: '#6C9174',
        quoteGray: '#7D8881',
        white: '#FFFDF9',
        text: '#17201E',
        muted: '#5D6B66'
    };
    const UI_FONT = 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    const SCREEN_BASE_EMISSIVE = 0.28;
    const SCREEN_HOVER_EMISSIVE = 0.45;
    const SCREEN_CLICK_EMISSIVE = 0.65;

    function drawRoundedRect(ctx, x, y, w, h, r) {
        const radius = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + w - radius, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
        ctx.lineTo(x + w, y + h - radius);
        ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
        ctx.lineTo(x + radius, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
    }

    function drawImageCover(ctx, img, x, y, w, h, radius) {
        ctx.save();
        drawRoundedRect(ctx, x, y, w, h, radius || 0);
        ctx.clip();
        if (img && img.complete && img.naturalWidth > 0) {
            const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
            const dw = img.naturalWidth * scale;
            const dh = img.naturalHeight * scale;
            ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
        } else {
            const grad = ctx.createLinearGradient(x, y, x + w, y + h);
            grad.addColorStop(0, '#25353B');
            grad.addColorStop(1, '#10221c');
            ctx.fillStyle = grad;
            ctx.fillRect(x, y, w, h);
        }
        ctx.restore();
    }

    function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
        const words = text.split(' ');
        let line = '';
        let lineCount = 0;
        for (let i = 0; i < words.length; i++) {
            const testLine = line ? line + ' ' + words[i] : words[i];
            if (ctx.measureText(testLine).width > maxWidth && line) {
                lineCount++;
                if (maxLines && lineCount >= maxLines) {
                    let truncated = line;
                    while (truncated.length > 3 && ctx.measureText(truncated + '...').width > maxWidth) {
                        truncated = truncated.slice(0, -1);
                    }
                    ctx.fillText(truncated.trimEnd() + '...', x, y);
                    return y + lineHeight;
                }
                ctx.fillText(line, x, y);
                line = words[i];
                y += lineHeight;
            } else {
                line = testLine;
            }
        }
        if (line) {
            ctx.fillText(line, x, y);
        }
        return y + lineHeight;
    }

    function drawBrowserBar(ctx, w, urlText) {
        ctx.fillStyle = '#ECE8DF';
        ctx.fillRect(0, 0, w, 28);
        ctx.fillStyle = '#DDD8CC';
        ctx.fillRect(0, 27, w, 1);

        const dots = ['#FF5F56', '#FFBD2E', '#27C93F'];
        dots.forEach((col, i) => {
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.arc(18 + i * 14, 14, 4, 0, Math.PI * 2);
            ctx.fill();
        });

        const pillW = Math.round(w * 0.42);
        const pillX = Math.round((w - pillW) / 2);
        drawRoundedRect(ctx, pillX, 5, pillW, 18, 9);
        ctx.fillStyle = '#FFFDF9';
        ctx.fill();
        ctx.strokeStyle = '#DDD8CC';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = UI_COLORS.muted;
        ctx.font = `500 10.5px ${UI_FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(urlText, w / 2, 14.5);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
    }

    function drawHoverBadge(ctx, w, h, text) {
        ctx.save();
        ctx.strokeStyle = 'rgba(244, 156, 184, 0.78)';
        ctx.lineWidth = 4;
        ctx.strokeRect(2, 30, w - 4, h - 32);

        ctx.font = `600 13px ${UI_FONT}`;
        const labelW = ctx.measureText(text).width + 44;
        const bx = 24;
        const by = h - 46;
        drawRoundedRect(ctx, bx, by, labelW, 30, 15);
        ctx.fillStyle = 'rgba(37, 53, 59, 0.92)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(244, 156, 184, 0.72)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.fillStyle = '#f49cb8';
        ctx.beginPath();
        ctx.arc(bx + 16, by + 15, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#FFFFFF';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, bx + 28, by + 15.5);
        ctx.restore();
    }

    function drawNavIcon(ctx, type, cx, cy, alpha) {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#FFFFFF';
        ctx.translate(cx, cy);

        if (type === 'user') {
            ctx.beginPath();
            ctx.arc(0, -6.5, 5.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(-10, 11);
            ctx.quadraticCurveTo(-10, 2, 0, 2);
            ctx.quadraticCurveTo(10, 2, 10, 11);
            ctx.closePath();
            ctx.fill();
        } else if (type === 'home') {
            ctx.beginPath();
            ctx.moveTo(0, -11);
            ctx.lineTo(12, -1);
            ctx.lineTo(8.5, -1);
            ctx.lineTo(8.5, 10);
            ctx.lineTo(2.5, 10);
            ctx.lineTo(2.5, 2.5);
            ctx.lineTo(-2.5, 2.5);
            ctx.lineTo(-2.5, 10);
            ctx.lineTo(-8.5, 10);
            ctx.lineTo(-8.5, -1);
            ctx.lineTo(-12, -1);
            ctx.closePath();
            ctx.fill();
        } else if (type === 'folder') {
            drawRoundedRect(ctx, -11, -8, 22, 17, 2.5);
            ctx.fill();
            ctx.beginPath();
            ctx.moveTo(-11, -6);
            ctx.lineTo(-11, -10.5);
            ctx.lineTo(-2, -10.5);
            ctx.lineTo(1, -7);
            ctx.closePath();
            ctx.fill();
        } else if (type === 'mail') {
            drawRoundedRect(ctx, -11, -8, 22, 16, 2.5);
            ctx.fill();
            ctx.strokeStyle = UI_COLORS.slate;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-10, -5);
            ctx.lineTo(0, 2);
            ctx.lineTo(10, -5);
            ctx.stroke();
        }

        ctx.restore();
    }

    // High-resolution 1280x560 canvas for LayarMonitor (index.html Home)
    const monitorCanvas = document.createElement('canvas');
    monitorCanvas.width = 1280;
    monitorCanvas.height = 560;
    const mCtx = monitorCanvas.getContext('2d');

    function drawMonitorScreen(ctx, isHovered) {
        const w = 1280, h = 560;
        ctx.fillStyle = UI_COLORS.bg;
        ctx.fillRect(0, 0, w, h);

        drawBrowserBar(ctx, w, 'farreldio.my.id');

        const heroX = 76;

        // Subtitle
        ctx.fillStyle = UI_COLORS.slate;
        ctx.font = `500 18px ${UI_FONT}`;
        ctx.fillText('FARREL DIO IMANSYAH', heroX, 148);

        // Hero Heading + Dual Underline Bars
        ctx.font = `700 72px ${UI_FONT}`;
        const word1 = 'Creative';
        const word2 = 'Technologist';
        const wWord1 = ctx.measureText(word1).width;
        const wSpace = ctx.measureText(' ').width;
        const wWord2 = ctx.measureText(word2).width;

        ctx.fillStyle = UI_COLORS.text;
        ctx.fillText(word1 + ' ' + word2, heroX, 224);

        ctx.fillStyle = UI_COLORS.slate;
        drawRoundedRect(ctx, heroX, 238, wWord1 * 0.72, 7, 3.5);
        ctx.fill();

        const techUnderlineW = wWord2 * 0.44;
        const techRightX = heroX + wWord1 + wSpace + wWord2;
        ctx.fillStyle = UI_COLORS.accentSage;
        drawRoundedRect(ctx, techRightX - techUnderlineW, 238, techUnderlineW, 7, 3.5);
        ctx.fill();

        // Quote Box
        ctx.fillStyle = UI_COLORS.quoteGray;
        ctx.fillRect(heroX, 282, 7, 10);
        ctx.fillRect(heroX + 10, 282, 7, 10);
        ctx.beginPath();
        ctx.moveTo(heroX, 282);
        ctx.lineTo(heroX + 6, 274);
        ctx.lineTo(heroX + 7, 282);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(heroX + 10, 282);
        ctx.lineTo(heroX + 16, 274);
        ctx.lineTo(heroX + 17, 282);
        ctx.fill();
        ctx.fillRect(heroX + 8, 297, 2, 62);

        ctx.fillStyle = '#111111';
        ctx.font = `400 19.5px ${UI_FONT}`;
        wrapText(
            ctx,
            "Hi, I'm Farrel — a Multimedia Engineering Technology student at PENS exploring the intersection of technology, software development, and visual creativity.",
            heroX + 34,
            297,
            720,
            28,
            3
        );

        // Action Buttons
        drawRoundedRect(ctx, heroX, 398, 158, 42, 6);
        ctx.fillStyle = UI_COLORS.slate;
        ctx.fill();
        ctx.fillStyle = UI_COLORS.white;
        ctx.font = `500 15.5px ${UI_FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Download CV', heroX + 79, 419.5);

        drawRoundedRect(ctx, heroX + 182, 398, 146, 42, 6);
        ctx.strokeStyle = UI_COLORS.slate;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = UI_COLORS.slate;
        ctx.fillText('Contact Me', heroX + 182 + 73, 419.5);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';

        // Right-side Circular Wheel Navigation
        const wheelCx = 1465;
        const wheelCy = 298;
        const wheelR = 395;
        const innerR = 266;
        const trackR = 334;

        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 28, w, h - 28);
        ctx.clip();

        ctx.fillStyle = UI_COLORS.slate;
        ctx.beginPath();
        ctx.arc(wheelCx, wheelCy, wheelR, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(wheelCx, wheelCy, innerR, 0, Math.PI * 2);
        ctx.stroke();

        // Active indicator ring at 9 o'clock (Home)
        ctx.strokeStyle = isHovered ? '#f49cb8' : '#FFFFFF';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(wheelCx - trackR, wheelCy, 42, 0, Math.PI * 2);
        ctx.stroke();

        const navTypes = ['user', 'home', 'folder', 'mail'];
        navTypes.forEach((type, idx) => {
            const offset = idx - 1; // Home (idx 1) is centered at 0 deg
            const rad = (-offset * 20.5 * Math.PI) / 180;
            const ix = wheelCx - trackR * Math.cos(rad);
            const iy = wheelCy - trackR * Math.sin(rad);
            drawNavIcon(ctx, type, ix, iy, idx === 1 ? 1.0 : 0.55);
        });

        ctx.restore();

        if (isHovered) {
            drawHoverBadge(ctx, w, h, 'Klik untuk masuk ke Home ->');
        }
    }

    // High-resolution 1024x640 canvas for LayarLaptop (projects.html)
    const laptopCanvas = document.createElement('canvas');
    laptopCanvas.width = 1024;
    laptopCanvas.height = 640;
    const lCtx = laptopCanvas.getContext('2d');

    // Preload real project thumbnails
    const thumbs = {};
    const thumbSources = {
        petangan: 'Asset/thumbs/petangan-wilangan.jpg',
        simpuyer: 'Asset/Simpuyer/1.jpg',
        fiesta: 'Asset/thumbs/immersive-fiesta.jpg',
        topeng: 'Asset/thumbs/tari-topeng-kembar.jpg'
    };

    function drawLaptopScreen(ctx, isHovered) {
        const w = 1024, h = 640;
        ctx.fillStyle = UI_COLORS.bg;
        ctx.fillRect(0, 0, w, h);

        drawBrowserBar(ctx, w, 'farreldio.my.id/projects.html');

        // Sticky Detail Nav
        ctx.fillStyle = 'rgba(247, 245, 239, 0.96)';
        ctx.fillRect(0, 28, w, 36);
        ctx.fillStyle = 'rgba(34, 54, 50, 0.08)';
        ctx.fillRect(0, 63, w, 1);

        ctx.fillStyle = UI_COLORS.slate;
        ctx.font = `500 12.5px ${UI_FONT}`;
        ctx.fillText('←  Back', 56, 50);

        ctx.fillStyle = UI_COLORS.quoteGray;
        ctx.textAlign = 'right';
        ctx.fillText('// Projects', w - 56, 50);
        ctx.textAlign = 'left';

        // Detail Hero
        const padX = 56;
        ctx.fillStyle = UI_COLORS.quoteGray;
        ctx.font = `400 11.5px ${UI_FONT}`;
        ctx.fillText('// Featured Work', padX, 88);

        ctx.font = `700 36px ${UI_FONT}`;
        ctx.fillStyle = UI_COLORS.text;
        const myLabel = 'My ';
        ctx.fillText(myLabel, padX, 125);
        const myW = ctx.measureText(myLabel).width;
        ctx.font = `italic 700 36px ${UI_FONT}`;
        ctx.fillStyle = UI_COLORS.slate;
        ctx.fillText('Projects', padX + myW, 125);

        ctx.fillStyle = UI_COLORS.muted;
        ctx.font = `400 13px ${UI_FONT}`;
        ctx.fillText('Selected works across XR, immersive installations, web, and mobile.', padX, 148);

        // Flagship Highlight Block
        const winX = padX, winY = 172, winW = 360, winH = 180;
        drawRoundedRect(ctx, winX, winY, winW, winH, 12);
        ctx.fillStyle = UI_COLORS.white;
        ctx.fill();
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.09)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Mock window titlebar
        ctx.save();
        drawRoundedRect(ctx, winX, winY, winW, winH, 12);
        ctx.clip();
        ctx.fillStyle = '#EFECE3';
        ctx.fillRect(winX, winY, winW, 24);
        ['#CBD5E1', '#CBD5E1', '#CBD5E1'].forEach((c, i) => {
            ctx.fillStyle = c;
            ctx.beginPath();
            ctx.arc(winX + 14 + i * 11, winY + 12, 3.2, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.fillStyle = UI_COLORS.muted;
        ctx.font = `400 10px ${UI_FONT}`;
        ctx.fillText('petangan-wilangan.vercel.app', winX + 54, winY + 15.5);
        ctx.restore();

        drawImageCover(ctx, thumbs.petangan, winX, winY + 24, winW, winH - 24, 0);

        // Floating Top Project Badge
        drawRoundedRect(ctx, winX + winW - 134, winY + winH - 42, 146, 46, 10);
        ctx.fillStyle = UI_COLORS.white;
        ctx.fill();
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = UI_COLORS.quoteGray;
        ctx.font = `500 9.5px ${UI_FONT}`;
        ctx.fillText('Top Project', winX + winW - 122, winY + winH - 25);
        ctx.fillStyle = UI_COLORS.text;
        ctx.font = `700 12px ${UI_FONT}`;
        ctx.fillText('Petangan Wilangan', winX + winW - 122, winY + winH - 8);

        // Right Highlight Info
        const infoX = 446;
        drawRoundedRect(ctx, infoX, 174, 106, 22, 11);
        ctx.fillStyle = 'rgba(108, 145, 116, 0.16)';
        ctx.fill();
        ctx.fillStyle = UI_COLORS.slate;
        ctx.font = `500 10.5px ${UI_FONT}`;
        ctx.fillText('XR & Immersive', infoX + 12, 189);

        ctx.fillStyle = UI_COLORS.text;
        ctx.font = `700 22px ${UI_FONT}`;
        ctx.fillText('Petangan Wilangan', infoX, 220);

        ctx.fillStyle = '#4B5563';
        ctx.font = `400 12.5px ${UI_FONT}`;
        wrapText(
            ctx,
            'Instalasi media art interaktif hasil kolaborasi yang mengadaptasi tradisi Petangan Jawa lewat Unity, audio visual, dan video mapping.',
            infoX,
            242,
            520,
            18,
            2
        );

        // Highlight tags
        const hTags = ['Unity', 'C#', 'Supabase', 'Video Mapping'];
        let tx = infoX;
        hTags.forEach(tag => {
            ctx.font = `500 10.5px ${UI_FONT}`;
            const tw = ctx.measureText(tag).width + 18;
            drawRoundedRect(ctx, tx, 282, tw, 22, 6);
            ctx.fillStyle = UI_COLORS.white;
            ctx.fill();
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.fillStyle = UI_COLORS.slate;
            ctx.fillText(tag, tx + 9, 297);
            tx += tw + 8;
        });

        // Highlight buttons
        drawRoundedRect(ctx, infoX, 316, 92, 32, 6);
        ctx.fillStyle = UI_COLORS.slate;
        ctx.fill();
        ctx.fillStyle = UI_COLORS.white;
        ctx.font = `500 12px ${UI_FONT}`;
        ctx.textAlign = 'center';
        ctx.fillText('More', infoX + 46, 336);

        drawRoundedRect(ctx, infoX + 104, 316, 108, 32, 6);
        ctx.strokeStyle = UI_COLORS.slate;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = UI_COLORS.slate;
        ctx.fillText('Live Demo', infoX + 104 + 54, 336);
        ctx.textAlign = 'left';

        // Projects Section + Filter Pills
        ctx.fillStyle = UI_COLORS.text;
        ctx.font = `600 18px ${UI_FONT}`;
        ctx.fillText('Projects', padX, 392);

        const filters = ['All', 'XR & Immersive', 'Game Development'];
        let fx = 152;
        filters.forEach((f, idx) => {
            ctx.font = `500 11px ${UI_FONT}`;
            const fw = ctx.measureText(f).width + 22;
            drawRoundedRect(ctx, fx, 374, fw, 24, 12);
            if (idx === 0) {
                ctx.fillStyle = UI_COLORS.slate;
                ctx.fill();
                ctx.fillStyle = UI_COLORS.white;
            } else {
                ctx.fillStyle = UI_COLORS.white;
                ctx.fill();
                ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
                ctx.lineWidth = 1;
                ctx.stroke();
                ctx.fillStyle = UI_COLORS.slate;
            }
            ctx.fillText(f, fx + 11, 390);
            fx += fw + 8;
        });

        // 3 Real Project Cards
        const cards = [
            { img: thumbs.simpuyer, year: '2025', cat: 'XR & Immersive', title: 'SIMPUYER / PharmLab VR', tags: 'Babylon.js • WebXR' },
            { img: thumbs.fiesta, year: '2026', cat: 'XR & Immersive', title: 'Immersive Fiesta', tags: 'Unity • Projection Mapping' },
            { img: thumbs.topeng, year: '2025', cat: 'Game Development', title: 'Tari Topeng Kembar', tags: "Ren'Py • Educational Game" }
        ];

        const cardW = 290, cardH = 204, cardGap = 21, cardY = 412;
        cards.forEach((card, i) => {
            const cx = padX + i * (cardW + cardGap);
            drawRoundedRect(ctx, cx, cardY, cardW, cardH, 12);
            ctx.fillStyle = UI_COLORS.white;
            ctx.fill();
            ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
            ctx.lineWidth = 1;
            ctx.stroke();

            drawImageCover(ctx, card.img, cx + 8, cardY + 8, cardW - 16, 114, 8);

            // Year pill on card media
            drawRoundedRect(ctx, cx + 16, cardY + 16, 42, 18, 9);
            ctx.fillStyle = 'rgba(34, 54, 50, 0.84)';
            ctx.fill();
            ctx.fillStyle = UI_COLORS.white;
            ctx.font = `500 10px ${UI_FONT}`;
            ctx.fillText(card.year, cx + 25, cardY + 28.5);

            ctx.fillStyle = UI_COLORS.muted;
            ctx.font = `500 10px ${UI_FONT}`;
            ctx.fillText(card.cat, cx + 12, cardY + 140);

            ctx.fillStyle = UI_COLORS.text;
            ctx.font = `600 14px ${UI_FONT}`;
            ctx.fillText(card.title, cx + 12, cardY + 162);

            ctx.fillStyle = UI_COLORS.slate;
            ctx.font = `400 11px ${UI_FONT}`;
            ctx.fillText(card.tags, cx + 12, cardY + 186);
        });

        if (isHovered) {
            drawHoverBadge(ctx, w, h, 'Klik untuk buka Projects ->');
        }
    }

    let isMonitorHovered = false;
    let isLaptopHovered = false;

    const monitorTexture = new THREE.CanvasTexture(monitorCanvas);
    monitorTexture.encoding = THREE.sRGBEncoding;
    monitorTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    monitorTexture.generateMipmaps = true;
    monitorTexture.minFilter = THREE.LinearMipmapLinearFilter;

    const laptopTexture = new THREE.CanvasTexture(laptopCanvas);
    laptopTexture.encoding = THREE.sRGBEncoding;
    laptopTexture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    laptopTexture.generateMipmaps = true;
    laptopTexture.minFilter = THREE.LinearMipmapLinearFilter;

    function renderMonitorScreen(hovered) {
        isMonitorHovered = Boolean(hovered);
        drawMonitorScreen(mCtx, isMonitorHovered);
        monitorTexture.needsUpdate = true;
    }

    function renderLaptopScreen(hovered) {
        isLaptopHovered = Boolean(hovered);
        drawLaptopScreen(lCtx, isLaptopHovered);
        laptopTexture.needsUpdate = true;
    }

    Object.keys(thumbSources).forEach((key) => {
        const img = new Image();
        img.onload = () => {
            thumbs[key] = img;
            renderLaptopScreen(isLaptopHovered);
        };
        img.src = thumbSources[key];
    });

    renderMonitorScreen(false);
    renderLaptopScreen(false);

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
            renderMonitorScreen(isMonitorHovered);
            renderLaptopScreen(isLaptopHovered);
        });
    }

    const monitorScreenMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: monitorTexture,
        emissive: 0xffffff,
        emissiveMap: monitorTexture,
        emissiveIntensity: SCREEN_BASE_EMISSIVE,
        roughness: 0.35,
        metalness: 0.0,
        envMapIntensity: 0.18,
        side: THREE.DoubleSide
    });

    const laptopScreenMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: laptopTexture,
        emissive: 0xffffff,
        emissiveMap: laptopTexture,
        emissiveIntensity: SCREEN_BASE_EMISSIVE,
        roughness: 0.35,
        metalness: 0.0,
        envMapIntensity: 0.18,
        side: THREE.DoubleSide
    });

    // ============================================
    // 5. LOAD CUSTOM BLENDER MODEL ('Asset/Deskv2.glb')
    // ============================================
    const modelGroup = new THREE.Group();
    dioramaGroup.add(modelGroup);

    const normName = (s) => (s || '').replace(/[\s._-]+/g, '').toLowerCase();

    function usesSecondUV(gltf, material) {
        if (!material) return false;
        const json = gltf.parser && gltf.parser.json;
        const assoc = gltf.parser && gltf.parser.associations && gltf.parser.associations.get(material);
        const matIndex = assoc && (typeof assoc.index === 'number'
            ? assoc.index
            : (typeof assoc.materials === 'number' ? assoc.materials : undefined));
        if (json && json.materials && typeof matIndex === 'number') {
            const mDef = json.materials[matIndex];
            if (mDef) {
                const pbr = mDef.pbrMetallicRoughness || {};
                if (
                    (pbr.baseColorTexture && pbr.baseColorTexture.texCoord === 1) ||
                    (mDef.normalTexture && mDef.normalTexture.texCoord === 1) ||
                    (pbr.metallicRoughnessTexture && pbr.metallicRoughnessTexture.texCoord === 1)
                ) {
                    return true;
                }
            }
        }
        const mName = (material.name || '').toLowerCase();
        return (
            mName.includes('wood natural') ||
            mName.includes('black metal') ||
            mName.includes('hexbolt') ||
            mName.includes('starbolt') ||
            mName.includes('latteart') ||
            mName.includes('brushed space grey aluminum')
        );
    }

    function updateLoaderProgress(percent, statusText) {
        const clamped = Math.max(0, Math.min(100, percent));
        if (env3dLoaderBar) {
            env3dLoaderBar.style.width = clamped + '%';
        }
        if (env3dLoaderPercent) {
            env3dLoaderPercent.textContent = clamped + '%';
        }
        if (env3dLoaderStatus && statusText) {
            env3dLoaderStatus.textContent = statusText;
        }
    }

    function hideLoaderScreen() {
        if (env3dLoader) {
            env3dLoader.classList.add('is-loaded');
        }
        if (!is3DMode) return;
        showMusicPill();
        tryAutoplayMusic();
    }

    function fixExportedSceneNodes(root) {
        const directChildren = root.children.slice();
        const droppedNodeNames = new Set([
            'wheelbase',
            'seating',
            'seatbolts',
            'backrest',
            'backrest001',
            'backbolts',
            'backfabric'
        ]);

        directChildren.forEach((node) => {
            const n = normName(node.name);
            const isDefaultMat = !node.material || (
                !Array.isArray(node.material) &&
                (!node.material.name || node.material.name === 'DefaultMaterial')
            );
            if (droppedNodeNames.has(n) || (n === 'cube001' && Math.hypot(node.position.x, node.position.z) < 0.1 && isDefaultMat)) {
                root.remove(node);
            }
        });
    }

    function loadCustomModel(path) {
        if (typeof THREE.GLTFLoader === 'undefined') {
            console.warn('GLTFLoader belum tersedia');
            updateLoaderProgress(0, 'GLTFLoader tidak tersedia. Silakan muat ulang halaman.');
            return;
        }

        const loader = new THREE.GLTFLoader();
        loader.load(
            path,
            (gltf) => {
                customModel = gltf.scene;
                fixExportedSceneNodes(customModel);

                customModel.scale.setScalar(4.8);
                customModel.rotation.y = -Math.PI / 2;

                // Ensure bottom of legs sit flush on y = 0 and centered horizontally
                customModel.updateMatrixWorld(true);
                const bbox = new THREE.Box3().setFromObject(customModel);
                const center = new THREE.Vector3();
                bbox.getCenter(center);
                customModel.position.x -= center.x;
                customModel.position.z -= center.z;
                customModel.position.y -= bbox.min.y;
                customModel.updateMatrixWorld(true);

                customModel.traverse((child) => {
                    if (!child.isMesh) return;

                    const selfNorm = normName(child.name);
                    const parentNorm = normName(child.parent ? child.parent.name : '');
                    const combinedNorm = selfNorm + '|' + parentNorm;

                    // 1. Copy TEXCOORD_1 (uv2) -> TEXCOORD_0 (uv) when glTF material targets texCoord: 1
                    if (child.geometry && child.geometry.attributes && child.geometry.attributes.uv2) {
                        if (usesSecondUV(gltf, child.material)) {
                            child.geometry.setAttribute('uv', child.geometry.attributes.uv2);
                            child.geometry.attributes.uv.needsUpdate = true;
                        }
                    }

                    // 2. Apply Auto Smooth (35 deg) normals on laptop chassis so touchpad/flat surfaces stay flat
                    if (combinedNorm.includes('laptopbagianbawah') || combinedNorm.includes('laptopbagianatas')) {
                        child.geometry = applyAutoSmoothNormals(child.geometry, 35);
                    }

                    // 3. Refine aluminum material response so it looks sleek & physical with scene.environment
                    if (child.material && child.material.name && child.material.name.toLowerCase().includes('aluminum')) {
                        child.material.roughness = Math.max(child.material.roughness || 0.5, 0.42);
                        child.material.metalness = Math.min(child.material.metalness !== undefined ? child.material.metalness : 0.8, 0.72);
                        child.material.envMapIntensity = 0.85;
                        child.material.needsUpdate = true;
                    }

                    // 4. Configure interactive screens, headset vs shadow-casting furniture
                    if (combinedNorm.includes('layarlaptop')) {
                        computeWorldPlanarScreenUVs(child);
                        child.material = laptopScreenMat;
                        child.castShadow = false;
                        child.receiveShadow = false;
                        Object.assign(child.userData, {
                            id: 'layar-laptop',
                            type: 'screen',
                            screenName: 'LayarLaptop',
                            action: 'open-projects',
                            label: '💻 Projects — Klik untuk buka halaman Projects ↗'
                        });
                        screenMeshes.push(child);
                        interactiveTargets.push(child);
                    } else if (combinedNorm.includes('layarmonitor')) {
                        computeWorldPlanarScreenUVs(child);
                        child.material = monitorScreenMat;
                        child.castShadow = false;
                        child.receiveShadow = false;
                        Object.assign(child.userData, {
                            id: 'layar-monitor',
                            type: 'screen',
                            screenName: 'LayarMonitor',
                            action: 'open-home',
                            label: '🖥️ Home (index.html) — Klik untuk masuk ke Portofolio ↗'
                        });
                        screenMeshes.push(child);
                        interactiveTargets.push(child);
                    } else if (
                        selfNorm === 'headset' || parentNorm === 'headset' ||
                        selfNorm === 'headsetstand' || parentNorm === 'headsetstand'
                    ) {
                        child.castShadow = true;
                        child.receiveShadow = true;
                        if (child.material && child.material.emissive) {
                            child.material = child.material.clone();
                            child.material.emissive.setHex(0x6ee7b7);
                            child.material.emissiveIntensity = 0;
                        }
                        child.userData = {
                            id: 'headset-music',
                            type: 'headset',
                            action: 'toggle-music',
                            label: '🎧 Play / Pause Music'
                        };
                        headsetMeshes.push(child);
                        if (selfNorm === 'headset' || parentNorm === 'headset') {
                            headsetOnlyMeshes.push(child);
                        }
                        interactiveTargets.push(child);
                    } else if (
                        selfNorm === 'talivr' || parentNorm === 'talivr' ||
                        selfNorm === 'talivr001' || parentNorm === 'talivr001' ||
                        selfNorm === 'penyambungvr' || parentNorm === 'penyambungvr' ||
                        selfNorm === 'cube002' || parentNorm === 'cube002' ||
                        selfNorm === 'cube003' || parentNorm === 'cube003' ||
                        selfNorm === 'cube004' || parentNorm === 'cube004'
                    ) {
                        child.castShadow = true;
                        child.receiveShadow = true;
                        if (child.material && child.material.emissive) {
                            child.material = child.material.clone();
                            child.material.emissive.setHex(0x93c5fd);
                            child.material.emissiveIntensity = 0;
                        }
                        child.userData = {
                            id: 'vr-time-shift',
                            type: 'vr',
                            action: 'cycle-time',
                            label: '🥽 Ganti Waktu'
                        };
                        vrMeshes.push(child);
                        interactiveTargets.push(child);
                    } else if (selfNorm === 'cup1' || parentNorm === 'cup1') {
                        child.castShadow = false;
                        child.receiveShadow = true;
                        cupMeshes.push(child);
                    } else if (selfNorm === 'keyboard') {
                        child.castShadow = false;
                        child.receiveShadow = false;
                    } else if (selfNorm === 'keyboard001' || selfNorm === 'plate' || selfNorm === 'spoon1') {
                        child.castShadow = false;
                        child.receiveShadow = true;
                    } else {
                        child.castShadow = true;
                        child.receiveShadow = true;
                    }
                });

                modelGroup.add(customModel);
                modelGroup.updateMatrixWorld(true);
                renderer.shadowMap.needsUpdate = true;

                const anchorSource = headsetOnlyMeshes.length ? headsetOnlyMeshes : headsetMeshes;
                if (anchorSource.length > 0) {
                    const headsetBox = new THREE.Box3();
                    anchorSource.forEach((m) => headsetBox.expandByObject(m));
                    if (!headsetBox.isEmpty()) {
                        headsetAnchorWorld = new THREE.Vector3(
                            (headsetBox.min.x + headsetBox.max.x) * 0.5,
                            headsetBox.max.y + 0.14,
                            (headsetBox.min.z + headsetBox.max.z) * 0.5
                        );
                        buildMusicNotes(headsetAnchorWorld);
                    }
                }

                if (cupMeshes.length > 0) {
                    const cupBox = new THREE.Box3();
                    cupMeshes.forEach((m) => cupBox.expandByObject(m));
                    if (!cupBox.isEmpty()) {
                        coffeeSteamOrigin = new THREE.Vector3(
                            (cupBox.min.x + cupBox.max.x) * 0.5,
                            cupBox.max.y - 0.02,
                            (cupBox.min.z + cupBox.max.z) * 0.5
                        );
                        coffeeSteamRadius = Math.max(
                            0.05,
                            Math.min(cupBox.max.x - cupBox.min.x, cupBox.max.z - cupBox.min.z) * 0.24
                        );
                        buildCoffeeSteam(coffeeSteamOrigin, coffeeSteamRadius);
                    }
                }

                console.log('✅ Model Deskv3.glb dimuat. Layar terdeteksi:', screenMeshes.map(m => m.userData.screenName));
                updateLoaderProgress(100, '3D Workspace siap!');
                requestAnimationFrame(() => requestAnimationFrame(hideLoaderScreen));
            },
            (xhr) => {
                if (!xhr) return;
                if (xhr.lengthComputable && xhr.total > 0) {
                    const pct = Math.min(100, Math.round((xhr.loaded / xhr.total) * 100));
                    const loadedMB = (xhr.loaded / (1024 * 1024)).toFixed(1);
                    const totalMB = (xhr.total / (1024 * 1024)).toFixed(1);
                    if (pct >= 100) {
                        updateLoaderProgress(99, 'Menyiapkan shader & tekstur 3D...');
                    } else {
                        updateLoaderProgress(pct, `Mengunduh 3D Workspace (${loadedMB} / ${totalMB} MB)...`);
                    }
                } else if (xhr.loaded > 0) {
                    const loadedMB = (xhr.loaded / (1024 * 1024)).toFixed(1);
                    const approxPct = Math.min(90, Math.round((xhr.loaded / (7 * 1024 * 1024)) * 90));
                    updateLoaderProgress(approxPct, `Mengunduh 3D Workspace (${loadedMB} MB)...`);
                }
            },
            (err) => {
                updateLoaderProgress(0, 'Gagal memuat model 3D. Silakan muat ulang halaman.');
                console.error('Gagal memuat Asset/Deskv3.glb:', err);
            }
        );
    }

    updateLoaderProgress(0, 'Menyiapkan 3D Workspace...');
    loadCustomModel('Asset/Deskv3.glb?v=decimated');

    updateHeadsetVisualState = (isHovered, elapsedTime) => {
        const targetIntensity = isHovered
            ? 0.36
            : (isMusicPlaying ? 0.15 + Math.sin((elapsedTime || 0) * 3.6) * 0.08 : 0);
        headsetMeshes.forEach((mesh) => {
            if (mesh.material && mesh.material.emissive) {
                mesh.material.emissiveIntensity = targetIntensity;
            }
        });
    };

    updateVRVisualState = (isHovered) => {
        const pulseGlow = vrPulseTime > 0 ? Math.sin((vrPulseTime / 0.45) * Math.PI) * 0.42 : 0;
        const targetIntensity = Math.max(isHovered ? 0.36 : 0, pulseGlow);
        vrMeshes.forEach((mesh) => {
            if (mesh.material && mesh.material.emissive) {
                mesh.material.emissiveIntensity = targetIntensity;
            }
        });
    };

    // ============================================
    // 6. INTERACTION, SPHERICAL ORBIT & CAMERA TRANSITION
    // ============================================
    const raycaster = new THREE.Raycaster();
    const mouseVec = new THREE.Vector2(-999, -999);
    let pointerDirty = false;
    let lastHoverRayAt = 0;

    let mouseX = 0;
    let mouseY = 0;
    let targetTheta = CAMERA_PRESETS.high.theta;
    let currentTheta = CAMERA_PRESETS.high.theta;
    let targetElevation = CAMERA_PRESETS.high.elevation;
    let currentElevation = CAMERA_PRESETS.high.elevation;
    let targetRadius = CAMERA_PRESETS.high.radius;
    let currentRadius = CAMERA_PRESETS.high.radius;
    let targetLookY = CAMERA_PRESETS.high.lookY;
    let currentLookY = CAMERA_PRESETS.high.lookY;

    let isDragging = false;
    let hasDragged = false;
    let dragDistance = 0;
    let prevPointerX = 0;
    let prevPointerY = 0;

    function updateLookYFromElevation(elev) {
        const t = Math.max(0, Math.min(1, (elev - (-0.20)) / (0.65 - (-0.20))));
        targetLookY = 3.45 + (2.50 - 3.45) * t;
    }

    function onPointerMove(e) {
        if (!is3DMode || isTransitioning) return;
        const clientX = e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0].clientX);
        const clientY = e.clientY !== undefined ? e.clientY : (e.touches && e.touches[0].clientY);
        if (clientX === undefined || clientY === undefined) return;

        mouseVec.x = (clientX / window.innerWidth) * 2 - 1;
        mouseVec.y = -(clientY / window.innerHeight) * 2 + 1;

        mouseX = (clientX - window.innerWidth / 2) / (window.innerWidth / 2);
        mouseY = (clientY - window.innerHeight / 2) / (window.innerHeight / 2);
        if (!isDragging) pointerDirty = true;

        if (isDragging) {
            const deltaX = clientX - prevPointerX;
            const deltaY = clientY - prevPointerY;
            dragDistance += Math.hypot(deltaX, deltaY);
            if (dragDistance > 6) hasDragged = true;

            targetTheta -= deltaX * 0.0065;
            targetElevation = Math.max(-0.21, Math.min(0.92, targetElevation + deltaY * 0.0055));
            updateLookYFromElevation(targetElevation);

            prevPointerX = clientX;
            prevPointerY = clientY;
        }
    }

    window.addEventListener('mousemove', onPointerMove, { passive: true });
    window.addEventListener('touchmove', onPointerMove, { passive: true });

    canvasContainer.addEventListener('mousedown', (e) => {
        isDragging = true;
        hasDragged = false;
        dragDistance = 0;
        prevPointerX = e.clientX;
        prevPointerY = e.clientY;
    });

    window.addEventListener('mouseup', () => { isDragging = false; });

    canvasContainer.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
            isDragging = true;
            hasDragged = false;
            dragDistance = 0;
            prevPointerX = e.touches[0].clientX;
            prevPointerY = e.touches[0].clientY;
        }
    }, { passive: true });

    window.addEventListener('touchend', () => { isDragging = false; });

    canvasContainer.addEventListener('wheel', (e) => {
        if (!is3DMode || isTransitioning) return;
        e.preventDefault();
        e.stopPropagation();
        targetRadius = Math.max(7.2, Math.min(16.5, targetRadius + e.deltaY * 0.006));
    }, { passive: false });

    // Click handler: 4-beat Monitor Portal Transition into World 2 ("Welcome to the other side...")
    function triggerEnterPortfolio(clickedMesh) {
        if (isTransitioning || !clickedMesh) return;
        resetPortalLayer();
        isTransitioning = true;
        isCameraAnimating = true;
        isDragging = false;
        hoveredObject = null;
        lastEnteredScreen = clickedMesh;

        if (tooltip) tooltip.classList.remove('is-visible');
        if (overlay) overlay.classList.add('is-portal-entering');
        if (musicPill) musicPill.classList.add('is-portal-hidden');

        const action = clickedMesh.userData && clickedMesh.userData.action;
        const startEmissive = (clickedMesh.material && typeof clickedMesh.material.emissiveIntensity === 'number')
            ? clickedMesh.material.emissiveIntensity
            : currentScreenBaseEmissive;
        if (clickedMesh.material && clickedMesh.material.emissive) {
            clickedMesh.material.emissive.setHex(0xffffff);
        }

        const screenBox = new THREE.Box3().setFromObject(clickedMesh);
        const targetWorldPos = new THREE.Vector3();
        const screenSize = new THREE.Vector3();
        screenBox.getCenter(targetWorldPos);
        screenBox.getSize(screenSize);

        const startPos = camera.position.clone();
        const startLookAt = new THREE.Vector3(0, currentLookY, 0);
        const currentLookVec = new THREE.Vector3();
        const startFov = camera.fov;
        const startDeskGlow = deskGlowLight.intensity;

        const approachDir = startPos.clone().sub(targetWorldPos).normalize();
        const screenNormal = clickedMesh.userData && clickedMesh.userData.screenNormal;
        const finalDir = (screenNormal && screenNormal.dot(approachDir) > 0.15)
            ? screenNormal.clone().lerp(approachDir, 0.25).normalize()
            : approachDir;
        const screenSpan = Math.max(screenSize.x, screenSize.y, 1.2);
        const closeDist = Math.max(0.85, screenSpan * 0.58);
        const targetPos = targetWorldPos.clone().add(finalDir.multiplyScalar(closeDist));
        const projVec = new THREE.Vector3();

        playPortalSound('enter');
        if (isMusicPlaying && localAudio && !localAudio.paused) {
            fadeAudioVolume(localAudio, localAudio.volume, LOCAL_MUSIC_VOLUME * 0.58, 950);
        }

        if (portalTransition) {
            portalTransition.classList.add('is-active', 'is-blooming');
            portalTransition.style.setProperty('--portal-x', '50%');
            portalTransition.style.setProperty('--portal-y', '50%');
        }
        if (portalBloom) {
            portalBloom.style.opacity = '0';
            portalBloom.style.transform = 'scale(0.22)';
        }
        if (portalWash) {
            portalWash.style.opacity = '0';
        }

        function finishPortalSequence() {
            isCameraAnimating = false;
            camera.fov = startFov;
            camera.updateProjectionMatrix();
            const activePreset = TIME_PRESETS[timeTargetKey] || TIME_PRESETS.pagi;
            deskGlowLight.intensity = activePreset.deskGlowIntensity;
            if (canvasContainer) {
                canvasContainer.style.opacity = '';
                canvasContainer.style.filter = '';
            }
            if (overlay) {
                overlay.classList.remove('is-portal-entering');
            }
            if (portalTransition) {
                portalTransition.classList.remove('is-blooming');
                portalTransition.classList.add('is-message-visible');
            }

            const messageHoldMs = prefersReducedMotion ? 700 : (hasCompletedPortalOnce ? 780 : 1080);

            if (action === 'open-projects') {
                setSessionFlag('portoEntered3D', '1');
                setSessionFlag('portoReturnView', 'home');
                setSessionFlag('portoPortalArrival', '1');
                showPortfolioState('home', { keepTransitionLock: true, deferReturnButton: true });
                hasCompletedPortalOnce = true;
                schedulePortal(() => {
                    window.location.href = 'projects.html';
                }, messageHoldMs);
                return;
            }

            setSessionFlag('portoEntered3D', '1');
            setSessionFlag('portoReturnView', '');
            showPortfolioState('home', {
                keepTransitionLock: true,
                deferReturnButton: true,
                stagePortalReveal: true
            });
            hasCompletedPortalOnce = true;

            schedulePortal(() => {
                if (portalTransition) {
                    portalTransition.classList.add('is-message-leaving');
                }
                schedulePortal(() => {
                    document.body.classList.remove('portal-staging');
                    void document.body.offsetWidth;
                    document.body.classList.add('portal-revealing');
                    window.dispatchEvent(new CustomEvent('portfolio:entered', { detail: { view: 'home' } }));

                    if (portalTransition) {
                        portalTransition.classList.add('is-lifting');
                    }
                    if (btnReturn3D) {
                        btnReturn3D.classList.add('is-visible');
                    }

                    schedulePortal(() => {
                        resetPortalLayer();
                        isTransitioning = false;
                    }, 740);
                }, 320);
            }, messageHoldMs);
        }

        if (prefersReducedMotion) {
            isCameraAnimating = false;
            const fadeStart = performance.now();
            const fadeDuration = 320;
            function reducedStep(now) {
                const p = Math.min((now - fadeStart) / fadeDuration, 1);
                if (portalWash) portalWash.style.opacity = String(p);
                if (p < 1) {
                    requestAnimationFrame(reducedStep);
                } else {
                    finishPortalSequence();
                }
            }
            requestAnimationFrame(reducedStep);
            return;
        }

        const startTime = performance.now();
        const approachDuration = hasCompletedPortalOnce ? 950 : 1180;

        function zoomStep(now) {
            const p = Math.min((now - startTime) / approachDuration, 1);
            const smooth = p * p * (3 - 2 * p);
            const cubic = p * p * p;
            const camEase = 0.28 * smooth + 0.72 * cubic;

            camera.position.lerpVectors(startPos, targetPos, camEase);
            currentLookVec.lerpVectors(startLookAt, targetWorldPos, camEase);
            camera.lookAt(currentLookVec);
            camera.fov = THREE.MathUtils.lerp(startFov, 26, camEase);
            camera.updateProjectionMatrix();

            projVec.copy(targetWorldPos).project(camera);
            const px = THREE.MathUtils.clamp((projVec.x * 0.5 + 0.5) * 100, 15, 85);
            const py = THREE.MathUtils.clamp((-projVec.y * 0.5 + 0.5) * 100, 15, 85);
            if (portalTransition) {
                portalTransition.style.setProperty('--portal-x', px.toFixed(1) + '%');
                portalTransition.style.setProperty('--portal-y', py.toFixed(1) + '%');
            }

            if (clickedMesh.material && clickedMesh.material.emissive) {
                clickedMesh.material.emissiveIntensity = THREE.MathUtils.lerp(startEmissive, 2.8, Math.pow(p, 1.35));
            }
            deskGlowLight.intensity = THREE.MathUtils.lerp(startDeskGlow, startDeskGlow + 1.15, smooth);

            if (p >= 0.22) {
                const bp = Math.min(1, (p - 0.22) / 0.78);
                const bloomEase = 1 - Math.pow(1 - bp, 2.2);
                if (portalBloom) {
                    portalBloom.style.opacity = String(bloomEase);
                    portalBloom.style.transform = `scale(${(0.22 + bloomEase * 1.13).toFixed(3)})`;
                }
                if (canvasContainer) {
                    canvasContainer.style.opacity = String(1 - bloomEase * 0.88);
                    if (!isCoarsePointer) {
                        canvasContainer.style.filter = `brightness(${(1 + 0.55 * bloomEase).toFixed(2)}) blur(${(5 * bloomEase).toFixed(1)}px)`;
                    }
                }
            }

            if (p >= 0.56) {
                const wp = Math.min(1, (p - 0.56) / 0.44);
                const washEase = wp * wp * (3 - 2 * wp);
                if (portalWash) {
                    portalWash.style.opacity = String(washEase);
                }
            }

            if (p < 1) {
                requestAnimationFrame(zoomStep);
            } else {
                if (portalWash) portalWash.style.opacity = '1';
                finishPortalSequence();
            }
        }
        requestAnimationFrame(zoomStep);
    }

    resetScreenVisuals = () => {
        hoveredObject = null;
        screenMeshes.forEach(mesh => {
            if (mesh.material && mesh.material.emissive) {
                mesh.material.emissive.setHex(0xffffff);
                mesh.material.emissiveIntensity = currentScreenBaseEmissive;
            }
        });
        renderMonitorScreen(false);
        renderLaptopScreen(false);
        if (updateHeadsetVisualState) updateHeadsetVisualState(false);
        if (updateVRVisualState) updateVRVisualState(false);
    };

    reenter3DScene = () => {
        if (isTransitioning) return;
        resetPortalLayer();
        isTransitioning = true;
        hoveredObject = null;
        if (tooltip) tooltip.classList.remove('is-visible');
        if (musicPill) musicPill.classList.add('is-portal-hidden');

        playPortalSound('return');
        if (isMusicPlaying && localAudio && !localAudio.paused) {
            fadeAudioVolume(localAudio, localAudio.volume, LOCAL_MUSIC_VOLUME, 800);
        }

        if (portalTransition) {
            portalTransition.classList.add('is-active');
        }
        if (portalBloom) {
            portalBloom.style.opacity = '0';
        }
        if (portalWash) {
            portalWash.style.opacity = '0';
        }

        const washStart = performance.now();
        const washDuration = 260;

        function fadeWashIn(now) {
            const wp = Math.min((now - washStart) / washDuration, 1);
            if (portalWash) portalWash.style.opacity = String(wp);
            if (wp < 1) {
                requestAnimationFrame(fadeWashIn);
                return;
            }

            if (appContainer) appContainer.classList.remove('portfolio-active');
            if (overlay) {
                overlay.style.display = '';
                overlay.classList.remove('is-hidden');
                overlay.style.opacity = '1';
            }
            if (resetScreenVisuals) resetScreenVisuals();

            const anchorScreen = lastEnteredScreen
                || screenMeshes.find(m => m.userData && m.userData.id === 'layar-monitor')
                || screenMeshes[0];
            const preset = CAMERA_PRESETS.high;
            targetTheta = currentTheta = preset.theta;
            targetElevation = currentElevation = preset.elevation;
            targetRadius = currentRadius = preset.radius;
            targetLookY = currentLookY = preset.lookY;

            const endPos = computeSphericalPos(currentTheta, currentElevation, currentRadius, currentLookY, new THREE.Vector3());
            const endLookAt = new THREE.Vector3(0, currentLookY, 0);

            if (prefersReducedMotion || !anchorScreen) {
                camera.position.copy(endPos);
                camera.lookAt(endLookAt);
                camera.fov = 36;
                camera.updateProjectionMatrix();
                is3DMode = true;
                isCameraAnimating = false;
                syncMusicUI();
                clock.start();
                startAnimLoop();
                if (portalTransition) portalTransition.classList.add('is-lifting');
                schedulePortal(() => {
                    resetPortalLayer();
                    isTransitioning = false;
                }, 680);
                return;
            }

            const screenBox = new THREE.Box3().setFromObject(anchorScreen);
            const screenCenter = new THREE.Vector3();
            const screenSize = new THREE.Vector3();
            screenBox.getCenter(screenCenter);
            screenBox.getSize(screenSize);

            const endApproachDir = endPos.clone().sub(screenCenter).normalize();
            const screenNormal = anchorScreen.userData && anchorScreen.userData.screenNormal;
            const pullDir = (screenNormal && screenNormal.dot(endApproachDir) > 0.15)
                ? screenNormal.clone().lerp(endApproachDir, 0.25).normalize()
                : endApproachDir;
            const screenSpan = Math.max(screenSize.x, screenSize.y, 1.2);
            const closeDist = Math.max(0.85, screenSpan * 0.58);
            const closePos = screenCenter.clone().add(pullDir.multiplyScalar(closeDist));

            camera.position.copy(closePos);
            camera.lookAt(screenCenter);
            camera.fov = 27;
            camera.updateProjectionMatrix();

            is3DMode = true;
            isCameraAnimating = true;
            syncMusicUI();
            clock.start();
            startAnimLoop();

            const curLookVec = screenCenter.clone();
            const pullStart = performance.now();
            const pullDuration = 880;

            if (portalTransition) {
                portalTransition.classList.add('is-lifting');
            }

            function pullOutStep(tNow) {
                const p = Math.min((tNow - pullStart) / pullDuration, 1);
                const ease = 1 - Math.pow(1 - p, 3);
                camera.position.lerpVectors(closePos, endPos, ease);
                curLookVec.lerpVectors(screenCenter, endLookAt, ease);
                camera.lookAt(curLookVec);
                camera.fov = THREE.MathUtils.lerp(27, 36, ease);
                camera.updateProjectionMatrix();

                if (p < 1) {
                    requestAnimationFrame(pullOutStep);
                } else {
                    camera.position.copy(endPos);
                    camera.lookAt(endLookAt);
                    camera.fov = 36;
                    camera.updateProjectionMatrix();
                    isCameraAnimating = false;
                    isTransitioning = false;
                    resetPortalLayer();
                }
            }
            requestAnimationFrame(pullOutStep);
        }
        requestAnimationFrame(fadeWashIn);
    };

    function handleInteractiveClick(target) {
        if (!target) return;
        const action = target.userData && target.userData.action;
        if (action === 'toggle-music') {
            toggleLocalMusic();
            return;
        }
        if (action === 'cycle-time') {
            cycleTimeOfDay();
            return;
        }
        triggerEnterPortfolio(target);
    }

    canvasContainer.addEventListener('click', (e) => {
        if (!is3DMode || isTransitioning || hasDragged) return;

        const clientX = e.clientX;
        const clientY = e.clientY;
        if (clientX !== undefined && clientY !== undefined) {
            mouseVec.x = (clientX / window.innerWidth) * 2 - 1;
            mouseVec.y = -(clientY / window.innerHeight) * 2 + 1;
            raycaster.setFromCamera(mouseVec, camera);
            const hits = raycaster.intersectObjects(interactiveTargets, true);
            if (hits.length > 0) {
                handleInteractiveClick(hits[0].object);
                return;
            }

            if (customModel) {
                const deskHits = raycaster.intersectObject(customModel, true);
                if (deskHits.length > 0) return;
            }
            const groundHits = raycaster.intersectObject(ground, false);
            if (groundHits.length > 0 && groundHits[0].point.length() <= 26) {
                triggerWindBurst(groundHits[0].point);
            }
            return;
        }

        if (hoveredObject) {
            handleInteractiveClick(hoveredObject);
        }
    });

    // Resize
    function onResize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }
    window.addEventListener('resize', onResize);

    // --- Animation Loop ---
    const clock = new THREE.Clock();
    let animRafId = 0;

    function startAnimLoop() {
        if (!animRafId) {
            animRafId = requestAnimationFrame(animate);
        }
    }

    function updateScreenHoverVisual(mesh, hovered) {
        if (!mesh) return;
        if (mesh.userData && mesh.userData.id === 'layar-monitor') {
            renderMonitorScreen(hovered);
        } else if (mesh.userData && mesh.userData.id === 'layar-laptop') {
            renderLaptopScreen(hovered);
        }
    }

    function setInteractiveHover(mesh, hovered) {
        if (!mesh) return;
        const type = mesh.userData && mesh.userData.type;
        if (type === 'headset') {
            if (updateHeadsetVisualState) updateHeadsetVisualState(hovered, clock.elapsedTime);
            return;
        }
        if (type === 'vr') {
            if (updateVRVisualState) updateVRVisualState(hovered);
            return;
        }
        if (mesh.material && mesh.material.emissive) {
            mesh.material.emissiveIntensity = hovered ? currentScreenHoverEmissive : currentScreenBaseEmissive;
        }
        updateScreenHoverVisual(mesh, hovered);
    }

    function animate() {
        if (!is3DMode && !isCameraAnimating) {
            animRafId = 0;
            return;
        }
        animRafId = requestAnimationFrame(animate);

        const delta = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.elapsedTime;
        grassUniforms.uTime.value = elapsed;

        updateTimeTransition(delta);
        if (vrPulseTime > 0) {
            vrPulseTime = Math.max(0, vrPulseTime - delta);
            const isVRHovered = !!(hoveredObject && hoveredObject.userData && hoveredObject.userData.type === 'vr');
            if (updateVRVisualState) updateVRVisualState(isVRHovered);
        }
        if (isMusicPlaying) {
            const isHeadsetHovered = !!(hoveredObject && hoveredObject.userData && hoveredObject.userData.type === 'headset');
            if (updateHeadsetVisualState) updateHeadsetVisualState(isHeadsetHovered, elapsed);
        }

        // 1. Gentle sunlit cloud drift
        for (let i = 0; i < cloudItems.length; i++) {
            const cl = cloudItems[i];
            cl.angle += cl.speed * delta;
            cl.sprite.position.set(
                Math.cos(cl.angle) * cl.radius,
                cl.y,
                Math.sin(cl.angle) * cl.radius
            );
        }

        // 2. Drifting blossom petals & firefly pollen motes
        const posAttr = petalParticleGeo.attributes.position;
        for (let i = 0; i < petalCount; i++) {
            const sp = petalSpeeds[i];
            let px = posAttr.getX(i) + (sp.vx + Math.sin(elapsed * 0.9 + sp.swayPhase) * 0.06) * delta;
            let py = posAttr.getY(i) + sp.vy * delta;
            let pz = posAttr.getZ(i) + (sp.vz + Math.cos(elapsed * 0.7 + sp.swayPhase) * 0.05) * delta;

            if (py > 10.0) py = 0.25;
            if (px > 14) px = -14; else if (px < -14) px = 14;
            if (pz > 14) pz = -14; else if (pz < -14) pz = 14;

            posAttr.setXYZ(i, px, py, pz);
        }
        posAttr.needsUpdate = true;

        updateCoffeeSteam(delta, elapsed);
        updateMusicNotes(delta, elapsed);
        updateWindBurst(delta, elapsed);
        updateButterflies(delta, elapsed);
        updateShootingStars(delta);

        // 3. Smooth spherical camera orbit + subtle mouse parallax (diorama stays grounded!)
        if (!isTransitioning) {
            currentTheta += (targetTheta - currentTheta) * 0.08;
            currentElevation += (targetElevation - currentElevation) * 0.08;
            currentRadius += (targetRadius - currentRadius) * 0.08;
            currentLookY += (targetLookY - currentLookY) * 0.08;

            const parallaxTheta = -mouseX * 0.045 + Math.sin(elapsed * 0.4) * 0.015;
            const parallaxElev = -mouseY * 0.028;
            const effElev = Math.max(-0.22, Math.min(0.95, currentElevation + parallaxElev));

            computeSphericalPos(currentTheta + parallaxTheta, effElev, currentRadius, currentLookY, camera.position);
            camera.lookAt(0, currentLookY, 0);
        }

        // 4. Raycasting for interactive screens, headset & VR hover highlight (throttled & pointer-dirty)
        const nowMs = performance.now();
        if (!isTransitioning && is3DMode && !isCoarsePointer && !isDragging && pointerDirty && (nowMs - lastHoverRayAt >= 75)) {
            pointerDirty = false;
            lastHoverRayAt = nowMs;
            raycaster.setFromCamera(mouseVec, camera);
            const hits = raycaster.intersectObjects(interactiveTargets, true);

            if (hits.length > 0) {
                const hit = hits[0].object;
                if (hoveredObject !== hit) {
                    setInteractiveHover(hoveredObject, false);

                    hoveredObject = hit;
                    canvasContainer.style.cursor = 'pointer';
                    setInteractiveHover(hit, true);

                    if (tooltip && tooltipText) {
                        tooltipText.textContent = hit.userData.label || '🖥️ Klik layar untuk masuk ke Portofolio ↗';
                        tooltip.classList.add('is-visible');
                    }
                }
            } else {
                if (hoveredObject) {
                    setInteractiveHover(hoveredObject, false);
                    hoveredObject = null;
                    canvasContainer.style.cursor = isDragging ? 'grabbing' : 'grab';
                    if (tooltip) tooltip.classList.remove('is-visible');
                }
            }
        }

        renderer.render(scene, camera);
    }

    startAnimLoop();
    }

    if (shouldSkipInitial3D) {
        const initialView = !window.location.hash ? (getSessionFlag('portoReturnView') || 'home') : '';
        if (shouldPlayMobileWelcome) {
            playMobileWelcomeSequence(initialView);
        } else {
            showPortfolioState(initialView);
        }
    } else {
        boot3DWorkspace();
    }

    syncMusicUI();
    tryAutoplayMusic();
})();
