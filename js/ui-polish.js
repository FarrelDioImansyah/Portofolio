/* UI Polish: Dark Mode Toggle, Scroll Progress Bar, Back-to-Top, Copy Email & Subtle Interactive Cursor */
(function () {
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (document.documentElement.classList.contains('portal-arriving')) {
        setTimeout(() => {
            document.documentElement.classList.remove('portal-arriving');
        }, 850);
    }

    /* ============================================
       0. DARK MODE TOGGLE (with localStorage)
       ============================================ */
    const THEME_KEY = 'portfolio-theme';
    const rootEl = document.documentElement;
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme === 'dark' || savedTheme === 'light') {
        rootEl.setAttribute('data-theme', savedTheme);
    }

    const sunSvg = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
    const moonSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>';

    const themeBtn = document.createElement('button');
    themeBtn.type = 'button';
    themeBtn.className = 'theme-toggle-btn';

    function syncThemeButton() {
        const isDark = rootEl.getAttribute('data-theme') === 'dark';
        themeBtn.innerHTML = isDark ? sunSvg : moonSvg;
        themeBtn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
        themeBtn.setAttribute('title', isDark ? 'Light mode' : 'Dark mode');
    }

    themeBtn.addEventListener('click', () => {
        const isDark = rootEl.getAttribute('data-theme') === 'dark';
        const nextTheme = isDark ? 'light' : 'dark';
        rootEl.setAttribute('data-theme', nextTheme);
        localStorage.setItem(THEME_KEY, nextTheme);
        syncThemeButton();
    });

    syncThemeButton();

    const detailNav = document.querySelector('.detail-nav');
    const mobileNav = document.querySelector('.mobile-nav');
    if (detailNav) {
        const navLabel = detailNav.querySelector('.detail-nav-label');
        const rightGroup = document.createElement('div');
        rightGroup.className = 'detail-nav-right';
        if (navLabel) {
            rightGroup.appendChild(navLabel);
        }
        rightGroup.appendChild(themeBtn);
        detailNav.appendChild(rightGroup);
    } else if (mobileNav && window.innerWidth <= 860) {
        mobileNav.appendChild(themeBtn);
    } else {
        themeBtn.classList.add('theme-toggle-floating');
        document.body.appendChild(themeBtn);
    }

    /* ============================================
       1. SCROLL PROGRESS BAR & BACK TO TOP (detail pages)
       ============================================ */
    if (document.body.classList.contains('detail-page')) {
        const progressBar = document.createElement('div');
        progressBar.className = 'scroll-progress-bar';
        progressBar.setAttribute('aria-hidden', 'true');
        document.body.appendChild(progressBar);

        const backToTop = document.createElement('button');
        backToTop.type = 'button';
        backToTop.className = 'back-to-top';
        backToTop.setAttribute('aria-label', 'Back to top');
        backToTop.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"/></svg>';
        document.body.appendChild(backToTop);

        backToTop.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: prefersReducedMotion ? 'auto' : 'smooth'
            });
        });

        let ticking = false;
        function updateScrollUI() {
            const docEl = document.documentElement;
            const scrollTop = window.scrollY || docEl.scrollTop || 0;
            const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
            const percent = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100));
            progressBar.style.width = percent + '%';
            backToTop.classList.toggle('is-visible', scrollTop > 360);
            ticking = false;
        }

        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(updateScrollUI);
                ticking = true;
            }
        }, { passive: true });
        window.addEventListener('resize', updateScrollUI, { passive: true });
        updateScrollUI();
    }

    /* ============================================
       2. COPY EMAIL 1-KLIK
       ============================================ */
    const copyButtons = document.querySelectorAll('[data-copy-email]');
    copyButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const email = btn.getAttribute('data-copy-email');
            if (!email) return;

            const showCopied = () => {
                const prevText = btn.dataset.defaultLabel || btn.textContent;
                btn.dataset.defaultLabel = prevText;
                btn.textContent = 'Copied \u2713';
                btn.classList.add('is-copied');
                clearTimeout(btn._copyTimer);
                btn._copyTimer = setTimeout(() => {
                    btn.textContent = prevText;
                    btn.classList.remove('is-copied');
                }, 2000);
            };

            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(email).then(showCopied).catch(() => {
                    fallbackCopy(email, showCopied);
                });
            } else {
                fallbackCopy(email, showCopied);
            }
        });
    });

    function fallbackCopy(text, onSuccess) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
            document.execCommand('copy');
            onSuccess();
        } catch (err) {
            // ignore
        }
        document.body.removeChild(ta);
    }

    /* ============================================
       3. SUBTLE INTERACTIVE CURSOR (Desktop only)
       ============================================ */
    const hasFinePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (hasFinePointer && !prefersReducedMotion) {
        const dot = document.createElement('div');
        dot.className = 'custom-cursor-dot';
        dot.setAttribute('aria-hidden', 'true');

        const ring = document.createElement('div');
        ring.className = 'custom-cursor-ring';
        ring.setAttribute('aria-hidden', 'true');

        document.body.appendChild(dot);
        document.body.appendChild(ring);

        let targetX = -100;
        let targetY = -100;
        let ringX = -100;
        let ringY = -100;
        let visible = false;
        let rafId = null;
        let cachedZoom = 1;

        function updateZoomScale() {
            const z = parseFloat(window.getComputedStyle(document.documentElement).zoom);
            cachedZoom = Number.isFinite(z) && z > 0 ? z : 1;
        }
        updateZoomScale();
        window.addEventListener('resize', updateZoomScale, { passive: true });

        const interactiveSelector = 'a, button, [role="button"], [role="link"], .wheel-item, .project-object, .gallery-item, .pd-gallery-card, input, textarea';

        function renderRing() {
            rafId = null;
            if (!visible) return;
            const dx = targetX - ringX;
            const dy = targetY - ringY;
            if (Math.abs(dx) < 0.25 && Math.abs(dy) < 0.25) {
                ringX = targetX;
                ringY = targetY;
                ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
                return;
            }
            ringX += dx * 0.18;
            ringY += dy * 0.18;
            ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
            rafId = requestAnimationFrame(renderRing);
        }

        function scheduleRing() {
            if (!rafId && visible) {
                rafId = requestAnimationFrame(renderRing);
            }
        }

        window.addEventListener('mousemove', (e) => {
            targetX = e.clientX / cachedZoom;
            targetY = e.clientY / cachedZoom;

            if (!visible) {
                ringX = targetX;
                ringY = targetY;
                visible = true;
                dot.classList.add('is-active');
                ring.classList.add('is-active');
                ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
            }

            dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;

            const hovered = e.target && e.target.closest ? e.target.closest(interactiveSelector) : null;
            ring.classList.toggle('is-hovering', Boolean(hovered));
            dot.classList.toggle('is-hovering', Boolean(hovered));
            scheduleRing();
        }, { passive: true });

        document.addEventListener('mouseleave', () => {
            visible = false;
            dot.classList.remove('is-active');
            ring.classList.remove('is-active');
            if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
        });

        window.addEventListener('mousedown', () => ring.classList.add('is-pressed'));
        window.addEventListener('mouseup', () => ring.classList.remove('is-pressed'));
    }
})();
