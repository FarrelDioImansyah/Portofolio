/* Render data detail project berdasarkan query ?id=... */
(function () {
    const dataMap = window.PROJECTS_DATA || {};
    const keys = Object.keys(dataMap);
    if (keys.length === 0) return;

    const params = new URLSearchParams(window.location.search);
    const requestedId = params.get('id');
    const activeId = (requestedId && dataMap[requestedId]) ? requestedId : keys[0];
    const project = dataMap[activeId];

    document.title = project.title + ' | Farrel Dio Imansyah';

    const setText = function (id, value) {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    };

    setText('pdNavLabel', '// ' + project.title);
    setText('pdMetaLabel', '// ' + (project.metaLabel || project.category) + ' \u2022 ' + project.year);
    setText('pdSummary', project.summary);
    setText('pdWindowUrl', project.url);
    setText('pdRole', project.role);
    setText('pdCategory', project.category);
    setText('pdTimeline', (project.timeline && project.timeline !== project.year) ? (project.year + ' \u2022 ' + project.timeline) : project.year);
    setText('pdStatus', project.status);
    setText('pdOverview', project.overview);
    setText('pdSolution', project.solution);

    const titleEl = document.getElementById('pdTitle');
    if (titleEl) {
        titleEl.textContent = '';
        titleEl.appendChild(document.createTextNode(project.titlePrefix + ' '));
        const em = document.createElement('em');
        em.textContent = project.em;
        titleEl.appendChild(em);
    }

    const screenEl = document.getElementById('pdWindowScreen');
    if (screenEl) {
        if (project.youtubeUrl) {
            screenEl.className = 'mock-window-screen has-media ' + project.gradient;
            screenEl.textContent = '';
            const iframe = document.createElement('iframe');
            iframe.src = project.youtubeUrl;
            iframe.title = project.title + ' Video Demo';
            iframe.loading = 'lazy';
            iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
            iframe.referrerPolicy = 'strict-origin-when-cross-origin';
            iframe.allowFullscreen = true;
            screenEl.appendChild(iframe);
        } else if (project.thumbnail) {
            screenEl.className = 'mock-window-screen has-media ' + project.gradient;
            screenEl.textContent = '';
            const img = document.createElement('img');
            img.src = project.thumbnail;
            img.alt = project.title;
            img.loading = 'lazy';
            screenEl.appendChild(img);
        } else {
            screenEl.className = 'mock-window-screen ' + project.gradient;
            const iconWrap = document.getElementById('pdScreenIcon');
            if (iconWrap) {
                iconWrap.innerHTML = project.icon;
            }
        }
    }

    const liveBtn = document.getElementById('pdLiveBtn');
    const repoBtn = document.getElementById('pdRepoBtn');
    const unityRepoBtn = document.getElementById('pdUnityRepoBtn');
    if (liveBtn) {
        if (project.liveUrl && project.liveUrl !== '#') {
            liveBtn.href = project.liveUrl;
            if (project.liveLabel) {
                liveBtn.textContent = project.liveLabel;
            }
        } else {
            liveBtn.hidden = true;
        }
    }
    if (repoBtn) {
        if (project.repoUrl && project.repoUrl !== '#') {
            repoBtn.href = project.repoUrl;
            if (project.unityRepoUrl && project.unityRepoUrl !== '#') {
                repoBtn.textContent = 'GitHub (Website)';
            }
        } else {
            repoBtn.hidden = true;
        }
    }
    if (unityRepoBtn) {
        if (project.unityRepoUrl && project.unityRepoUrl !== '#') {
            unityRepoBtn.href = project.unityRepoUrl;
            unityRepoBtn.hidden = false;
        } else {
            unityRepoBtn.hidden = true;
        }
    }

    /* Documentation Gallery & Lightbox */
    const gallerySection = document.getElementById('pdGallerySection');
    const galleryGrid = document.getElementById('pdGalleryGrid');
    const lightbox = document.getElementById('pdLightbox');
    const lightboxImg = document.getElementById('pdLightboxImg');
    const lightboxCaption = document.getElementById('pdLightboxCaption');
    const lightboxClose = document.getElementById('pdLightboxClose');
    const lightboxPrev = document.getElementById('pdLightboxPrev');
    const lightboxNext = document.getElementById('pdLightboxNext');

    if (gallerySection && galleryGrid && Array.isArray(project.gallery) && project.gallery.length > 0) {
        gallerySection.hidden = false;
        galleryGrid.textContent = '';
        let currentPhotoIndex = 0;

        const updateLightbox = function (index) {
            currentPhotoIndex = (index + project.gallery.length) % project.gallery.length;
            if (lightboxImg) {
                lightboxImg.src = project.gallery[currentPhotoIndex];
                lightboxImg.alt = project.title + ' Documentation ' + (currentPhotoIndex + 1);
            }
            if (lightboxCaption) {
                lightboxCaption.textContent = project.title + ' — ' + (currentPhotoIndex + 1) + ' / ' + project.gallery.length;
            }
        };

        const openLightbox = function (index) {
            if (!lightbox) return;
            updateLightbox(index);
            lightbox.hidden = false;
            lightbox.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
        };

        const closeLightbox = function () {
            if (!lightbox) return;
            lightbox.hidden = true;
            lightbox.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = '';
        };

        project.gallery.forEach(function (src, index) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'pd-gallery-card';
            btn.setAttribute('aria-label', 'View documentation ' + (index + 1));

            const img = document.createElement('img');
            img.src = src;
            img.alt = project.title + ' Documentation ' + (index + 1);
            img.loading = 'lazy';

            const badge = document.createElement('span');
            badge.className = 'pd-gallery-index';
            badge.textContent = String(index + 1).padStart(2, '0');

            btn.appendChild(img);
            btn.appendChild(badge);
            btn.addEventListener('click', function () {
                openLightbox(index);
            });
            galleryGrid.appendChild(btn);
        });

        if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
        if (lightboxPrev) lightboxPrev.addEventListener('click', function () { updateLightbox(currentPhotoIndex - 1); });
        if (lightboxNext) lightboxNext.addEventListener('click', function () { updateLightbox(currentPhotoIndex + 1); });
        if (lightbox) {
            lightbox.addEventListener('click', function (e) {
                if (e.target === lightbox) closeLightbox();
            });
        }
        document.addEventListener('keydown', function (e) {
            if (!lightbox || lightbox.hidden) return;
            if (e.key === 'Escape') closeLightbox();
            else if (e.key === 'ArrowLeft') updateLightbox(currentPhotoIndex - 1);
            else if (e.key === 'ArrowRight') updateLightbox(currentPhotoIndex + 1);
        });
    }

    const featuresEl = document.getElementById('pdFeatures');
    if (featuresEl) {
        featuresEl.textContent = '';
        project.features.forEach(function (feat) {
            const li = document.createElement('li');
            li.textContent = feat;
            featuresEl.appendChild(li);
        });
    }

    const tagsEl = document.getElementById('pdTags');
    if (tagsEl) {
        tagsEl.textContent = '';
        project.tags.forEach(function (tag) {
            const span = document.createElement('span');
            span.textContent = tag;
            tagsEl.appendChild(span);
        });
    }

    const contribWrap = document.getElementById('pdContributionWrap');
    const contribEl = document.getElementById('pdContributions');
    if (contribWrap && contribEl && Array.isArray(project.contributions) && project.contributions.length > 0) {
        if (project.extraSectionLabel) setText('pdContributionLabel', project.extraSectionLabel);
        if (project.extraSectionTitle) setText('pdContributionTitle', project.extraSectionTitle);
        contribEl.textContent = '';
        project.contributions.forEach(function (item) {
            const li = document.createElement('li');
            li.textContent = item;
            contribEl.appendChild(li);
        });
        contribWrap.hidden = false;
    }

    const transitionSection = document.getElementById('pdTransitionSection');
    if (transitionSection && project.transition) {
        setText('pdTransitionQuote', project.transition.quote || '');
        setText('pdTransitionText', project.transition.text || '');
        transitionSection.hidden = false;
    }

    /* Next / Prev navigation */
    const currentIndex = keys.indexOf(activeId);
    const prevKey = keys[(currentIndex - 1 + keys.length) % keys.length];
    const nextKey = keys[(currentIndex + 1) % keys.length];

    const prevLink = document.getElementById('pdPrevLink');
    const nextLink = document.getElementById('pdNextLink');
    if (prevLink) prevLink.href = 'project-detail.html?id=' + encodeURIComponent(prevKey);
    if (nextLink) nextLink.href = 'project-detail.html?id=' + encodeURIComponent(nextKey);
    setText('pdPrevTitle', dataMap[prevKey].title);
    setText('pdNextTitle', dataMap[nextKey].title);
})();
