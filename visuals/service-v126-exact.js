/* V12.6 Animorio-reference review. Independently authored interaction code.
 * Browser-native animation API; no external runtime or credentials needed. */
(() => {
 'use strict';
 if (window.__maximRefVisuals126) return;
 window.__maximRefVisuals126 = true;
 const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
 const $ = (root, q) => root.querySelector(q);
 const $$ = (root, q) => Array.from(root.querySelectorAll(q));
 const onReady = () => {
  $$(document, '[data-ref-journey]').forEach(root => {
   const panes = $$(root, '[data-ref-j-pane]');
   const buttons = $$(root, '[data-ref-j-to]');
   const names=['Предложение','Первый опыт','Использование','Обратная связь'];
   const descriptions=['От первого контакта к понятному выбору.','Простой первый шаг и знакомство с сервисом.','Доступ, настройки и поддержка связаны.','Вопросы становятся основанием для улучшений.'];
   let index=0, seen=false, timer;
   const stop = () => { if(timer) clearInterval(timer);timer=undefined; };
   const paint = (n) => {
    index=(n+4)%4;
    panes.forEach((p,i)=>{p.classList.toggle('is-visible',i===index);p.setAttribute('aria-hidden',String(i!==index));});
    buttons.forEach((b,i)=>{b.classList.toggle('is-current',i===index);b.setAttribute('aria-pressed',String(i===index));});
    const titleNode=$(root,'[data-ref-j-title]'); if(titleNode) titleNode.textContent=names[index];
    const descNode=$(root,'[data-ref-j-desc]'); if(descNode) descNode.textContent=descriptions[index];
    const countNode=$(root,'[data-ref-j-count]'); if(countNode) countNode.textContent=`0${index+1} / 04`;
   };
   const start=()=>{stop();if(!reduced.matches && seen)timer=setInterval(()=>paint(index+1),5200);};
   buttons.forEach((b,i)=>b.addEventListener('click',()=>{paint(i);start();}));
   root.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();paint(index+(e.key==='ArrowRight'?1:-1));start();buttons[index].focus();}});
   root.addEventListener('pointerenter',stop);root.addEventListener('pointerleave',start);
   if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{seen=entries[0].isIntersecting;if(seen)start();else stop();},{threshold:.2});observer.observe(root);}else{seen=true;start();}
   paint(0);
  });
  $$(document,'[data-ref-chat]').forEach(root=>{
   const messages=$(root,'[data-ref-chat-messages]');
   const typing=$(root,'[data-ref-chat-typing]');
   const field=$(root,'input[name=message]');
   const quick=$(root,'[data-ref-chat-quick]');
   const greeting='Здравствуйте! Подскажите, с чем нужна помощь?';
   const scripts={
    start:{question:'Как начать?',answer:'Для знакомства с сервисом можно открыть пробный доступ. Подскажу, где находится нужный пункт.'},
    access:{question:'Не работает доступ',answer:'Давайте уточним, на каком шаге возникла трудность, и проверим настройки.'},
    plan:{question:'Вопрос о тарифе',answer:'Расскажу, где посмотреть условия тарифа и что входит в подписку.'},
   };
   let pending=null;
   function scroll(){messages.scrollTo({top:messages.scrollHeight,behavior:reduced.matches?'instant':'smooth'});}
   function bubble(content, side){
    const el=document.createElement('div');el.className='ref-chat-bubble ref-chat-bubble--'+side;el.textContent=content;
    messages.appendChild(el);scroll();return el;
   }
   function reset(){
    if(pending)clearTimeout(pending);pending=null;
    messages.replaceChildren();typing.hidden=true;quick.hidden=false;field.value='';bubble(greeting,'reply');
   }
   function respond(question,answer){
    if(pending)clearTimeout(pending);
    typing.hidden=true;
    bubble(question,'sent');quick.hidden=true;
    pending=setTimeout(()=>{typing.hidden=false;scroll();pending=setTimeout(()=>{typing.hidden=true;bubble(answer,'reply');quick.hidden=false;pending=null;},reduced.matches?0:1000);},reduced.matches?0:370);
   }
   $$(root,'[data-chat-question]').forEach(button=>button.addEventListener('click',()=>{const item=scripts[button.dataset.chatQuestion];respond(item.question,item.answer);}));
   $(root,'[data-ref-chat-form]').addEventListener('submit',e=>{
    e.preventDefault();const value=field.value.trim();if(!value)return;
    field.value='';respond(value,'Спасибо за вопрос. В настоящем сервисе обращение уточняется специалистом. Здесь показана демонстрация интерфейса.');
   });
   $(root,'[data-ref-chat-replay]').addEventListener('click',reset);
  });
  $$(document,'[data-ref-tables]').forEach(root=>{
   const buttons=$$(root,'[data-ref-table-view]');
   const scenes=$$(root,'[data-ref-table-scene]');
   const show = n=>{
    buttons.forEach(b=>{let current=b.dataset.refTableView===n;b.classList.toggle('is-selected',current);b.setAttribute('aria-pressed',String(current));});
    scenes.forEach(s=>{const current=s.dataset.refTableScene===n;s.hidden=!current;s.classList.toggle('is-current',current);});
   };
   buttons.forEach(b=>b.addEventListener('click',()=>show(b.dataset.refTableView)));
   const body=$(root,'[data-ref-sort-body]');
   const sortButtons=$$(root,'[data-ref-sort]');
   let sortBy='label',descending=false;
   const order = key => {
    if (key===sortBy)descending=!descending;else{sortBy=key;descending=false;}
    const rows=$$(body,'tr');
    const before=new Map(rows.map(el=>[el,el.getBoundingClientRect()]));
    rows.sort((a,b)=>a.dataset['sort'+key[0].toUpperCase()+key.slice(1)].localeCompare(b.dataset['sort'+key[0].toUpperCase()+key.slice(1)],'ru')*(descending?-1:1));
    rows.forEach(r=>body.appendChild(r));
    if(!reduced.matches){
     rows.forEach(el=>{const first=before.get(el),last=el.getBoundingClientRect(),dy=first.top-last.top;if(Math.abs(dy)>1)el.animate([{transform:`translateY(${dy}px)`},{transform:'translateY(0)'}],{duration:540,easing:'cubic-bezier(.22,.8,.21,1)'});});
    }
    sortButtons.forEach(b=>{const active=b.dataset.refSort===key;b.setAttribute('aria-sort',active?(descending?'descending':'ascending'):'none');});
   };
   sortButtons.forEach(b=>b.addEventListener('click',()=>order(b.dataset.refSort)));
   $$(root,'[data-ref-order]').forEach(container=>{
    const button=$(container,'[data-ref-order-button]');
    const detail=$(container,'[data-ref-order-detail]');
    button.addEventListener('click',()=>{
     const open=button.getAttribute('aria-expanded')==='true';
     $$(root,'[data-ref-order]').forEach(other=>{
      if(other===container)return;
      const otherB=$(other,'[data-ref-order-button]'),otherD=$(other,'[data-ref-order-detail]');
      otherB.setAttribute('aria-expanded','false');otherD.hidden=true;otherD.style.height='';
     });
     if(open){button.setAttribute('aria-expanded','false');
      if(reduced.matches){detail.hidden=true;return;}
      detail.animate([{height:detail.offsetHeight+'px',opacity:1},{height:'0px',opacity:0}],{duration:360,easing:'cubic-bezier(.2,.8,.2,1)'}).onfinish=()=>{detail.hidden=true;detail.style.height='';};
     }else{button.setAttribute('aria-expanded','true');detail.hidden=false;
      if(!reduced.matches){detail.animate([{height:'0px',opacity:0},{height:detail.scrollHeight+'px',opacity:1}],{duration:450,easing:'cubic-bezier(.2,.8,.2,1)'});}
     }
    });
   });
   $$(root,'[data-ref-toggle-col]').forEach(button=>button.addEventListener('click',()=>{
    const id=button.dataset.refToggleCol,on=button.getAttribute('aria-pressed')!=='true';
    button.setAttribute('aria-pressed',String(on));button.textContent=(id==='contact'?'Этап':'Клиентский опыт')+(on?' ✓':' +');
    $$(root,`[data-ref-col="${id}"]`).forEach(el=>el.classList.toggle('ref-col-hidden',!on));
   }));
   show('sort');
  });
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',onReady,{once:true});else onReady();
})();
