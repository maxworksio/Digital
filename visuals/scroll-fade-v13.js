/* V13 — Scroll Fade, native scrolling with dynamic edge masks.
   No dependencies. Full approved text remains in the DOM and keyboard-accessible. */
(() => {
  'use strict';
  if (window.__maximScrollFadeV13) return;
  window.__maximScrollFadeV13 = true;
  const regions = [];
  const update = (el) => {
    if (!el.isConnected || el.offsetWidth === 0) return;
    const max = Math.max(0, el.scrollHeight - el.clientHeight);
    const exists = max > 3;
    el.classList.toggle('fade-scroll--end', exists && el.scrollTop < max - 2);
    el.classList.toggle('fade-scroll--start', exists && el.scrollTop > 2);
    el.classList.toggle('fade-scroll--has-overflow', exists);
    el.tabIndex = exists ? 0 : -1;
    if (exists) {
      el.setAttribute('role', 'region');
      el.setAttribute('aria-label', (el.dataset.fadeTitle || 'Описание') + '. Прокручиваемый текст');
    } else {
      el.removeAttribute('role');
      el.removeAttribute('aria-label');
    }
  };
  const scan = () => regions.forEach(update);
  const wrap = (selector, mode, name, filter) => {
    document.querySelectorAll(selector).forEach((parent) => {
      if (parent.querySelector(':scope > .fade-scroll')) return;
      const elements = [...parent.children].filter(el => filter(el));
      if (!elements.length) return;
      const region = document.createElement('div');
      region.className = 'fade-scroll fade-scroll--' + mode;
      region.dataset.fadeTitle = name || parent.querySelector('h3,h2,h1')?.textContent?.trim() || 'Описание';
      elements[0].before(region);
      elements.forEach(el => region.appendChild(el));
      region.addEventListener('scroll', () => update(region), {passive: true});
      regions.push(region);
    });
  };
  const p = el => el.tagName === 'P';
  const init = () => {
    wrap('#practice .showcase-copy', 'tabs', '', el => p(el) || el.classList.contains('showcase-status'));
    wrap('.case-page--service .direction-panel-copy', 'tabs', '', p);
    wrap('.hero .hero-grid > section', 'hero', 'О себе и проектах', p);
    wrap('#about .about-grid > div:first-child', 'about', 'Обо мне', p);
    wrap('#about .about-grid > div:nth-child(2)', 'profile', 'Профессиональный профиль', el => p(el) && !el.classList.contains('about-sign'));
    wrap('.case-page--service .service-overview-copy', 'overview', 'От предложения до поддержки клиента', p);
    wrap('.case-page--service .service-outro-copy', 'outro', 'Один бизнес, связанные решения', p);
    wrap('.case-page--agents .agents-scrollbox--future', 'agents-future', 'Описание развития AI-System', p);
    scan();
    const schedule = () => requestAnimationFrame(scan);
    requestAnimationFrame(() => { scan(); window.dispatchEvent(new Event('resize')); });
    document.fonts?.ready?.then(schedule);
    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver(schedule);
      regions.forEach(region => ro.observe(region));
    }
    window.addEventListener('resize', schedule, {passive: true});
    /* Observe real navigation state, not hidden-panel measurements. */
    const tabs = document.querySelectorAll('[data-showcase-tab], [data-dir-tab]');
    const mo = new MutationObserver(records => {
      records.forEach(({target, attributeName}) => {
        if (attributeName !== 'aria-selected' || target.getAttribute('aria-selected') !== 'true') return;
        const panel = document.getElementById(target.getAttribute('aria-controls'));
        const region = panel?.querySelector('.fade-scroll');
        if (region) { region.scrollTop = 0; requestAnimationFrame(() => update(region)); }
      });
    });
    tabs.forEach(tab => mo.observe(tab, {attributes: true, attributeFilter: ['aria-selected']}));
    /* Resize or font loading may reveal/hide overflow in the active panels. */
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        for (const entry of entries) if (entry.isIntersecting) update(entry.target);
      }, {threshold: 0});
      regions.forEach(region => io.observe(region));
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true});
  else init();
})();
