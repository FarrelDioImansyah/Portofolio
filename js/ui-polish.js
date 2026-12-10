/* UI Polish: Dark Mode Toggle, EN/ID Language Toggle, Quick CV Pill, Scroll Progress Bar, Back-to-Top & Copy Email */
(function () {
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const i18n = window.PortfolioI18n || null;
    const t = (key, fallback) => (i18n ? i18n.t(key, fallback) : (fallback || key));

    if (document.documentElement.classList.contains('portal-arriving')) {
        setTimeout(() => {
            document.documentElement.classList.remove('portal-arriving');
        }, 850);
    }

    /* ============================================
       0. DARK MODE, LANGUAGE & QUICK CV CONTROLS
       ============================================ */
    const THEME_KEY = 'portfolio-theme';
    const rootEl = document.documentElement;
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme === 'dark' || savedTheme === 'light') {
        rootEl.setAttribute('data-theme', savedTheme);
    }

    const sunSvg = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
    const moonSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>';
    const cvSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>';

    const cvPill = document.createElement('a');
    cvPill.className = 'nav-cv-pill';
    cvPill.href = 'Asset/CV%20Creative%20Tech_Dio.pdf';
    cvPill.setAttribute('download', 'CV_Farrel_Dio_Imansyah.pdf');
    cvPill.target = '_blank';
    cvPill.rel = 'noopener';
    cvPill.innerHTML = cvSvg + '<span class="nav-cv-label">' + t('nav.cv', 'CV') + '</span>';
    cvPill.setAttribute('aria-label', t('nav.cvAria', 'Download CV'));
    cvPill.setAttribute('title', t('nav.cvAria', 'Download CV'));

    const langBtn = document.createElement('button');
    langBtn.type = 'button';
    langBtn.className = 'lang-toggle-btn';
    langBtn.innerHTML = '<span class="lang-opt" data-lang="en">EN</span><span class="lang-sep" aria-hidden="true">/</span><span class="lang-opt" data-lang="id">ID</span>';

    function syncLangButton() {
        const lang = i18n ? i18n.getLang() : 'en';
        langBtn.querySelectorAll('.lang-opt').forEach(opt => {
            opt.classList.toggle('is-active', opt.getAttribute('data-lang') === lang);
        });
        const label = lang === 'en' ? 'Switch language to Indonesian' : 'Ganti bahasa ke Inggris';
        langBtn.setAttribute('aria-label', label);
        langBtn.setAttribute('title', label);
        cvPill.setAttribute('aria-label', t('nav.cvAria', 'Download CV'));
        cvPill.setAttribute('title', t('nav.cvAria', 'Download CV'));
        const cvLabel = cvPill.querySelector('.nav-cv-label');
        if (cvLabel) cvLabel.textContent = t('nav.cv', 'CV');
    }

    langBtn.addEventListener('click', () => {
        if (i18n) {
            i18n.toggleLang();
        }
    });
    window.addEventListener('portfolio:langchange', syncLangButton);
    syncLangButton();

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
        rightGroup.appendChild(cvPill);
        rightGroup.appendChild(langBtn);
        rightGroup.appendChild(themeBtn);
        detailNav.appendChild(rightGroup);
    } else if (mobileNav && window.innerWidth <= 860) {
        const mobileActions = document.createElement('div');
        mobileActions.className = 'mobile-nav-actions';
        mobileActions.appendChild(langBtn);
        mobileActions.appendChild(themeBtn);
        mobileNav.appendChild(mobileActions);
    } else {
        const floatingControls = document.createElement('div');
        floatingControls.className = 'floating-top-controls';
        floatingControls.appendChild(cvPill);
        floatingControls.appendChild(langBtn);
        floatingControls.appendChild(themeBtn);
        document.body.appendChild(floatingControls);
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
                btn.textContent = t('btn.copied', 'Copied \u2713');
                btn.classList.add('is-copied');
                clearTimeout(btn._copyTimer);
                btn._copyTimer = setTimeout(() => {
                    btn.classList.remove('is-copied');
                    btn.textContent = t('btn.copy', 'Copy');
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
})();
