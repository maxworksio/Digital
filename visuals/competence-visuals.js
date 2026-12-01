/* Competence media — portable local builds for Astro and REVIEW_HTML.
 * No external runtime, fonts, CDNs or JS dependencies. */
(() => {
  'use strict';
  if (window.__competenceVisualsLoaded) return;
  window.__competenceVisualsLoaded = true;

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const make = (name, className, text) => {
    const el = document.createElement(name);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  };
  const header = (host, caption, foot, corner) => {
    host.append(make('span', 'viz-eyebrow', caption));
    if (foot) host.append(make('span', 'viz-micro', foot));
    if (corner) host.append(make('span', 'viz-corner', corner));
  };
  const raf = (fn) => requestAnimationFrame(fn);

  function network(host) {
    let active = false, frame = 0, t = 0, cw = 1, ch = 1, dpr = 1;
    let currentYaw = -0.62, currentPitch = -0.22, yawTarget = -0.62, pitchTarget = -0.22;
    let pointerDown = false, startX = 0, startY = 0;
    let hovered = -1, projected = [];
    const canvas = make('canvas', 'viz-network-canvas');
    canvas.setAttribute('aria-hidden', 'true');
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return { start() {}, stop() {}, resize() {} };

    host.append(make('div', 'viz-gridcircle'), canvas);
    header(host, 'AI SYSTEM / AUTOMATION', 'ПРОЦЕССЫ · ОРКЕСТРАЦИЯ · ИНСТРУМЕНТЫ', '01 / AI');

    const majorNodes = [
      { name: 'Приложения', x: -120, y: -104, z: 82, kind: 1, ring: 1 },
      { name: 'Исследование', x: 8, y: -122, z: 98, kind: 1, ring: 2 },
      { name: 'Анализ', x: 126, y: -48, z: 72, kind: 1, ring: 3 },
      { name: 'Данные', x: 152, y: 28, z: -12, kind: 1, ring: 4 },
      { name: 'Файлы', x: 108, y: 114, z: -86, kind: 1, ring: 5 },
      { name: 'Код', x: -2, y: 142, z: -26, kind: 1, ring: 6 },
      { name: 'Контент', x: -118, y: 118, z: 62, kind: 1, ring: 7 },
      { name: 'Автоматизация', x: -170, y: 26, z: -44, kind: 1, ring: 8 },
      { name: 'Агенты', x: -164, y: -38, z: -96, kind: 1, ring: 9 }
    ];
    const nodes = [{ name: 'ИИ система', x: 0, y: 0, z: 0, kind: 0 }, ...majorNodes];
    majorNodes.forEach((anchor, idx) => {
      const satellites = idx % 3 === 0 ? 2 : 1;
      for (let j = 0; j < satellites; j++) {
        const seed = idx * 1.91 + j * 2.17;
        nodes.push({
          name: '',
          x: anchor.x + Math.cos(seed) * (28 + (j * 11)),
          y: anchor.y + Math.sin(seed * 1.2) * (22 + (j * 8)),
          z: anchor.z + Math.sin(seed * 1.5) * 34,
          kind: 2,
          ring: idx + 1
        });
      }
    });

    const links = [];
    for (let i = 1; i <= majorNodes.length; i++) links.push([0, i]);
    for (let i = 1; i <= majorNodes.length; i++) {
      const next = i === majorNodes.length ? 1 : i + 1;
      links.push([i, next]);
    }
    for (let i = majorNodes.length + 1; i < nodes.length; i++) links.push([nodes[i].ring, i]);
    [[1, 4], [2, 5], [4, 7], [6, 9], [8, 2]].forEach((pair) => links.push(pair));

    const palettes = ['#355a78', '#6b91b3', '#a7c0d7'];

    function resize() {
      const box = host.getBoundingClientRect();
      cw = Math.max(120, box.width);
      ch = Math.max(120, box.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      render();
    }

    function project(node, index) {
      const wobble = node.kind === 2 ? 2.6 : node.kind === 1 ? 1.25 : 1;
      const x0 = node.x + Math.sin(t * 0.00053 + index * 1.37) * wobble;
      const y0 = node.y + Math.cos(t * 0.00061 + index * 0.97) * wobble;
      const z0 = node.z + (node.kind === 2 ? Math.sin(t * 0.0007 + index) * 3 : 0);
      const cy = Math.cos(currentYaw), sy = Math.sin(currentYaw);
      const x1 = x0 * cy - z0 * sy, z1 = x0 * sy + z0 * cy;
      const cx = Math.cos(currentPitch), sx = Math.sin(currentPitch);
      const y2 = y0 * cx - z1 * sx, z2 = y0 * sx + z1 * cx;
      const perspective = 520 / (520 + z2);
      const scale = Math.min(cw / 600, ch / 350, 1.25) * perspective;
      return { x: cw * 0.5 + x1 * scale, y: ch * 0.53 + y2 * scale, z: z2, scale };
    }

    function dot(x, y, r, fill, glow) {
      if (glow) {
        ctx.beginPath();
        ctx.arc(x, y, r * 2.9, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(114,158,196,.10)';
        ctx.fill();
      }
      const grd = ctx.createRadialGradient(x - r * 0.35, y - r * 0.45, 0.4, x, y, r * 1.35);
      grd.addColorStop(0, '#ffffff');
      grd.addColorStop(0.26, glow ? '#c8dded' : '#deebf4');
      grd.addColorStop(0.68, fill);
      grd.addColorStop(1, '#284663');
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = grd;
      ctx.fill();
      ctx.lineWidth = 0.7;
      ctx.strokeStyle = '#ffffffb8';
      ctx.stroke();
    }

    function label(text, x, y, main) {
      ctx.font = main ? '700 11px "Golos Text", sans-serif' : '650 10px "Golos Text", sans-serif';
      const width = ctx.measureText(text).width + (main ? 20 : 16);
      const posX = clamp(x - width / 2, 8, cw - width - 8);
      const posY = clamp(y, 23, ch - 35);
      ctx.beginPath();
      ctx.roundRect(posX, posY, width, 23, 7);
      ctx.fillStyle = main ? 'rgba(39,74,104,.95)' : 'rgba(255,255,255,.92)';
      ctx.fill();
      ctx.strokeStyle = main ? 'rgba(52,85,120,.20)' : 'rgba(184,204,223,.9)';
      ctx.lineWidth = 0.7;
      ctx.stroke();
      ctx.fillStyle = main ? '#fff' : '#34536d';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, posX + width / 2, posY + 11.5);
    }

    function drawOrbit(x, y, rx, ry, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(1, ry / rx);
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(166,188,209,${alpha})`;
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();
    }

    function render() {
      ctx.clearRect(0, 0, cw, ch);
      projected = nodes.map(project);
      ctx.save();
      ctx.lineCap = 'round';

      drawOrbit(cw * 0.5, ch * 0.53, Math.min(cw * 0.28, 132), Math.min(ch * 0.11, 54), 0.26);
      drawOrbit(cw * 0.5, ch * 0.53, Math.min(cw * 0.37, 182), Math.min(ch * 0.16, 78), 0.16);

      links.slice().sort((a, b) => (projected[a[0]].z + projected[a[1]].z) - (projected[b[0]].z + projected[b[1]].z)).forEach(([a, b], i) => {
        const p = projected[a], q = projected[b];
        const depth = clamp(0.46 + (p.z + q.z) / 900, 0.18, 0.62);
        ctx.strokeStyle = `rgba(92,129,165,${depth})`;
        ctx.lineWidth = a === 0 || b === 0 ? 1.35 : 0.82;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
        const pulse = (t * 0.00011 + i * 0.143) % 1;
        if (pulse > 0.07 && pulse < 0.95) {
          const ix = p.x + (q.x - p.x) * pulse;
          const iy = p.y + (q.y - p.y) * pulse;
          ctx.beginPath();
          ctx.arc(ix, iy, a === 0 || b === 0 ? 1.95 : 1.3, 0, Math.PI * 2);
          ctx.fillStyle = a === 0 || b === 0 ? '#557fa5' : '#a4bdd3';
          ctx.fill();
        }
      });

      nodes.map((node, index) => ({ node, index, p: projected[index] })).sort((a, b) => a.p.z - b.p.z).forEach(({ node, index, p }) => {
        const selected = index === hovered;
        const radius = clamp((node.kind === 0 ? 14.2 : node.kind === 1 ? 5.8 : 2.6) * p.scale, 1.9, 19);
        dot(p.x, p.y, radius, palettes[node.kind], node.kind === 0 || selected);
      });

      nodes.forEach((node, index) => {
        if (node.kind > 1) return;
        const p = projected[index];
        if (index === 0) label('ИИ СИСТЕМА', p.x, p.y + 18, true);
        else if (p.z > -130) label(node.name, p.x, p.y + 10, false);
      });
      ctx.restore();
    }

    const location = (event) => {
      const box = canvas.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    };

    function tick(ms) {
      if (!active) return;
      t = ms;
      if (!pointerDown) {
        yawTarget += 0.00115;
        currentYaw += (yawTarget - currentYaw) * 0.04;
        currentPitch += (pitchTarget - currentPitch) * 0.055;
      }
      render();
      frame = raf(tick);
    }

    function move(event) {
      const p = location(event);
      if (pointerDown) {
        const dx = event.clientX - startX, dy = event.clientY - startY;
        currentYaw += dx * 0.0086;
        currentPitch = clamp(currentPitch + dy * 0.0058, -0.66, 0.66);
        yawTarget = currentYaw;
        pitchTarget = currentPitch;
        startX = event.clientX;
        startY = event.clientY;
      } else {
        let dist = 19;
        hovered = -1;
        projected.forEach((point, i) => {
          const d = Math.hypot(point.x - p.x, point.y - p.y);
          if (d < dist) {
            dist = d;
            hovered = i;
          }
        });
        canvas.style.cursor = hovered !== -1 ? 'pointer' : 'grab';
      }
      if (!active) render();
    }

    canvas.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'touch') return;
      pointerDown = true;
      startX = event.clientX;
      startY = event.clientY;
      if (event.pointerType !== 'touch') canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', move);
    const release = () => { pointerDown = false; };
    canvas.addEventListener('pointerup', release);
    canvas.addEventListener('pointercancel', release);
    canvas.addEventListener('pointerleave', () => { hovered = -1; pointerDown = false; });
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();
    return { start() { if (active) return; active = true; frame = raf(tick); }, stop() { active = false; cancelAnimationFrame(frame); render(); }, resize };
  }


  function storyboard(host) {
    const imageRoot = host.dataset.assetRoot || '/images/';
    const stage = make('div', 'viz-storyboard-stage');
    const rail = make('div', 'viz-storyboard-rail');
    stage.append(rail);
    const frames = [
      { title: 'Идея', sub: 'смысл и формат', src: 'content-idea-neutral.png', x: 13, y: 58 },
      { title: 'Сценарий', sub: 'структура и подача', src: 'content-scenario-neutral.png', x: 31, y: 42 },
      { title: 'Продакшен', sub: 'съёмка и материалы', src: 'content-production-neutral.png', x: 50, y: 54 },
      { title: 'Монтаж', sub: 'сборка и акценты', src: 'content-montage-neutral.png', x: 69, y: 40 },
      { title: 'Публикация', sub: 'выкладка и адаптация', src: 'content-publication-neutral.png', x: 87, y: 57 },
    ];
    const cards = frames.map((item, i) => {
      const card = make('div', 'viz-storyboard-card');
      card.style.left = `${item.x}%`;
      card.style.top = `${item.y}%`;
      card.innerHTML = `<img src="${imageRoot + item.src}" alt="" loading="lazy" decoding="async"><div class="viz-storyboard-meta"><strong>${item.title}</strong><span>${item.sub}</span></div><em>${String(i + 1).padStart(2, '0')}</em>`;
      stage.append(card);
      return card;
    });
    host.append(stage);
    header(host, 'CONTENT / SNAPSHOT FLOW', 'ИДЕЯ · СЦЕНАРИЙ · МАТЕРИАЛЫ · МОНТАЖ', '03 / STORY');

    function layout() {
      const mobile = host.clientWidth < 560;
      if (mobile) {
        const xs = [13, 31, 50, 69, 87], ys = [58, 43, 55, 43, 58];
        cards.forEach((card, i) => {
          card.style.left = `${xs[i]}%`;
          card.style.top = `${ys[i]}%`;
        });
      } else {
        frames.forEach((frame, i) => {
          cards[i].style.left = `${frame.x}%`;
          cards[i].style.top = `${frame.y}%`;
        });
      }
    }

    const ro = new ResizeObserver(layout);
    ro.observe(host);
    layout();
    return { start() {}, stop() {}, resize: layout };
  }

  function journey(host) {
    let active = false, timer = 0, selected = 0;
    const board = make('div', 'viz-journey-board');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'viz-journey-beams');
    svg.setAttribute('aria-hidden', 'true');
    board.append(svg);
    const icons = [
      '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2.8 5.2-4.2 1.8 1.8-4.2z"/>',
      '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18M7 15h3"/>',
      '<path d="M4 13v-2a8 8 0 0 1 16 0v2M4 14h3v5H5a2 2 0 0 1-2-2v-1a2 2 0 0 1 1-2ZM20 14h-3v5h2a2 2 0 0 0 2-2v-1a2 2 0 0 0-1-2Z"/>',
      '<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.3 9A8 8 0 0 1 19 7l1 5M4 12l1 5a8 8 0 0 0 13.7-2"/>',
    ];
    const labels = ['Знакомство', 'Пробный доступ', 'Покупка', 'Поддержка', 'Продление'];
    const details = [
      '01 · Первое знакомство с продуктом',
      '02 · Понятный вход без лишних шагов',
      '03 · Прозрачный переход к оплате',
      '04 · Поддержка сопровождает все этапы',
      '05 · Возвращение и продление доступа'
    ];
    const positions = [[16, 36], [50, 36], [84, 36], [33, 74], [67, 74]];
    const buttons = labels.map((name, index) => {
      const button = make('button', 'viz-journey-node');
      button.type = 'button';
      button.style.left = `${positions[index][0]}%`;
      button.style.top = `${positions[index][1]}%`;
      button.setAttribute('aria-label', name);
      const num = make('span', 'viz-journey-number', String(index + 1).padStart(2, '0'));
      const glyph = make('span', 'viz-journey-glyph');
      glyph.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true">${icons[index]}</svg>`;
      button.append(num, glyph, make('span', 'viz-journey-label', name));
      board.append(button);
      button.addEventListener('click', () => { select(index); if (active) restartTimer(); });
      return button;
    });
    const detail = make('div', 'viz-journey-detail');
    board.append(detail);
    host.append(board);
    header(host, 'CUSTOMER JOURNEY / EXPERIENCE', null, '06 / FLOW');

    function select(index) {
      selected = index;
      buttons.forEach((b, i) => {
        b.classList.toggle('is-highlighted', i === selected);
        b.setAttribute('aria-pressed', String(i === selected));
      });
      detail.textContent = details[selected];
    }

    function path(from, to, curve = 0) {
      const r = host.getBoundingClientRect(), a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
      const sx = a.left - r.left + a.width / 2, sy = a.top - r.top + a.height / 2;
      const ex = b.left - r.left + b.width / 2, ey = b.top - r.top + b.height / 2;
      const mx = (sx + ex) / 2, my = (sy + ey) / 2 + curve;
      return `M ${sx.toFixed(1)},${sy.toFixed(1)} Q ${mx.toFixed(1)},${my.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`;
    }

    function drawLink(a, b, curve, delay, soft) {
      const d = path(buttons[a], buttons[b], curve);
      const line = document.createElementNS(svg.namespaceURI, 'path');
      line.setAttribute('d', d);
      line.setAttribute('class', soft ? 'viz-journey-track viz-journey-track--soft' : 'viz-journey-track');
      svg.append(line);
      const pulse = document.createElementNS(svg.namespaceURI, 'path');
      pulse.setAttribute('d', d);
      pulse.setAttribute('class', 'viz-journey-pulse');
      pulse.setAttribute('pathLength', '100');
      pulse.style.animationDelay = `-${delay.toFixed(2)}s`;
      svg.append(pulse);
    }

    function layout() {
      const r = host.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const mobile = r.width < 520;
      buttons.forEach((button, i) => { button.style.top = `${mobile ? (i < 3 ? 31 : 69) : positions[i][1]}%`; });
      svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
      svg.innerHTML = '';
      drawLink(0, 1, -14, 0, false);
      drawLink(1, 2, -14, 0.65, false);
      drawLink(3, 0, -6, 1.2, true);
      drawLink(3, 1, -6, 1.85, true);
      drawLink(3, 2, 4, 2.5, false);
      drawLink(3, 4, 8, 3.15, false);
    }

    function restartTimer() {
      clearInterval(timer);
      timer = setInterval(() => select((selected + 1) % buttons.length), 3400);
    }

    const ro = new ResizeObserver(layout);
    ro.observe(host);
    select(0);
    layout();
    return { start() { if (active) return; active = true; host.classList.add('is-running'); restartTimer(); layout(); }, stop() { active = false; clearInterval(timer); host.classList.remove('is-running'); }, resize: layout };
  }

  function initAll() {
    const hosts = [...document.querySelectorAll('[data-competence-viz]')];
    if (!hosts.length) return;
    const instances = new Map();
    const visible = new WeakMap();
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
      for (const entry of entries) {
        visible.set(entry.target, entry.isIntersecting);
        sync(entry.target);
      }
    }, { rootMargin: '150px 0px' }) : null;

    const motionChanged = () => hosts.forEach(sync);

    function sync(host) {
      const panel = host.closest('[data-showcase-panel]');
      const enabled = !(panel?.hidden) && !panel?.classList.contains('is-measuring') && (visible.get(host) ?? !observer);
      let item = instances.get(host);
      if (!item && enabled) {
        try {
          item = ({ network, storyboard, journey })[host.dataset.competenceViz](host);
          instances.set(host, item);
          host.classList.add('is-enhanced');
        } catch (error) {
          console.error('[Competence visual]', error);
          return;
        }
      }
      if (!item) return;
      if (enabled) {
        item.resize?.();
        if (!reduceMotion.matches) item.start(); else item.stop();
      } else item.stop();
    }

    hosts.forEach(host => {
      const panel = host.closest('[data-showcase-panel]');
      if (panel) new MutationObserver(() => sync(host)).observe(panel, { attributes: true, attributeFilter: ['hidden', 'class'] });
      if (observer) observer.observe(host); else sync(host);
    });

    if (reduceMotion.addEventListener) reduceMotion.addEventListener('change', motionChanged);
    window.addEventListener('pageshow', motionChanged);
    document.addEventListener('visibilitychange', () => {
      hosts.forEach(host => {
        const item = instances.get(host);
        if (!item) return;
        if (document.hidden) item.stop(); else sync(host);
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAll, { once: true });
  else initAll();
})();
