// ============================================
// FARREL DIO IMANSYAH - PORTFOLIO JS
// Circular Wheel Navigation & Kinetic Word Reveal
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    const pages = [
        { id: 'profile', file: 'about.html', title: 'Profile | Farrel Dio Imansyah' },
        { id: 'home',    file: 'index.html', title: 'Farrel Dio Imansyah | Creative Technologist' },
        { id: 'project', file: 'projects.html', title: 'Project | Farrel Dio Imansyah' },
        { id: 'contact', file: 'contact.html', title: 'Contact' }
    ];

    const wheelItems = document.querySelectorAll('.wheel-item');
    const pageViews = document.querySelectorAll('.page-view');
    const WHEEL_RADIUS = 321; // Radius lingkaran jalur navbar
    const ANGLE_STEP = 20.5;  // Jarak derajat antar ikon sepanjang busur

    const isMobile = () => window.innerWidth <= 860;

    // Tentukan index awal (cek hash e.g. #project atau query param ?view=project)
    let activeIndex = 1;
    const initialHash = (window.location.hash || '').replace('#', '').toLowerCase();
    const urlParams = new URLSearchParams(window.location.search);
    const viewParam = (urlParams.get('view') || urlParams.get('page') || '').toLowerCase();
    const targetView = initialHash || viewParam;

    if (targetView) {
        const idx = pages.findIndex(p => p.id === targetView);
        if (idx !== -1) activeIndex = idx;
    } else {
        const bodyPage = document.body.getAttribute('data-page');
        if (bodyPage) {
            const idx = pages.findIndex(p => p.id === bodyPage);
            if (idx !== -1) activeIndex = idx;
        }
    }

    // ============================================
    // WORD REVEAL ANIMATION SYSTEM
    // ============================================
    const START_OPACITY = 0.15;
    const SPREAD = 0.8;
    const WORD_DURATION = 0.2;
    const ANIMATION_DURATION = 950; // ms

    function getWordProgressRange(index, count) {
        const start = count <= 1 ? 0 : (index / (count - 1)) * SPREAD;
        return {
            start,
            end: Math.min(1, start + WORD_DURATION),
        };
    }

    function getWordOpacity(progress, range, startOpacity = START_OPACITY) {
        if (progress <= range.start) return startOpacity;
        if (progress >= range.end) return 1;
        const wordProgress = (progress - range.start) / (range.end - range.start);
        return startOpacity + (1 - startOpacity) * wordProgress;
    }

    // Split text di elemen [data-word-reveal] menjadi <span> per kata
    const revealElements = document.querySelectorAll('[data-word-reveal]');
    revealElements.forEach(el => {
        const fragment = document.createDocumentFragment();
        const childNodes = Array.from(el.childNodes);

        childNodes.forEach(node => {
            if (node.nodeType === Node.TEXT_NODE) {
                const words = node.textContent.split(/(\s+)/);
                words.forEach(part => {
                    if (/^\s+$/.test(part)) {
                        fragment.appendChild(document.createTextNode(part));
                    } else if (part.length > 0) {
                        const span = document.createElement('span');
                        span.classList.add('wr-word');
                        span.style.opacity = START_OPACITY;
                        span.textContent = part;
                        fragment.appendChild(span);
                    }
                });
            } else if (node.nodeName === 'BR') {
                fragment.appendChild(node.cloneNode());
            } else {
                const clone = node.cloneNode(false);
                const innerWords = (node.textContent || '').split(/(\s+)/);
                innerWords.forEach(part => {
                    if (/^\s+$/.test(part)) {
                        clone.appendChild(document.createTextNode(part));
                    } else if (part.length > 0) {
                        const span = document.createElement('span');
                        span.classList.add('wr-word');
                        span.style.opacity = START_OPACITY;
                        span.textContent = part;
                        clone.appendChild(span);
                    }
                });
                fragment.appendChild(clone);
            }
        });

        el.innerHTML = '';
        el.appendChild(fragment);
    });

    const activeAnimations = new Map();

    function triggerWordReveal(pageView) {
        if (!pageView) return;
        const els = pageView.querySelectorAll('[data-word-reveal]');
        els.forEach(el => {
            const words = Array.from(el.querySelectorAll('.wr-word'));
            const count = words.length;
            if (count === 0) return;

            const ranges = words.map((_, i) => getWordProgressRange(i, count));

            if (activeAnimations.has(el)) {
                cancelAnimationFrame(activeAnimations.get(el));
            }

            const startTime = performance.now() + 120;

            function frame(now) {
                if (now < startTime) {
                    activeAnimations.set(el, requestAnimationFrame(frame));
                    return;
                }

                const elapsed = now - startTime;
                const progress = Math.min(1, Math.max(0, elapsed / ANIMATION_DURATION));

                for (let i = 0; i < count; i++) {
                    const op = getWordOpacity(progress, ranges[i], START_OPACITY);
                    words[i].style.opacity = op;
                }

                if (progress < 1) {
                    activeAnimations.set(el, requestAnimationFrame(frame));
                } else {
                    activeAnimations.delete(el);
                }
            }

            activeAnimations.set(el, requestAnimationFrame(frame));
        });
    }

    function resetWordReveal(pageView) {
        if (!pageView) return;
        const els = pageView.querySelectorAll('[data-word-reveal]');
        els.forEach(el => {
            if (activeAnimations.has(el)) {
                cancelAnimationFrame(activeAnimations.get(el));
                activeAnimations.delete(el);
            }
            const words = el.querySelectorAll('.wr-word');
            words.forEach(w => {
                w.style.opacity = START_OPACITY;
            });
        });
    }

    // ============================================
    // CIRCULAR WHEEL NAVIGATION
    // Urutan: 0: Profile, 1: Home, 2: Project, 3: Contact
    // ============================================
    function updateWheelPositions(index, animate = true) {
        wheelItems.forEach((item, i) => {
            const offset = i - index; // -1 untuk Profile saat Home aktif (ke atas), +1 untuk Project (ke bawah)
            const angleDeg = -offset * ANGLE_STEP;

            if (!animate) {
                item.style.transition = 'none';
            } else {
                item.style.transition = 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.3s ease';
            }

            // Gerakkan sepanjang busur lingkaran dan jaga ikon tetap tegak lurus
            item.style.transform = `rotate(${angleDeg}deg) translateX(-${WHEEL_RADIUS}px) rotate(${-angleDeg}deg)`;
            item.classList.toggle('active', i === index);
            item.setAttribute('aria-current', i === index ? 'page' : 'false');
        });

        if (!animate) {
            void document.body.offsetHeight;
            wheelItems.forEach(item => {
                item.style.transition = '';
            });
        }
    }

    // Ganti halaman aktif dengan transisi arah (naik/turun)
    function setActivePage(newIndex, pushHistory = true) {
        if (newIndex < 0 || newIndex >= pages.length) return;
        const prevIndex = activeIndex;
        activeIndex = newIndex;

        // Gerakkan roda
        updateWheelPositions(activeIndex, true);

        // Transisi tampilan halaman
        const targetId = pages[activeIndex].id;
        pageViews.forEach((view) => {
            const viewId = view.getAttribute('data-view');
            if (viewId === targetId) {
                view.classList.remove('exit-up', 'exit-down');
                view.classList.add('active');
                triggerWordReveal(view); // Picu animasi teks menyala
            } else {
                view.classList.remove('active');
                resetWordReveal(view);
                if (newIndex > prevIndex) {
                    view.classList.add('exit-up');
                    view.classList.remove('exit-down');
                } else if (newIndex < prevIndex) {
                    view.classList.add('exit-down');
                    view.classList.remove('exit-up');
                }
            }
        });

        document.title = pages[activeIndex].title;
        document.body.setAttribute('data-page', targetId);

        if (pushHistory) {
            try {
                window.history.pushState({ pageIndex: activeIndex }, pages[activeIndex].title, pages[activeIndex].file);
            } catch (err) {
                // Ignore local file protocol restrictions
            }
        }
    }

    // Inisialisasi posisi roda dan view awal
    if (activeIndex !== 1) {
        setActivePage(activeIndex, false);
        updateWheelPositions(activeIndex, false);
    } else {
        updateWheelPositions(activeIndex, false);
        const initialView = document.querySelector('.page-view.active');
        if (initialView) {
            triggerWordReveal(initialView);
        }
    }

    // Scroll otomatis ke section tujuan jika di perangkat mobile
    if (isMobile() && targetView) {
        const targetEl = document.getElementById(targetView);
        if (targetEl) {
            setTimeout(() => {
                targetEl.scrollIntoView({ behavior: 'smooth' });
            }, 120);
        }
    }

    // Listener hash navigation (mis. back/forward atau link ber-hash)
    window.addEventListener('hashchange', () => {
        const newHash = (window.location.hash || '').replace('#', '').toLowerCase();
        const idx = pages.findIndex(p => p.id === newHash);
        if (idx !== -1 && idx !== activeIndex) {
            if (isMobile()) {
                const targetEl = document.getElementById(newHash);
                if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth' });
            } else {
                setActivePage(idx, false);
            }
        }
    });

    // Event klik ikon di roda navigasi
    wheelItems.forEach((item, index) => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            if (index !== activeIndex) {
                setActivePage(index, true);
            }
        });
    });

    // Event tombol "Contact Me" di Home
    document.querySelectorAll('[data-nav-target]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetId = btn.getAttribute('data-nav-target');
            if (isMobile()) {
                const targetEl = document.getElementById(targetId);
                if (targetEl) {
                    e.preventDefault();
                    targetEl.scrollIntoView({ behavior: 'smooth' });
                }
            } else {
                const targetIndex = pages.findIndex(p => p.id === targetId);
                if (targetIndex !== -1) {
                    e.preventDefault();
                    setActivePage(targetIndex, true);
                }
            }
        });
    });

    // Event klik menu navbar di HP
    document.querySelectorAll('.mobile-menu-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('data-target');
            const targetEl = document.getElementById(targetId);
            if (targetEl) {
                targetEl.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // Scroll Spy & Scroll Text Reveal untuk HP
    if ('IntersectionObserver' in window) {
        const mobileLinks = document.querySelectorAll('.mobile-menu-link');
        const scrollSpyObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const id = entry.target.id;

                    // Picu teks menyala saat discroll ke view tersebut di HP
                    triggerWordReveal(entry.target);

                    if (isMobile()) {
                        mobileLinks.forEach(link => {
                            link.classList.toggle('active', link.getAttribute('data-target') === id);
                        });
                    }
                }
            });
        }, { threshold: 0.35 });

        pageViews.forEach(view => scrollSpyObserver.observe(view));
    }

    // Navigasi scroll mouse di Desktop (hanya aktif di layar desktop)
    let scrollLocked = false;
    window.addEventListener('wheel', (e) => {
        if (isMobile()) return; // Biarkan scroll normal di HP
        if (scrollLocked) return;
        if (Math.abs(e.deltaY) < 25) return;

        if (e.deltaY > 0 && activeIndex < pages.length - 1) {
            scrollLocked = true;
            setActivePage(activeIndex + 1, true);
            setTimeout(() => { scrollLocked = false; }, 650);
        } else if (e.deltaY < 0 && activeIndex > 0) {
            scrollLocked = true;
            setActivePage(activeIndex - 1, true);
            setTimeout(() => { scrollLocked = false; }, 650);
        }
    }, { passive: true });

    // Navigasi tombol panah keyboard di Desktop
    window.addEventListener('keydown', (e) => {
        if (isMobile()) return;
        if (e.key === 'ArrowDown' || e.key === 'PageDown') {
            if (activeIndex < pages.length - 1) {
                e.preventDefault();
                setActivePage(activeIndex + 1, true);
            }
        } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
            if (activeIndex > 0) {
                e.preventDefault();
                setActivePage(activeIndex - 1, true);
            }
        }
    });

    // Tombol Back/Forward browser
    window.addEventListener('popstate', (e) => {
        if (e.state && typeof e.state.pageIndex === 'number') {
            setActivePage(e.state.pageIndex, false);
        } else {
            const currentFile = window.location.pathname.split('/').pop().toLowerCase() || 'index.html';
            const idx = pages.findIndex(p => p.file === currentFile);
            if (idx !== -1) {
                setActivePage(idx, false);
            }
        }
    });

    // Putar ulang animasi hero & word reveal saat masuk dari Portal Monitor 3D
    window.addEventListener('portfolio:entered', (e) => {
        const targetId = (e && e.detail && e.detail.view) || '';
        const targetViewEl = (targetId && document.querySelector(`.page-view[data-view="${targetId}"]`))
            || document.querySelector('.page-view.active');
        if (!targetViewEl) return;

        resetWordReveal(targetViewEl);
        if (targetViewEl.classList.contains('active')) {
            targetViewEl.classList.remove('active');
            void targetViewEl.offsetWidth;
            targetViewEl.classList.add('active');
        }
        triggerWordReveal(targetViewEl);
    });
});
