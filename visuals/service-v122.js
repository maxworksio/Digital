/* V12.2 — local and dependency-free interaction layer.
   Component inspiration: Magic UI Animated Beam, React Flow, Layout Grid, Animated List, Orbiting Circles.
   This file is a custom portable adaptation (not an installed copy of those libraries). */
(() => {
  'use strict';
  if (window.__serviceV122) return;
  window.__serviceV122 = true;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const svgNS = 'http://www.w3.org/2000/svg';

  document.querySelectorAll('[data-sc-flow]').forEach((root) => {
    const nodes = [...root.querySelectorAll('[data-flow-id]')];
    const svg = root.querySelector('svg');
    const detail = root.parentElement.querySelector('.sc-flow-detail');
    const descriptions = [
      ['01 / Коммерческое предложение', 'Упаковка ценности продукта и условий сотрудничества'],
      ['02 / Поиск и контакт', 'Коммуникация с потенциальными авторами и партнёрами'],
      ['03 / Переговоры', 'Выбор формата интеграции и согласование условий'],
      ['04 / Интеграция', 'Подготовка материала и выход рекламного размещения'],
      ['05 / Партнёрство', 'Сопровождение и развитие дальнейшей работы']
    ];
    const edges = [[0,1],[1,2],[2,3],[3,4]];
    function connect() {
      if (!root.offsetWidth || !svg) return;
      const rect=root.getBoundingClientRect();
      svg.setAttribute('viewBox',`0 0 ${Math.round(rect.width)} ${Math.round(rect.height)}`);
      svg.replaceChildren();
      const positions = nodes.map((node) => {
        const r=node.getBoundingClientRect();
        return {left:r.left-rect.left,top:r.top-rect.top,right:r.right-rect.left,bottom:r.bottom-rect.top, cx:(r.left+r.right)/2-rect.left, cy:(r.top+r.bottom)/2-rect.top};
      });
      edges.forEach(([start,end],i) => {
        const a=positions[start], b=positions[end];
        let d;
        if (i<2) { const sx=a.right,sy=a.cy, ex=b.left,ey=b.cy,off=Math.max(15,(ex-sx)*.43);d=`M${sx} ${sy} C${sx+off} ${sy} ${ex-off} ${ey} ${ex} ${ey}`;}
        else if (i===2) { const sx=a.cx,sy=a.bottom,ex=b.cx,ey=b.top;d=`M${sx} ${sy} C${sx} ${sy+38} ${ex+19} ${ey-35} ${ex} ${ey}`; }
        else { const sx=a.left,sy=a.cy,ex=b.right,ey=b.cy,off=Math.max(15,(sx-ex)*.4);d=`M${sx} ${sy} C${sx-off} ${sy} ${ex+off} ${ey} ${ex} ${ey}`; }
        const line=document.createElementNS(svgNS,'path');line.setAttribute('d',d);line.setAttribute('class','sc-flow-edge'+(i===2?' sc-flow-edge--main':''));svg.append(line);
        const streak=document.createElementNS(svgNS,'path');streak.setAttribute('d',d);streak.setAttribute('pathLength','100');streak.setAttribute('class','sc-flow-glow');streak.style.animationDelay=`-${i*0.85}s`;svg.append(streak);
      });
    }
    nodes.forEach((node,i) => {
      node.setAttribute('aria-pressed',String(i===0));
      node.addEventListener('click',() => {
        nodes.forEach((n,j)=>{n.classList.toggle('is-current',i===j);n.setAttribute('aria-pressed',String(i===j));});
        if (detail) {detail.querySelector('small').textContent=descriptions[i][0];detail.querySelector('strong').textContent=descriptions[i][1];}
      });
    });
    if ('ResizeObserver' in window) new ResizeObserver(connect).observe(root);
    else window.addEventListener('resize',connect);
    const panel=root.closest('[data-dir-panel]');
    if(panel)new MutationObserver(()=>{if(!panel.hidden)requestAnimationFrame(connect)}).observe(panel,{attributes:true,attributeFilter:['hidden']});
    requestAnimationFrame(connect);
  });

  document.querySelectorAll('[data-sc-marketing]').forEach((root) => {
    const overlay = root.querySelector('[data-media-overlay]');
    const large = root.querySelector('[data-media-large]');
    const title = root.querySelector('.sc-media-overlay [data-media-title]');
    const desc = root.querySelector('[data-media-desc]');
    const close = root.querySelector('[data-media-close]');
    let previous = null;
    function dismiss() {overlay.hidden=true;large.removeAttribute('src');if(previous)previous.focus();}
    root.querySelectorAll('[data-media-index]').forEach(tile => tile.addEventListener('click',() => {
      previous=tile;large.src=tile.dataset.mediaSrc;large.alt=tile.dataset.mediaTitle;
      title.textContent=tile.dataset.mediaTitle;desc.textContent=tile.dataset.mediaSubtitle;
      overlay.hidden=false;close.focus();
    }));
    close.addEventListener('click',dismiss);
    overlay.addEventListener('click',e=>{if(e.target===overlay)dismiss();});
    overlay.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();dismiss();}});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!overlay.hidden)dismiss();});
  });

  document.querySelectorAll('[data-sc-support]').forEach(root => {
    const items=[...root.querySelectorAll('.sc-support-item')];
    const reveal=()=>{
      items.forEach((item,i)=>{
        if(!reduce.matches){item.style.animationDelay=`${i*105}ms`;item.classList.add('is-animated');}
      });
    };
    if('IntersectionObserver' in window){
      const observer=new IntersectionObserver(entries=>{
        if(entries[0]?.isIntersecting){reveal();observer.disconnect();}
      },{threshold:.15});observer.observe(root);
    }else reveal();
  });

  document.querySelectorAll('[data-sc-cycle]').forEach(root => {
    const orbit=root.querySelector('[data-cycle-orbit]');
    const steps=root.querySelector('[data-cycle-steps]');
    root.querySelectorAll('[data-sc-cycle-mode]').forEach(button=>button.addEventListener('click',()=>{
      const mode=button.dataset.scCycleMode;
      orbit.hidden=mode!=='orbit';steps.hidden=mode!=='steps';
      root.querySelectorAll('[data-sc-cycle-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    }));
  });
})();
