/* Kinetic Word Reveal (sama seperti animasi teks di Home) */
(function () {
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

    function getWordOpacity(progress, range) {
        if (progress <= range.start) return START_OPACITY;
        if (progress >= range.end) return 1;
        const wordProgress = (progress - range.start) / (range.end - range.start);
        return START_OPACITY + (1 - START_OPACITY) * wordProgress;
    }

    function splitIntoWords(el) {
        if (!el || el.dataset.wrSplit === 'true') return;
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
        el.dataset.wrSplit = 'true';
    }

    const activeAnimations = new Map();

    function animateContainer(container, delayMs = 80) {
        if (!container) return;
        const words = Array.from(container.querySelectorAll('.wr-word'));
        const count = words.length;
        if (count === 0) return;

        const ranges = words.map((_, i) => getWordProgressRange(i, count));

        if (activeAnimations.has(container)) {
            cancelAnimationFrame(activeAnimations.get(container));
        }

        // Durasi proporsional agar teks panjang tetap mengalir halus dan tidak terlalu cepat
        const duration = Math.min(2200, Math.max(ANIMATION_DURATION, count * 18));
        const startTime = performance.now() + delayMs;

        function frame(now) {
            if (now < startTime) {
                activeAnimations.set(container, requestAnimationFrame(frame));
                return;
            }

            const elapsed = now - startTime;
            const progress = Math.min(1, Math.max(0, elapsed / duration));

            for (let i = 0; i < count; i++) {
                words[i].style.opacity = getWordOpacity(progress, ranges[i]);
            }

            if (progress < 1) {
                activeAnimations.set(container, requestAnimationFrame(frame));
            } else {
                activeAnimations.delete(container);
            }
        }

        activeAnimations.set(container, requestAnimationFrame(frame));
    }

    function initDetailPageWordReveal() {
        if (!document.body.classList.contains('detail-page')) return;

        const selector = [
            '[data-word-reveal]',
            '.detail-hero .page-title',
            '.detail-hero .page-subtitle',
            '.profile-desc',
            '.section-heading',
            '.about-content p',
            '.about-intro p',
            '.about-cta p',
            '.highlight-info h3',
            '.highlight-info p',
            '.pd-body-text',
            '.contact-info p'
        ].join(', ');

        const containers = Array.from(document.querySelectorAll('.detail-hero, .detail-section'));
        const activeContainers = [];

        containers.forEach(container => {
            const targets = Array.from(container.querySelectorAll(selector));
            if (targets.length === 0) return;
            targets.forEach(el => splitIntoWords(el));
            activeContainers.push(container);
        });

        if (activeContainers.length === 0) return;

        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries, obs) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        animateContainer(entry.target, 80);
                        obs.unobserve(entry.target);
                    }
                });
            }, {
                threshold: 0.15,
                rootMargin: '0px 0px -30px 0px'
            });

            activeContainers.forEach(container => observer.observe(container));
        } else {
            activeContainers.forEach(container => animateContainer(container, 80));
        }

        /* Scroll reveal untuk elemen .reveal di halaman selain projects.html */
        const revealEls = Array.from(document.querySelectorAll('.reveal:not(.is-visible)'));
        if (revealEls.length > 0 && !document.body.classList.contains('projects-page')) {
            if ('IntersectionObserver' in window) {
                const revealObserver = new IntersectionObserver((entries, obs) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('is-visible');
                            obs.unobserve(entry.target);
                        }
                    });
                }, {
                    threshold: 0.1,
                    rootMargin: '0px 0px -30px 0px'
                });
                revealEls.forEach(el => revealObserver.observe(el));
            } else {
                revealEls.forEach(el => el.classList.add('is-visible'));
            }
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initDetailPageWordReveal);
    } else {
        initDetailPageWordReveal();
    }
})();
