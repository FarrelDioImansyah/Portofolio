/* Project category filter + high-performance scroll reveal */
(function () {
    const filterButtons = document.querySelectorAll('.project-filter');
    const projectObjects = document.querySelectorAll('.project-object');
    const revealElements = document.querySelectorAll('.reveal');

    /* ============================================
       SCROLL REVEAL (IntersectionObserver)
       ============================================ */
    if ('IntersectionObserver' in window) {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -40px 0px'
        };

        const revealObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target);
                }
            });
        }, observerOptions);

        revealElements.forEach(el => revealObserver.observe(el));

        let batchIndex = 0;
        const projectObserver = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !entry.target.classList.contains('is-hidden')) {
                    entry.target.style.setProperty('--stagger-delay', (batchIndex * 0.08) + 's');
                    batchIndex++;
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target);
                }
            });
        }, observerOptions);

        projectObjects.forEach(card => projectObserver.observe(card));
    } else {
        // Fallback bila browser lawas
        revealElements.forEach(el => el.classList.add('is-visible'));
        projectObjects.forEach((card, i) => {
            card.style.setProperty('--stagger-delay', (i * 0.08) + 's');
            card.classList.add('is-visible');
        });
    }

    /* ============================================
       SMOOTH CATEGORY FILTER
       ============================================ */
    let isFiltering = false;

    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            if (isFiltering || button.classList.contains('active')) return;
            const filter = button.dataset.filter;

            filterButtons.forEach(btn => {
                const isActive = btn === button;
                btn.classList.toggle('active', isActive);
                btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
            });

            isFiltering = true;

            const toHide = [];
            const toShow = [];

            projectObjects.forEach(card => {
                const match = filter === 'all' || card.dataset.category === filter;
                const isCurrentlyVisible = !card.classList.contains('is-hidden');

                if (!match && isCurrentlyVisible) {
                    toHide.push(card);
                    card.classList.add('is-leaving');
                } else if (match) {
                    toShow.push(card);
                }
            });

            const exitDuration = toHide.length > 0 ? 200 : 0;

            setTimeout(() => {
                toHide.forEach(card => {
                    card.classList.add('is-hidden');
                    card.classList.remove('is-leaving', 'is-visible', 'filter-entering');
                });

                toShow.forEach((card, idx) => {
                    card.classList.remove('is-hidden', 'is-leaving', 'is-visible', 'filter-entering');
                    card.style.setProperty('--stagger-delay', (idx * 0.06) + 's');
                });

                requestAnimationFrame(() => {
                    toShow.forEach(card => {
                        card.classList.add('is-visible', 'filter-entering');
                    });

                    setTimeout(() => {
                        toShow.forEach(card => card.classList.remove('filter-entering'));
                        isFiltering = false;
                    }, 600);
                });
            }, exitDuration);
        });
    });

    /* ============================================
       NAVIGASI DETAIL PROJECT
       ============================================ */
    function openProjectDetail(projectId) {
        if (!projectId) return;
        window.location.href = 'project-detail.html?id=' + encodeURIComponent(projectId);
    }

    projectObjects.forEach(project => {
        project.addEventListener('click', () => {
            openProjectDetail(project.dataset.projectId);
        });

        project.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openProjectDetail(project.dataset.projectId);
            }
        });
    });

    const highlightVisual = document.querySelector('.highlight-visual');
    if (highlightVisual) {
        highlightVisual.style.cursor = 'pointer';
        highlightVisual.addEventListener('click', () => {
            openProjectDetail('petangan-wilangan');
        });
    }

    /* ============================================
       BEYOND THE CODE — FILTER & GALLERY MODAL
       ============================================ */
    const galleryFilterButtons = document.querySelectorAll('.gallery-filter');
    const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
    const galleryModal = document.getElementById('galleryModal');
    const gmMedia = document.getElementById('gmMedia');
    const gmTag = document.getElementById('gmTag');
    const gmMeta = document.getElementById('gmMeta');
    const gmTitle = document.getElementById('gmTitle');
    const gmDesc = document.getElementById('gmDesc');
    const gmStoryWrap = document.getElementById('gmStoryWrap');
    const gmStory = document.getElementById('gmStory');
    const gmTools = document.getElementById('gmTools');
    const gmClose = document.getElementById('gmClose');
    const gmPrev = document.getElementById('gmPrev');
    const gmNext = document.getElementById('gmNext');

    galleryFilterButtons.forEach(button => {
        button.addEventListener('click', () => {
            if (button.classList.contains('active')) return;
            const filter = button.dataset.galleryFilter;

            galleryFilterButtons.forEach(btn => {
                const isActive = btn === button;
                btn.classList.toggle('active', isActive);
                btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
            });

            galleryItems.forEach(item => {
                const match = filter === 'all' || item.dataset.galleryCategory === filter;
                item.classList.toggle('is-hidden', !match);
                if (match) {
                    item.classList.add('is-visible');
                }
            });
        });
    });

    if (galleryItems.length > 0 && galleryModal) {
        let activeGalleryIndex = 0;

        function getVisibleGalleryItems() {
            const visible = galleryItems.filter(item => !item.classList.contains('is-hidden'));
            return visible.length > 0 ? visible : galleryItems;
        }

        function syncGalleryModalCopy(item) {
            if (!item) return;
            const tag = item.dataset.galleryTag || '';
            const meta = item.dataset.galleryMeta || '';
            const title = item.dataset.galleryTitle || '';
            const desc = item.dataset.galleryDesc || '';
            const story = item.dataset.galleryStory || '';
            const tools = (item.dataset.galleryTools || '').split(',').map(t => t.trim()).filter(Boolean);

            if (gmTag) gmTag.textContent = tag;
            if (gmMeta) gmMeta.textContent = meta;
            if (gmTitle) gmTitle.textContent = title;
            if (gmDesc) gmDesc.textContent = desc;
            if (gmStoryWrap && gmStory) {
                if (story) {
                    gmStory.textContent = story;
                    gmStoryWrap.hidden = false;
                } else {
                    gmStory.textContent = '';
                    gmStoryWrap.hidden = true;
                }
            }

            if (gmTools) {
                gmTools.textContent = '';
                tools.forEach(tool => {
                    const span = document.createElement('span');
                    span.textContent = tool;
                    gmTools.appendChild(span);
                });
            }
        }

        function renderGalleryModal(index) {
            const visibleItems = getVisibleGalleryItems();
            activeGalleryIndex = (index + visibleItems.length) % visibleItems.length;
            const item = visibleItems[activeGalleryIndex];
            const title = item.dataset.galleryTitle || '';
            const type = item.dataset.galleryType || 'placeholder';
            const src = item.dataset.gallerySrc || '';

            syncGalleryModalCopy(item);

            if (gmMedia) {
                gmMedia.textContent = '';
                gmMedia.className = 'gallery-modal-media';

                const images = item.dataset.galleryImages
                    ? item.dataset.galleryImages.split(',').map(s => s.trim()).filter(Boolean)
                    : (src ? [src] : []);

                if (type === 'image' && images.length > 0) {
                    const img = document.createElement('img');
                    img.src = images[0];
                    img.alt = title;
                    gmMedia.appendChild(img);

                    if (images.length > 1) {
                        const thumbStrip = document.createElement('div');
                        thumbStrip.className = 'gallery-modal-strip';
                        images.forEach((imgSrc, idx) => {
                            const thumbBtn = document.createElement('button');
                            thumbBtn.type = 'button';
                            thumbBtn.className = 'gallery-modal-thumb-btn' + (idx === 0 ? ' active' : '');
                            thumbBtn.setAttribute('aria-label', `View image ${idx + 1}`);
                            const thumbImg = document.createElement('img');
                            thumbImg.src = imgSrc;
                            thumbImg.alt = `${title} ${idx + 1}`;
                            thumbBtn.appendChild(thumbImg);
                            thumbBtn.addEventListener('click', (e) => {
                                e.stopPropagation();
                                img.src = imgSrc;
                                thumbStrip.querySelectorAll('.gallery-modal-thumb-btn').forEach((b, i) => {
                                    b.classList.toggle('active', i === idx);
                                });
                            });
                            thumbStrip.appendChild(thumbBtn);
                        });
                        gmMedia.appendChild(thumbStrip);
                    }
                } else if (type === 'youtube' && src) {
                    const iframe = document.createElement('iframe');
                    iframe.src = src;
                    iframe.title = title;
                    iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
                    iframe.allowFullscreen = true;
                    gmMedia.appendChild(iframe);
                } else {
                    const gradientClass = Array.from(item.classList).find(c => c.startsWith('gradient-')) || 'gradient-1';
                    gmMedia.classList.add(gradientClass);
                    const iconClone = item.querySelector('.gallery-icon');
                    if (iconClone) {
                        gmMedia.appendChild(iconClone.cloneNode(true));
                    }
                    const note = document.createElement('span');
                    note.className = 'gallery-modal-placeholder-note';
                    note.textContent = 'Contoh preview — siap diisi foto atau video karyamu';
                    gmMedia.appendChild(note);
                }
            }
        }

        function openGalleryModal(index) {
            renderGalleryModal(index);
            galleryModal.hidden = false;
            galleryModal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
        }

        function closeGalleryModal() {
            galleryModal.hidden = true;
            galleryModal.setAttribute('aria-hidden', 'true');
            if (gmMedia) gmMedia.textContent = '';
            document.body.style.overflow = '';
        }

        galleryItems.forEach(item => {
            item.addEventListener('click', () => {
                const visibleIndex = getVisibleGalleryItems().indexOf(item);
                openGalleryModal(visibleIndex >= 0 ? visibleIndex : 0);
            });
            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    const visibleIndex = getVisibleGalleryItems().indexOf(item);
                    openGalleryModal(visibleIndex >= 0 ? visibleIndex : 0);
                }
            });
        });

        if (gmClose) gmClose.addEventListener('click', closeGalleryModal);
        if (gmPrev) gmPrev.addEventListener('click', () => renderGalleryModal(activeGalleryIndex - 1));
        if (gmNext) gmNext.addEventListener('click', () => renderGalleryModal(activeGalleryIndex + 1));

        galleryModal.addEventListener('click', (e) => {
            if (e.target === galleryModal) closeGalleryModal();
        });

        document.addEventListener('keydown', (e) => {
            if (galleryModal.hidden) return;
            if (e.key === 'Escape') closeGalleryModal();
            else if (e.key === 'ArrowLeft') renderGalleryModal(activeGalleryIndex - 1);
            else if (e.key === 'ArrowRight') renderGalleryModal(activeGalleryIndex + 1);
        });

        window.addEventListener('portfolio:langchange', () => {
            if (galleryModal.hidden) return;
            const visibleItems = getVisibleGalleryItems();
            const item = visibleItems[activeGalleryIndex];
            syncGalleryModalCopy(item);
        });
    }
})();
