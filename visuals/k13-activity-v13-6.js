/* K13 activity visual. A self-contained SVG implementation of the interaction
   shown in the Animorio activity heatmap reference, not the original source. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const makeSvg = (tag, props = {}) => {
    const node = document.createElementNS(NS, tag);
    for (const [name, val] of Object.entries(props)) node.setAttribute(name, String(val));
    return node;
  };
  document.querySelectorAll('[data-k13-activity]').forEach(root => {
    if (root.dataset.ready === 'true') return;
    root.dataset.ready = 'true';
    const svg = root.querySelector('[data-k13-activity-svg]');
    const board = root.querySelector('[data-k13-activity-board]');
    const tooltip = root.querySelector('[data-k13-activity-tip]');
    if (!svg || !board || !tooltip) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const COLORS = ['#edeaf3','#ddd8ec','#c6bfe3','#ada4d8','#8d82c5'];
    const PHRASES = [
      'Проверка агентов','Проверка медиа','Новая задача','Темная тема','Светлая тема','Панель команд',
      'Рабочий журнал','Быстрый поиск','Загрузка файлов','Выбор сценария','Настройка интерфейса','История действий',
      'Монтаж ролика','Музыкальный трек','Список файлов','Каталог звуков','Проверка сценария','Избранные материалы',
      'Обработка медиа','Режим агента','Связь модулей','Смена темы','Работа фильтров','Выбор модели',
      'Новый проект','Статус задачи','Работа проектов','Панель задач','Проверка журнала','Работа избранного'
    ];
    const MAGNIFY = .55, RADIUS = 2.8;
    let cells = [], ring, labels, pitch = 14, side = 10, left = 24, top = 23, cols = 18;
    let raf = 0, start = performance.now(), currentX = -100, currentY = -100;
    let mouse = false, active = -1, springX=0,springY=0,vx=0,vy=0,last=0;
    let isVisible = true, destroyed = false;
    const seedVal = (n) => { let x = Math.sin(n * 78.233 + 17.3) * 43758.5453; return x - Math.floor(x); };
    const label = (txt, x, y, anchor = 'start') => {
      const t=makeSvg('text',{x,y,'text-anchor':anchor,class:'k13-activity-label'});t.textContent=txt; svg.appendChild(t);return t;
    };
    function build(){
      const width = Math.max(220, board.clientWidth || 420);
      cols = width > 580 ? 26 : width > 410 ? 20 : width > 305 ? 18 : 16;
      left = width > 360 ? 28 : 7;
      const chartWidth = Math.max(175,width - left - 3);
      pitch = chartWidth / cols;
      side = Math.max(5.2, pitch * .70);
      top = 26;
      const height = top + pitch*7 + 6;
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      svg.setAttribute('aria-label','Динамика разработки K13 — декоративная интерактивная карта');
      svg.replaceChildren();cells=[];
      if(left>10){label('ПН',0,top+pitch*.28);label('СР',0,top+pitch*2.27);label('ПТ',0,top+pitch*4.27);}
      for(let c=0;c<cols;c++){
        if(c%5===0) label(['I','II','III','IV','V','VI'][Math.floor(c/5)%6],left+c*pitch,12);
        for(let r=0;r<7;r++){
          const idx=c*7+r, x=left+(c+.5)*pitch, y=top+(r+.5)*pitch;
          const rnd=seedVal(idx*1.8+7);
          const level=rnd<.24?0:rnd<.46?1:rnd<.7?2:rnd<.91?3:4;
          const g=makeSvg('g',{class:'k13-activity-cell',transform:`translate(${x} ${y}) scale(${reduce.matches?1:.01})`});
          const tile=makeSvg('rect',{x:-side/2,y:-side/2,width:side,height:side,rx:Math.min(3,side*.25),fill:COLORS[level]});
          g.appendChild(tile);svg.appendChild(g);
          const phrase = PHRASES[Math.floor(seedVal(idx * 9.13 + 3.7) * PHRASES.length)] || PHRASES[idx % PHRASES.length];
          cells.push({x,y,c,r,level,idx,g,tile,phrase,show:reduce.matches?1:0,hover:0,streak:0,lastScale:-1});
        }
      }
      ring = makeSvg('rect',{class:'k13-activity-ring',x:-side/2-2,y:-side/2-2,width:side+4,height:side+4,rx:Math.min(4,side*.32)});
      svg.appendChild(ring);
      mouse=false;active=-1;tooltip.classList.remove('is-visible');
      start=performance.now();springX=0;springY=0;vx=0;vy=0;
    }
    function pointerAt(e){
      const m=svg.getScreenCTM();if(!m)return;
      const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
      const p=pt.matrixTransform(m.inverse());currentX=p.x;currentY=p.y;
      let nearest=-1,min=1e10;
      for(let i=0;i<cells.length;i++){
        const dx=currentX-cells[i].x,dy=currentY-cells[i].y,d=dx*dx+dy*dy;
        if(d<min){min=d;nearest=i;}
      }
      active=(min<pitch*pitch*3.4)?nearest:-1;
      mouse=active>=0;
      if(mouse){
        const cell=cells[active];
        tooltip.textContent = cell.phrase;
        const ptScreen=svg.createSVGPoint();ptScreen.x=cell.x;ptScreen.y=cell.y;
        const screenPt=ptScreen.matrixTransform(svg.getScreenCTM());
        const box=board.getBoundingClientRect();
        let tx=screenPt.x-box.left,ty=screenPt.y-box.top;
        tx=Math.max(68,Math.min(box.width-68,tx));
        tooltip.style.left=`${tx}px`;
        tooltip.style.top=`${Math.max(37,ty)}px`;
        tooltip.classList.add('is-visible');
      }else tooltip.classList.remove('is-visible');
    }
    const leave=()=>{mouse=false;active=-1;tooltip.classList.remove('is-visible');};
    board.addEventListener('pointermove',pointerAt);
    board.addEventListener('pointerdown',pointerAt);
    board.addEventListener('pointerleave',leave);
    board.addEventListener('pointerup', e=>{if(e.pointerType!=='mouse')leave();});
    board.addEventListener('pointercancel',leave);
    function draw(now){
      if(destroyed)return;
      const elapsed=(now-start)/1000;
      const cycle=elapsed%13.5;
      const animate=!reduce.matches;
      const lit=reduce.matches?1:Math.min(1, Math.max(0,cycle<8?1:cycle<10.4?1-(cycle-8)/2.4:0));
      const streakPhase = cycle>5.3&&cycle<7.8 && !mouse;
      for(const cell of cells){
        let wantedShow=reduce.matches?1:Math.min(1,Math.max(0,(elapsed-(cell.c+cell.r*.7)*.032)/.65));
        wantedShow= 1+2.1*Math.pow(wantedShow-1,3)+1.1*Math.pow(wantedShow-1,2); // back-out
        wantedShow=Math.max(.01,wantedShow);
        if(animate && !mouse && cycle>8) wantedShow=Math.max(.01,lit);
        if(mouse) wantedShow=1;
        cell.show += (wantedShow-cell.show)*.24;
        const d=Math.hypot((currentX-cell.x)/pitch,(currentY-cell.y)/pitch);
        const goal=mouse?Math.pow(Math.max(0,1-d/RADIUS),2):0;
        cell.hover+=(goal-cell.hover)*.19;
        const marked=streakPhase && cell.idx%7===4 && cell.c>cols*.33&&cell.c<cols*.73;
        const scale=cell.show*(1+MAGNIFY*cell.hover+(marked?.08:0));
        if(Math.abs(scale-cell.lastScale)>.002){
          cell.g.setAttribute('transform',`translate(${cell.x.toFixed(2)} ${cell.y.toFixed(2)}) scale(${scale.toFixed(3)})`);
          cell.lastScale=scale;
        }
        const targetFill=marked?'#a49ad6':COLORS[cell.level];
        if(cell.tile.getAttribute('fill')!==targetFill)cell.tile.setAttribute('fill',targetFill);
      }
      if(mouse && active>=0){
        const target=cells[active];
        if(!last || !Number.isFinite(springX)||Math.abs(springX)>5000){springX=target.x;springY=target.y;}
        if(reduce.matches){springX=target.x;springY=target.y;}
        else {
          for(let sub=0;sub<2;sub++){
            vx+=(target.x-springX)*210/3600;vy+=(target.y-springY)*210/3600;
            vx*=.76;vy*=.76;springX+=vx;springY+=vy;
          }
        }
        ring.setAttribute('transform',`translate(${springX.toFixed(2)} ${springY.toFixed(2)})`);
        ring.setAttribute('opacity','1');
      }else{ring.setAttribute('opacity','0');vx=vy=0;}
      last=now;
      raf=requestAnimationFrame(draw);
    }
    build();
    let resizeTick=0;
    const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(()=>{
      cancelAnimationFrame(resizeTick);
      resizeTick=requestAnimationFrame(build);
    }):null;
    observer?.observe(board);
    const intersection=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(entries=>{
      isVisible=entries[0]?.isIntersecting!==false;
      if(isVisible && !raf)raf=requestAnimationFrame(draw);
      if(!isVisible && raf){cancelAnimationFrame(raf);raf=0;last=0;}
    },{threshold:.01}):null;
    // Lightweight by default: avoid running animation continuously offscreen.
    intersection?.observe(root);
    raf=requestAnimationFrame(draw);
    window.addEventListener('pagehide',()=>{destroyed=true;cancelAnimationFrame(raf);observer?.disconnect();intersection?.disconnect();},{once:true});
  });
})();
