document.querySelectorAll('[data-k13-gallery]').forEach((root) => {
    const tabs = [...root.querySelectorAll('[data-k13-tab]')];
    const panels = [...root.querySelectorAll('[data-k13-panel]')];
    const images = [...root.querySelectorAll('[data-k13-image]')];
    const screen = root.querySelector('[data-k13-screen]');
    const lens = root.querySelector('[data-k13-magnifier]');
    const count = root.querySelector('[data-k13-page]');
    const dialog = root.querySelector('[data-k13-dialog]');
    const zoomImage = root.querySelector('[data-k13-zoom-image]');
    const zoomTitle = root.querySelector('[data-k13-zoom-title]');
    const zoomLevel = root.querySelector('[data-k13-zoom-level]');
    const zoomScroll = root.querySelector('[data-k13-zoom-scroll]');
    // Reserve the tallest chassis so changing screen ratio never moves navigation.
    const area = root.querySelector('.k13-laptop-area');
    const reserveLaptopSpace = () => {
        if (!area || !screen) return;
        const tallestRatio = Math.max(10 / 16, ...images.slice(0, 5).map((img, i) =>
            i === 0 ? 10 / 16 : (img.naturalWidth ? img.naturalHeight / img.naturalWidth : 10 / 16)));
        area.style.minHeight = `${Math.ceil(screen.clientWidth * tallestRatio + 64)}px`;
    };
    images.forEach(img => img.addEventListener('load', reserveLaptopSpace));
    let reservedWidth = -1;
    if (area) new ResizeObserver(entries => {
        const width = entries[0].contentRect.width;
        if (width !== reservedWidth) { reservedWidth = width; reserveLaptopSpace(); }
    }).observe(area);
    reserveLaptopSpace();
    let active = 0;
    let zoom = 1;
    let previousFocus = null;
    let initialized = false;
    let hideOldTimer = 0;
    let fadeFrame = 0;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const hideLens = () => { if (lens)
        lens.classList.remove('is-visible'); };
    const updateAspectRatio = () => {
        if (!screen) return;
        const img = images[active];
        // For the first five screens, fit the laptop to the original image.
        // The other screens retain the previously accepted 16:10 viewport.
        if (active < 5 && img?.naturalWidth && img?.naturalHeight) {
            screen.style.setProperty('--k13-screen-ratio', `${img.naturalWidth} / ${img.naturalHeight}`);
        } else if (active < 5 && img && !img.complete) {
            img.addEventListener('load', () => {
                if (images[active] === img) updateAspectRatio();
            }, {once:true});
        } else {
            screen.style.setProperty('--k13-screen-ratio', '16 / 10');
        }
    };
    const select = (index, focus = false) => {
        if (!tabs.length) return;
        const next = (index + tabs.length) % tabs.length;
        if (initialized && next === active) {
            if (focus) tabs[active]?.focus();
            return;
        }
        const previous = active;
        active = next;
        tabs.forEach((tab, i) => {
            tab.setAttribute('aria-selected', String(i === active));
            tab.tabIndex = i === active ? 0 : -1;
        });
        panels.forEach((panel, i) => { panel.hidden = i !== active; });
        if (count)
            count.textContent = `${String(active + 1).padStart(2, '0')} / ${String(tabs.length).padStart(2, '0')}`;
        clearTimeout(hideOldTimer);
        cancelAnimationFrame(fadeFrame);
        const immediate = !initialized || reducedMotion.matches;
        if (immediate) {
            images.forEach((img, i) => {
                img.hidden = i !== active;
                img.classList.toggle('is-active', i === active);
                img.classList.remove('is-exiting');
            });
        } else {
            // Keep previous and next image in the screen simultaneously to
            // crossfade without blinking, even on quick repeated clicks.
            images.forEach((img, i) => {
                if (i !== previous && i !== active) {
                    img.hidden = true;
                    img.classList.remove('is-active', 'is-exiting');
                }
            });
            const outgoing = images[previous];
            const incoming = images[active];
            outgoing.hidden = false;
            outgoing.classList.remove('is-active');
            outgoing.classList.add('is-exiting');
            incoming.hidden = false;
            incoming.classList.remove('is-active', 'is-exiting');
            // Force the initial opacity before starting the next frame.
            void incoming.offsetWidth;
            fadeFrame = requestAnimationFrame(() => {
                incoming.classList.add('is-active');
            });
            hideOldTimer = window.setTimeout(() => {
                outgoing.hidden = true;
                outgoing.classList.remove('is-exiting');
            }, 540);
        }
        if (screen) {
            screen.dataset.activeIndex = String(active + 1);
            const source = images[active]?.currentSrc || images[active]?.src;
            screen.style.setProperty('--k13-active-screen', source ? `url("${source}")` : 'none');
            updateAspectRatio();
        }
        initialized = true;
        hideLens();
        if (focus)
            tabs[active]?.focus();
    };
    tabs.forEach((tab, i) => {
        tab.addEventListener('click', () => select(i));
        tab.addEventListener('keydown', event => {
            if (event.key === 'ArrowRight') {
                event.preventDefault();
                select(active + 1, true);
            }
            if (event.key === 'ArrowLeft') {
                event.preventDefault();
                select(active - 1, true);
            }
            if (event.key === 'Home') {
                event.preventDefault();
                select(0, true);
            }
            if (event.key === 'End') {
                event.preventDefault();
                select(tabs.length - 1, true);
            }
        });
    });
    root.querySelector('[data-k13-prev]')?.addEventListener('click', () => select(active - 1));
    root.querySelector('[data-k13-next]')?.addEventListener('click', () => select(active + 1));
    // Compute the actual image rectangle under object-fit: contain, so every
    // screenshot can have a different aspect ratio without being cropped.
    const updateLens = (event) => {
        if (!screen || !lens || event.pointerType !== 'mouse' && event.pointerType !== 'pen')
            return;
        const img = images[active];
        if (!img?.complete || !img.naturalWidth || !img.naturalHeight)
            return hideLens();
        const rect = screen.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const fit = Math.min(rect.width / img.naturalWidth, rect.height / img.naturalHeight);
        const imageWidth = img.naturalWidth * fit, imageHeight = img.naturalHeight * fit;
        const offsetX = (rect.width - imageWidth) / 2, offsetY = (rect.height - imageHeight) / 2;
        if (x < offsetX || x > offsetX + imageWidth || y < offsetY || y > offsetY + imageHeight)
            return hideLens();
        const diameter = Math.min(196, rect.width * .42, rect.height * .85);
        const cx = Math.max(diameter / 2, Math.min(rect.width - diameter / 2, x));
        const cy = Math.max(diameter / 2, Math.min(rect.height - diameter / 2, y));
        const factor = 2.6;
        lens.style.width = `${diameter}px`;
        lens.style.height = `${diameter}px`;
        lens.style.left = `${cx}px`;
        lens.style.top = `${cy}px`;
        lens.style.backgroundImage = `url("${img.currentSrc || img.src}")`;
        lens.style.backgroundSize = `${imageWidth * factor}px ${imageHeight * factor}px`;
        lens.style.backgroundPosition = `${x - (cx - diameter / 2) - (x - offsetX) * factor}px ${y - (cy - diameter / 2) - (y - offsetY) * factor}px`;
        lens.classList.add('is-visible');
    };
    screen?.addEventListener('pointermove', updateLens);
    screen?.addEventListener('pointerleave', hideLens);
    window.addEventListener('blur', hideLens);
    function changeZoom(value) {
        zoom = Math.max(1, Math.min(4, value));
        if (zoomImage)
            zoomImage.style.width = `${zoom * 100}%`;
        if (zoomLevel)
            zoomLevel.textContent = `${Math.round(zoom * 100)}%`;
    }
    function closeDialog() { dialog?.close(); }
    function openCurrentScreen() {
        if (!dialog || !zoomImage)
            return;
        const activeImage = images[active];
        if (!activeImage)
            return;
        previousFocus = document.activeElement;
        zoomImage.src = activeImage.currentSrc || activeImage.src;
        zoomImage.alt = activeImage.alt;
        if (zoomTitle)
            zoomTitle.textContent = tabs[active]?.textContent?.trim() || 'Экран K13';
        changeZoom(1);
        if (zoomScroll)
            zoomScroll.scrollTo(0, 0);
        hideLens();
        dialog.showModal();
        root.querySelector('[data-k13-close]')?.focus();
    }
    screen?.addEventListener('dblclick', openCurrentScreen);
    screen?.addEventListener('click', (event) => {
        if (window.matchMedia('(hover: none), (pointer: coarse)').matches) {
            event.preventDefault();
            openCurrentScreen();
        }
    });
    root.querySelector('[data-k13-zoom-out]')?.addEventListener('click', () => changeZoom(zoom - .5));
    root.querySelector('[data-k13-zoom-in]')?.addEventListener('click', () => changeZoom(zoom + .5));
    root.querySelector('[data-k13-close]')?.addEventListener('click', closeDialog);
    dialog?.addEventListener('click', e => { if (e.target === dialog)
        closeDialog(); });
    dialog?.addEventListener('close', () => {
        if (zoomImage)
            zoomImage.removeAttribute('src');
        if (previousFocus instanceof HTMLElement)
            previousFocus.focus();
    });
    select(0);
});
