/* V11.17 — single approved Product & UX presentation: Card Swap.
 * Local implementation, no external frameworks or CDNs. */
(() => {
  'use strict';
  if (window.__portfolioUxResultsLoaded) return;
  window.__portfolioUxResultsLoaded = true;
  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  };
  const assets = [
    {file:'ux-result-01.webp', title:'Лендинг', label:'Дизайн и коммерческая подача'},
    {file:'ux-result-02.webp', title:'Создание озвучки', label:'Настройка голоса и сценария'},
    {file:'ux-result-03.webp', title:'Визуальный кейс', label:'Демонстрация автоматизации'}
  ];
  function init(host) {
    host.replaceChildren();
    const root=host.dataset.assetRoot||'/images/';
    const top=make('div','ux-results-head');
    top.append(make('span','ux-results-eyebrow','04 / PRODUCT & UX'));
    host.append(top);
    host.append(make('span','ux-results-subtitle','ТРИ РЕЗУЛЬТАТА РАБОТЫ'));

    const scene=make('div','ux-results-scene');
    const stack=make('div','ux-results-stack');
    const cards=[];
    let slide=0;
    const zoom=make('div','ux-results-zoom');
    zoom.hidden=true;
    zoom.setAttribute('role','dialog');
    zoom.setAttribute('aria-modal','true');
    zoom.setAttribute('aria-label','Просмотр результата работы');
    const close=make('button','ux-results-zoom-close','×');
    close.type='button';
    close.setAttribute('aria-label','Закрыть изображение');
    const full=make('img','ux-results-zoom-photo');
    full.alt='';
    const zoomCaption=make('div','ux-results-zoom-caption');
    zoom.append(close,full,zoomCaption);
    let previousFocus=null;
    function hideZoom() {
      zoom.hidden=true;
      full.removeAttribute('src');
      previousFocus?.focus();
      previousFocus=null;
    }
    close.addEventListener('click',hideZoom);
    zoom.addEventListener('click',event=>{if(event.target===zoom)hideZoom();});
    host.addEventListener('keydown',event=>{
      if(event.key==='Escape'&&!zoom.hidden){event.preventDefault();hideZoom();}
    });
    function openZoom(i,trigger) {
      previousFocus=trigger;
      full.src=root+assets[i].file;
      full.alt=assets[i].title;
      zoomCaption.textContent=`${assets[i].title} · ${assets[i].label}`;
      zoom.hidden=false;
      close.focus();
    }
    assets.forEach((item,i)=>{
      const card=make('button','ux-results-card');
      card.type='button';
      card.setAttribute('aria-label',`Показать работу: ${item.title}`);
      const img=make('img','ux-results-thumb');
      img.src=root+item.file;
      img.alt='';
      img.loading='lazy';
      img.decoding='async';
      const footer=make('div','ux-results-card-caption');
      footer.append(make('strong','',item.title),make('span','',item.label));
      card.append(img,footer);
      card.addEventListener('click',()=>{
        if(i===slide)openZoom(i,card);
        else {slide=i;draw();}
      });
      stack.append(card);cards.push(card);
    });
    const nav=make('div','ux-results-nav');
    const prev=make('button','ux-results-arrow','←');
    const next=make('button','ux-results-arrow','→');
    prev.type=next.type='button';
    prev.setAttribute('aria-label','Предыдущая работа');
    next.setAttribute('aria-label','Следующая работа');
    const dots=make('span','ux-results-dots');
    const dotButtons=assets.map((item,i)=>{
      const dot=make('button','ux-results-dot');
      dot.type='button';
      dot.setAttribute('aria-label',`Перейти к работе: ${item.title}`);
      dot.addEventListener('click',()=>{slide=i;draw();});
      dots.append(dot);
      return dot;
    });
    function draw() {
      cards.forEach((card,i)=>{
        const position=(i-slide+assets.length)%assets.length;
        card.dataset.place=position===0?'front':position===1?'right':'left';
        card.setAttribute('aria-pressed',String(position===0));
      });
      dotButtons.forEach((dot,i)=>dot.setAttribute('aria-current',String(i===slide)));
    }
    prev.addEventListener('click',()=>{slide=(slide+assets.length-1)%assets.length;draw();});
    next.addEventListener('click',()=>{slide=(slide+1)%assets.length;draw();});
    nav.append(prev,dots,next);
    scene.append(stack,nav);
    host.append(scene,make('span','ux-results-hint','НАЖМИТЕ НА КАРТОЧКУ ДЛЯ УВЕЛИЧЕНИЯ'),zoom);
    draw();
    host.classList.add('is-ready');
  }
  function start(){
    document.querySelectorAll('[data-ux-results]').forEach(host=>{
      try {init(host);} catch(error){console.error('[Product & UX]',error);}
    });
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
