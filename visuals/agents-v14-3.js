/* V14.3: scoped interactive architecture and consistent text fade. No external dependencies. */
(() => {
  const roots = [...document.querySelectorAll('.case-page--agents [data-agents-scroll]')];
  const sync = el => {
    const max = Math.max(0, el.scrollHeight - el.clientHeight);
    el.dataset.atTop = String(el.scrollTop <= 3);
    el.dataset.atEnd = String(el.scrollTop >= max - 3);
  };
  roots.forEach(el => { el.addEventListener('scroll', () => sync(el), {passive:true}); sync(el); });
  const refresh = () => roots.forEach(sync);
  document.querySelectorAll('#agents-details [data-showcase-tab]').forEach(tab => tab.addEventListener('click', () => {
    document.querySelectorAll('#agents-details .agents-scroll-body').forEach(el => el.scrollTop = 0);
    requestAnimationFrame(refresh);
  }));
  document.querySelectorAll('#agents-details [data-showcase-prev],#agents-details [data-showcase-next]').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('#agents-details .agents-scroll-body').forEach(el => el.scrollTop = 0);
    requestAnimationFrame(refresh);
  }));
  window.addEventListener('resize', refresh, {passive:true});
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(refresh);
    roots.forEach(el => ro.observe(el));
  }
  const flow = document.querySelector('[data-agents-flow]');
  if (!flow) return;
  const nodes = [...flow.querySelectorAll('[data-node]')];
  const edges = [...flow.querySelectorAll('[data-link]')];
  const caption = flow.querySelector('[data-agents-flow-caption]');
  const copy = {
    route:'Маршрутизация: подбор пути выполнения задачи.',
    core:'AI-System: координация задач и контекста.',
    agents:'Агенты: специализированные исполнители.',
    tools:'Инструменты: разрешённые действия и интеграции.',
    memory:'Общая память: контекст, инструкции и решения.',
    check:'Проверка: подтверждение результата по критериям.'
  };
  const related = {core:['route','agents','tools','check','memory'],route:['route','feedback'],agents:['agents'],tools:['tools'],memory:['memory','feedback'],check:['check']};
  const reset = () => {
    flow.dataset.focus = '';
    nodes.forEach(n => n.dataset.active = 'false');
    edges.forEach(e => e.dataset.active = 'false');
    if (caption) caption.textContent='AI-System связывает агентов, память и инструменты.';
  };
  const select = key => {
    flow.dataset.focus = key;
    nodes.forEach(n => n.dataset.active=String(n.dataset.node===key));
    edges.forEach(e => e.dataset.active=String((related[key]||[]).includes(e.dataset.link)));
    if (caption) caption.textContent = copy[key] || copy.core;
  };
  nodes.forEach(node => {
    const key=node.dataset.node;
    node.addEventListener('pointerenter',()=>select(key));
    node.addEventListener('pointerleave',reset);
    node.addEventListener('focus',()=>select(key));
    node.addEventListener('blur',reset);
    node.addEventListener('click',()=>select(key));
    node.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();select(key);}});
  });
  flow.addEventListener('pointerleave',reset);
  reset();
})();
