/* Render data detail project berdasarkan query ?id=... dengan dukungan EN / ID */
(function () {
    const dataMap = window.PROJECTS_DATA || {};
    const keys = Object.keys(dataMap);
    if (keys.length === 0) return;

    const params = new URLSearchParams(window.location.search);
    const requestedId = params.get('id');
    const activeId = (requestedId && dataMap[requestedId]) ? requestedId : keys[0];
    const project = dataMap[activeId];

    const i18n = window.PortfolioI18n || null;
    const t = function (key, fallback) {
        return i18n ? i18n.t(key, fallback) : (fallback || key);
    };

    function getLocalizedProject(item, lang) {
        const useEn = (lang === 'en') && item && item.en;
        return useEn ? Object.assign({}, item, item.en) : item;
    }

    let currentLang = i18n ? i18n.getLang() : 'id';
    let activeTitle = getLocalizedProject(project, currentLang).title;

    const setText = function (id, value) {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    };

    /* Visual Showcase (initialized once so iframe does not reload on lang toggle) */
    const screenEl = document.getElementById('pdWindowScreen');
    if (screenEl) {
        if (project.youtubeUrl) {
            screenEl.className = 'mock-window-screen has-media ' + project.gradient;
            screenEl.textContent = '';
            const iframe = document.createElement('iframe');
            iframe.src = project.youtubeUrl;
            iframe.title = activeTitle + ' Video Demo';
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
            img.alt = activeTitle;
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

    const tagsEl = document.getElementById('pdTags');
    if (tagsEl) {
        tagsEl.textContent = '';
        project.tags.forEach(function (tag) {
            const span = document.createElement('span');
            span.textContent = tag;
            tagsEl.appendChild(span);
        });
    }

    /* Documentation Gallery & Lightbox (initialized once) */
    const gallerySection = document.getElementById('pdGallerySection');
    const galleryGrid = document.getElementById('pdGalleryGrid');
    const lightbox = document.getElementById('pdLightbox');
    const lightboxImg = document.getElementById('pdLightboxImg');
    const lightboxCaption = document.getElementById('pdLightboxCaption');
    const lightboxClose = document.getElementById('pdLightboxClose');
    const lightboxPrev = document.getElementById('pdLightboxPrev');
    const lightboxNext = document.getElementById('pdLightboxNext');
    let currentPhotoIndex = 0;

    const updateLightbox = function (index) {
        if (!Array.isArray(project.gallery) || project.gallery.length === 0) return;
        currentPhotoIndex = (index + project.gallery.length) % project.gallery.length;
        if (lightboxImg) {
            lightboxImg.src = project.gallery[currentPhotoIndex];
            lightboxImg.alt = activeTitle + ' Documentation ' + (currentPhotoIndex + 1);
        }
        if (lightboxCaption) {
            lightboxCaption.textContent = activeTitle + ' — ' + (currentPhotoIndex + 1) + ' / ' + project.gallery.length;
        }
    };

    if (gallerySection && galleryGrid && Array.isArray(project.gallery) && project.gallery.length > 0) {
        gallerySection.hidden = false;
        galleryGrid.textContent = '';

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
            img.alt = activeTitle + ' Documentation ' + (index + 1);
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

    const currentIndex = keys.indexOf(activeId);
    const prevKey = keys[(currentIndex - 1 + keys.length) % keys.length];
    const nextKey = keys[(currentIndex + 1) % keys.length];
    const prevLink = document.getElementById('pdPrevLink');
    const nextLink = document.getElementById('pdNextLink');
    if (prevLink) prevLink.href = 'project-detail.html?id=' + encodeURIComponent(prevKey);
    if (nextLink) nextLink.href = 'project-detail.html?id=' + encodeURIComponent(nextKey);

    function renderProjectText(lang) {
        currentLang = (lang === 'id') ? 'id' : 'en';
        const localized = getLocalizedProject(project, currentLang);
        activeTitle = localized.title;

        document.title = localized.title + ' | Farrel Dio Imansyah';

        setText('pdNavLabel', '// ' + localized.title);
        setText('pdMetaLabel', '// ' + (localized.metaLabel || localized.category) + ' \u2022 ' + localized.year);
        setText('pdSummary', localized.summary);
        setText('pdWindowUrl', localized.url);
        setText('pdRole', localized.role);
        setText('pdCategory', localized.category);
        setText('pdTimeline', (localized.timeline && localized.timeline !== localized.year) ? (localized.year + ' \u2022 ' + localized.timeline) : localized.year);
        setText('pdStatus', localized.status);
        setText('pdOverview', localized.overview);
        setText('pdSolution', localized.solution);

        const titleEl = document.getElementById('pdTitle');
        if (titleEl) {
            titleEl.textContent = '';
            titleEl.appendChild(document.createTextNode(localized.titlePrefix + ' '));
            const em = document.createElement('em');
            em.textContent = localized.em;
            titleEl.appendChild(em);
        }

        const liveBtn = document.getElementById('pdLiveBtn');
        const repoBtn = document.getElementById('pdRepoBtn');
        const unityRepoBtn = document.getElementById('pdUnityRepoBtn');
        if (liveBtn) {
            if (localized.liveUrl && localized.liveUrl !== '#') {
                liveBtn.href = localized.liveUrl;
                liveBtn.textContent = localized.liveLabel || t('pd.livePreview', 'Live Preview');
                liveBtn.hidden = false;
            } else {
                liveBtn.hidden = true;
            }
        }
        if (repoBtn) {
            if (localized.repoUrl && localized.repoUrl !== '#') {
                repoBtn.href = localized.repoUrl;
                if (localized.unityRepoUrl && localized.unityRepoUrl !== '#') {
                    repoBtn.textContent = t('pd.webRepo', 'GitHub (Website)');
                } else {
                    repoBtn.textContent = t('pd.sourceCode', 'Source Code');
                }
                repoBtn.hidden = false;
            } else {
                repoBtn.hidden = true;
            }
        }
        if (unityRepoBtn) {
            if (localized.unityRepoUrl && localized.unityRepoUrl !== '#') {
                unityRepoBtn.href = localized.unityRepoUrl;
                unityRepoBtn.textContent = t('pd.unityRepo', 'GitHub (Unity)');
                unityRepoBtn.hidden = false;
            } else {
                unityRepoBtn.hidden = true;
            }
        }

        const featuresEl = document.getElementById('pdFeatures');
        if (featuresEl) {
            featuresEl.textContent = '';
            localized.features.forEach(function (feat) {
                const li = document.createElement('li');
                li.textContent = feat;
                featuresEl.appendChild(li);
            });
        }

        const contribWrap = document.getElementById('pdContributionWrap');
        const contribEl = document.getElementById('pdContributions');
        if (contribWrap && contribEl && Array.isArray(localized.contributions) && localized.contributions.length > 0) {
            setText('pdContributionLabel', localized.extraSectionLabel || t('pd.contribLabel', '// Role & Impact'));
            setText('pdContributionTitle', localized.extraSectionTitle || t('pd.contribHeading', 'My Contribution'));
            contribEl.textContent = '';
            localized.contributions.forEach(function (item) {
                const li = document.createElement('li');
                li.textContent = item;
                contribEl.appendChild(li);
            });
            contribWrap.hidden = false;
        } else if (contribWrap) {
            contribWrap.hidden = true;
        }

        const transitionSection = document.getElementById('pdTransitionSection');
        if (transitionSection && localized.transition) {
            setText('pdTransitionQuote', localized.transition.quote || '');
            setText('pdTransitionText', localized.transition.text || '');
            transitionSection.hidden = false;
        }

        const prevLocalized = getLocalizedProject(dataMap[prevKey], currentLang);
        const nextLocalized = getLocalizedProject(dataMap[nextKey], currentLang);
        setText('pdPrevTitle', prevLocalized.title);
        setText('pdNextTitle', nextLocalized.title);

        if (lightbox && !lightbox.hidden) {
            updateLightbox(currentPhotoIndex);
        }
    }

    renderProjectText(currentLang);

    window.addEventListener('portfolio:langchange', function (e) {
        const nextLang = (e && e.detail && e.detail.lang) || (i18n ? i18n.getLang() : 'en');
        renderProjectText(nextLang);
    });
})();
