/**
 * FLEXA Technology — Interactive Flipbook
 * Uses StPageFlip (PageFlip) for smooth page-turn effects
 *
 * Flow: Landing → Cover View (Page 1) → Flipbook (Pages 2–11, single-page portrait mode)
 */

(function() {
    'use strict';

    // Page 1 is shown in cover-view. Flipbook handles pages 2–11.
    const FIRST_FLIPBOOK_PAGE = 2;
    const TOTAL_PAGES = 11;
    const FLIPBOOK_COUNT = TOTAL_PAGES - 1; // pages 2–11 = 10 pages

    // Page images for flipbook (pages 2–11)
    const PAGE_IMAGES = Array.from({length: FLIPBOOK_COUNT}, (_, i) =>
        `pages/page_${String(i + 2).padStart(3, '0')}.jpg`
    );
    const THUMB_IMAGES = Array.from({length: FLIPBOOK_COUNT}, (_, i) =>
        `pages-thumb/page_${String(i + 2).padStart(3, '0')}.jpg`
    );

    // DOM refs
    const $ = id => document.getElementById(id);
    const loader = $('loader');
    const loaderBar = $('loader-bar');
    const loaderText = $('loader-text');
    const landing = $('landing');
    const enterBtn = $('enter-btn');
    const coverView = $('cover-view');
    const btnCloseCover = $('btn-close-cover');
    const btnBeginReading = $('btn-begin-reading');
    const wrapper = $('flipbook-wrapper');
    const flipbookContainer = $('flipbook');
    const btnPrev = $('btn-prev');
    const btnNext = $('btn-next');
    const btnThumbs = $('btn-thumbs');
    const btnFullscreen = $('btn-fullscreen');
    const btnClose = $('btn-close');
    const btnCloseThumbs = $('btn-close-thumbs');
    const thumbPanel = $('thumb-panel');
    const thumbGrid = $('thumb-grid');
    const progressDots = $('progress-dots');
    const pageCurrent = $('page-current');
    const pageTotal = $('page-total');
    const sideArrowPrev = $('side-arrow-prev');
    const sideArrowNext = $('side-arrow-next');

    let pageFlip = null;
    let isThumbsOpen = false;
    let currentView = 'landing'; // 'landing' | 'cover' | 'flipbook'

    // ============================================
    // PRELOAD IMAGES
    // ============================================
    function preloadImages(urls, onProgress) {
        return new Promise((resolve) => {
            let loaded = 0;
            const total = urls.length;
            const images = [];

            if (total === 0) {
                resolve(images);
                return;
            }

            urls.forEach((url) => {
                const img = new Image();
                img.onload = () => {
                    loaded++;
                    onProgress(loaded, total);
                    if (loaded === total) resolve(images);
                };
                img.onerror = () => {
                    loaded++;
                    onProgress(loaded, total);
                    console.warn('Failed to load:', url);
                    if (loaded === total) resolve(images);
                };
                img.src = url;
                images.push(img);
            });
        });
    }

    function updateLoader(loaded, total) {
        const pct = Math.round((loaded / total) * 100);
        loaderBar.style.width = pct + '%';
        loaderText.textContent = `Loading presentation... ${pct}%`;
    }

    // ============================================
    // BUILD PAGE ELEMENTS (flipbook pages 2–11)
    // ============================================
    function buildPages() {
        flipbookContainer.innerHTML = '';
        PAGE_IMAGES.forEach((src, i) => {
            const page = document.createElement('div');
            page.className = 'page';
            const img = document.createElement('img');
            img.src = src;
            img.alt = 'Presentation slide';
            img.loading = 'eager';
            page.appendChild(img);

            // Add page curl for all pages except the last one
            if (i < PAGE_IMAGES.length - 1) {
                const curl = document.createElement('div');
                curl.className = 'page-curl';
                curl.title = 'Turn page';
                page.appendChild(curl);
            }

            flipbookContainer.appendChild(page);
        });
    }

    // ============================================
    // BUILD THUMBNAILS (pages 2–11)
    // ============================================
    function buildThumbnails() {
        thumbGrid.innerHTML = '';
        THUMB_IMAGES.forEach((src, i) => {
            const item = document.createElement('div');
            item.className = 'thumb-item';
            item.dataset.index = i;
            const img = document.createElement('img');
            img.src = src;
            img.alt = `Page ${i + 2}`;
            img.loading = 'lazy';
            item.appendChild(img);
            item.addEventListener('click', () => {
                if (pageFlip) pageFlip.flip(i);
                closeThumbs();
            });
            thumbGrid.appendChild(item);
        });
    }

    // ============================================
    // BUILD PROGRESS DOTS (pages 2–11)
    // ============================================
    function buildDots() {
        progressDots.innerHTML = '';
        for (let i = 0; i < FLIPBOOK_COUNT; i++) {
            const dot = document.createElement('div');
            dot.className = 'dot';
            dot.dataset.index = i;
            dot.addEventListener('click', () => {
                if (pageFlip) pageFlip.flip(i);
            });
            progressDots.appendChild(dot);
        }
    }

    // ============================================
    // UPDATE UI STATE
    // ============================================
    function updateUI(pageIndex) {
        const actualPage = pageIndex + FIRST_FLIPBOOK_PAGE;
        pageCurrent.textContent = actualPage;

        // Update nav buttons
        btnPrev.disabled = pageIndex <= 0;
        btnNext.disabled = pageIndex >= FLIPBOOK_COUNT - 1;

        // Update side arrows
        if (sideArrowPrev) sideArrowPrev.style.opacity = pageIndex <= 0 ? '0.3' : '0.7';
        if (sideArrowNext) sideArrowNext.style.opacity = pageIndex >= FLIPBOOK_COUNT - 1 ? '0.3' : '0.7';
        if (sideArrowPrev) sideArrowPrev.style.pointerEvents = pageIndex <= 0 ? 'none' : 'auto';
        if (sideArrowNext) sideArrowNext.style.pointerEvents = pageIndex >= FLIPBOOK_COUNT - 1 ? 'none' : 'auto';

        // Update dots
        document.querySelectorAll('.dot').forEach((dot, i) => {
            dot.classList.toggle('active', i === pageIndex);
        });

        // Update thumbnails
        document.querySelectorAll('.thumb-item').forEach((item, i) => {
            item.classList.toggle('active', i === pageIndex);
            if (i === pageIndex) {
                item.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
            }
        });
    }

    // ============================================
    // INITIALIZE FLIPBOOK (forced portrait/single-page)
    // ============================================
    function initFlipbook() {
        buildPages();

        // Key: larger maxWidth/maxHeight for desktop, smaller minWidth for mobile
        // Library auto-sizes: landscape if containerWidth > 2*minWidth, else portrait
        pageFlip = new St.PageFlip(flipbookContainer, {
            width: 900,
            height: 506,
            size: 'stretch',
            minWidth: 300,
            maxWidth: 1400,
            minHeight: 169,
            maxHeight: 900,
            maxShadowOpacity: 0.5,
            showCover: false,
            mobileScrollSupport: false,
            usePortrait: true,
            drawShadow: true,
            flippingTime: 600,
            startPage: 0,
            startZIndex: 0,
            autoSize: true,
            swipeDistance: 30,
            clickEventForward: true,
            useMouseEvents: true,
            showPageCorners: true,
            disableFlipByClick: false,
        });

        pageFlip.loadFromHTML(flipbookContainer.querySelectorAll('.page'));

        // Events
        pageFlip.on('flip', (e) => {
            updateUI(e.data);
        });

        pageFlip.on('changeState', (e) => {
            updateUI(pageFlip.getCurrentPageIndex());
        });

        // Force update after a short delay to ensure proper rendering
        setTimeout(() => {
            if (pageFlip) {
                pageFlip.update();
            }
        }, 150);

        updateUI(0);
    }

    // ============================================
    // NAVIGATION
    // ============================================
    function goPrev() {
        if (pageFlip) pageFlip.flipPrev();
    }
    function goNext() {
        if (pageFlip) pageFlip.flipNext();
    }

    btnPrev.addEventListener('click', goPrev);
    btnNext.addEventListener('click', goNext);

    if (sideArrowPrev) sideArrowPrev.addEventListener('click', goPrev);
    if (sideArrowNext) sideArrowNext.addEventListener('click', goNext);

    // ============================================
    // VIEW TRANSITIONS
    // ============================================
    function showCoverView() {
        currentView = 'cover';
        landing.classList.add('hidden');
        coverView.classList.remove('hidden');
    }

    function closeCoverView() {
        currentView = 'landing';
        coverView.classList.add('hidden');
        landing.classList.remove('hidden');
    }

    function beginReading() {
        currentView = 'flipbook';
        coverView.classList.add('hidden');
        wrapper.classList.remove('hidden');

        // Wait for layout to complete (2 frames) before initializing
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                if (!pageFlip) initFlipbook();
            });
        });
    }

    function closeFlipbook() {
        currentView = 'landing';
        wrapper.classList.add('hidden');
        landing.classList.remove('hidden');
        // DO NOT call destroy() — it removes the DOM element from the page
        if (pageFlip) {
            pageFlip = null;
        }
        // Clear the container so it's clean for next time
        flipbookContainer.innerHTML = '';
    }

    enterBtn.addEventListener('click', showCoverView);
    btnCloseCover.addEventListener('click', closeCoverView);
    btnBeginReading.addEventListener('click', beginReading);
    btnClose.addEventListener('click', closeFlipbook);

    // ============================================
    // KEYBOARD NAVIGATION (context-aware)
    // ============================================
    document.addEventListener('keydown', (e) => {
        if (currentView === 'landing') {
            if (e.key === 'Enter' || e.key === 'ArrowRight' || e.key === ' ') {
                e.preventDefault();
                showCoverView();
            }
            return;
        }

        if (currentView === 'cover') {
            if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                beginReading();
            } else if (e.key === 'Escape' || e.key === 'ArrowLeft') {
                e.preventDefault();
                closeCoverView();
            }
            return;
        }

        if (currentView === 'flipbook') {
            if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
                e.preventDefault();
                goPrev();
            } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') {
                e.preventDefault();
                goNext();
            } else if (e.key === 'Escape') {
                if (isThumbsOpen) {
                    closeThumbs();
                } else {
                    closeFlipbook();
                }
            } else if (e.key === 'f') {
                toggleFullscreen();
            }
        }
    });

    // ============================================
    // SWIPE SUPPORT (cover + flipbook)
    // ============================================
    let touchStartX = 0;
    let touchEndX = 0;

    function attachSwipe(el, onSwipeLeft, onSwipeRight) {
        el.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });
        el.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            const diff = touchStartX - touchEndX;
            const threshold = 50;
            if (Math.abs(diff) > threshold) {
                if (diff > 0) onSwipeLeft();
                else onSwipeRight();
            }
        }, { passive: true });
    }

    // Cover view swipe
    attachSwipe(coverView,
        () => { if (currentView === 'cover') beginReading(); },
        () => { if (currentView === 'cover') closeCoverView(); }
    );

    // Flipbook swipe
    attachSwipe(flipbookContainer,
        () => { if (currentView === 'flipbook') goNext(); },
        () => { if (currentView === 'flipbook') goPrev(); }
    );

    // ============================================
    // THUMBNAIL PANEL
    // ============================================
    function openThumbs() {
        isThumbsOpen = true;
        thumbPanel.classList.add('open');
    }
    function closeThumbs() {
        isThumbsOpen = false;
        thumbPanel.classList.remove('open');
    }
    function toggleThumbs() {
        isThumbsOpen ? closeThumbs() : openThumbs();
    }
    btnThumbs.addEventListener('click', toggleThumbs);
    btnCloseThumbs.addEventListener('click', closeThumbs);

    // ============================================
    // FULLSCREEN
    // ============================================
    function toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(() => {});
        } else {
            document.exitFullscreen().catch(() => {});
        }
    }
    btnFullscreen.addEventListener('click', toggleFullscreen);

    // ============================================
    // RESIZE HANDLER
    // ============================================
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            if (pageFlip && currentView === 'flipbook') {
                pageFlip.update();
            }
        }, 300);
    });

    // ============================================
    // BOOT SEQUENCE
    // ============================================
    async function boot() {
        buildThumbnails();
        buildDots();
        pageTotal.textContent = TOTAL_PAGES;

        // Preload flipbook page images
        await preloadImages(PAGE_IMAGES, updateLoader);

        // Hide loader, show landing
        loader.classList.add('hidden');
    }

    boot();
})();
