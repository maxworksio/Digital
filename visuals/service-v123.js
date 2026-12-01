/* V12.3 — local interactive presentation concepts for the business case.
 * Inspired by public demos (React Bits Stepper, Codrops Origami/Coins,
 * Codrops Threepipe Device Showcase, Three.js interactive cube waves,
 * and Rive Motion UI). No original third-party package was bundled.
 * No external assets or network calls required. */
(() => {
 'use strict';
 if (window.__serviceV123) return;
 window.__serviceV123 = true;
 const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const prefersStill = () => !!reduce?.matches;
 const $ = (root, selector) => root.querySelector(selector);
 const $$ = (root, selector) => [...root.querySelectorAll(selector)];
 const clamp = (v,min,max) => Math.min(max,Math.max(min,v));

 // 01: Compact, meaningful and keyboard-operable process stepper.
 $$ (document,'[data-v123-stepper]').forEach(root => {
   const steps = [
     {title:'Ценность продукта',description:'Формулируем предложение, которое понятно с первого контакта.',symbol:'↗'},
     {title:'Понятный старт',description:'Пробный доступ помогает познакомиться с сервисом до покупки.',symbol:'◎'},
     {title:'Использование без лишних шагов',description:'Тарифы, доступ и помощь связаны в один понятный сценарий.',symbol:'⌘'},
     {title:'Решения из обратной связи',description:'Обращения пользователей помогают уточнять продукт и инструкции.',symbol:'↺'}
   ];
   const buttons = $$(root,'[data-step]');
   const title = $(root,'[data-step-title]'),desc=$(root,'[data-step-desc]');
   const index = $(root,'[data-step-index]'),progress=$(root,'[data-step-progress]');
   const symbol=$(root,'.v123-stepper-symbol'),stage=$(root,'[data-step-content]');
   let current=0;
   const change=n=>{
     current=(n+steps.length)%steps.length;
     buttons.forEach((b,i)=>{b.classList.toggle('is-active',i===current);b.setAttribute('aria-pressed',String(i===current));});
     stage.classList.remove('is-changing');void stage.offsetHeight;
     title.textContent=steps[current].title;desc.textContent=steps[current].description;
     symbol.textContent=steps[current].symbol;
     index.textContent=`${String(current+1).padStart(2,'0')} / 04`;
     progress.style.width=`${(current+1)*25}%`;
     if(!prefersStill())stage.classList.add('is-changing');
   };
   buttons.forEach((b,i)=>{b.addEventListener('click',()=>change(i));b.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();let n=(i+(e.key==='ArrowRight'?1:-1)+4)%4;change(n);buttons[n].focus();}})});
   $(root,'[data-step-prev]').addEventListener('click',()=>change(current-1));
   $(root,'[data-step-next]').addEventListener('click',()=>change(current+1));
   change(0);
 });

 // 02: Optional side-by-side concepts, with the coin art visible by default.
 $$ (document,'[data-v123-commerce]').forEach(root=>{
   const coins=$(root,'[data-commerce-coins]'),motion=$(root,'[data-commerce-motion]');
   const captions=[
     ['Коммерческое предложение','От формулировки ценности — к первому диалогу'],
     ['Поиск и переговоры','Контакт с авторами и согласование условий'],
     ['Развитие партнёрств','Поддержка сотрудничества и рекламных интеграций']
   ];
   const choose=i=>{
     $$(root,'[data-coin]').forEach((coin,n)=>coin.classList.toggle('is-chosen',n===i));
     $(root,'[data-coin-title]').textContent=captions[i][0];
     $(root,'[data-coin-sub]').textContent=captions[i][1];
   };
   $$(root,'[data-coin]').forEach((b,i)=>b.addEventListener('click',()=>choose(i)));
   $$(root,'[data-commerce-view]').forEach(button=>button.addEventListener('click',()=>{
     let isCoins=button.dataset.commerceView==='coins';
     coins.hidden=!isCoins;motion.hidden=isCoins;
     $$(root,'[data-commerce-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
   }));
   choose(0);
 });

 // 03: Device illustration with the service's actual bot screenshots on iPhone.
 $$ (document,'[data-v123-devices]').forEach(root=>{
   const stage=$(root,'[data-device-stage]'),phoneImg=$(root,'[data-device-image]'),caption=$(root,'[data-device-caption]');
   if (!phoneImg) return;
   const baseSrc=phoneImg.getAttribute('src')||'';
   const screens=[
     {file:'service-menu.webp',alt:'Экран главного меню Telegram-бота',caption:'Экран бота и иллюстрация UX-проработки'},
     {file:'service-trial.webp',alt:'Экран пробного доступа Telegram-бота',caption:'Пробный доступ без лишних шагов'},
     {file:'service-plans.webp',alt:'Экран выбора тарифа Telegram-бота',caption:'Подача подписки и тарифов'}
   ];
   const assetRoot=baseSrc.substring(0,baseSrc.lastIndexOf('/')+1);
   $$(root,'[data-device-screen]').forEach((button,index)=>button.addEventListener('click',()=>{
     phoneImg.src=assetRoot+screens[index].file;
     phoneImg.alt=screens[index].alt;
     caption.textContent=screens[index].caption;
     $$(root,'[data-device-screen]').forEach((b,i)=>{b.classList.toggle('is-active',i===index);b.setAttribute('aria-pressed',String(i===index));});
   }));
   if(!prefersStill()){
     stage.addEventListener('pointermove',e=>{
       if(e.pointerType==='touch')return;
       const r=stage.getBoundingClientRect();
       const xx=((e.clientX-r.left)/r.width-.5)*2;
       const yy=((e.clientY-r.top)/r.height-.5)*2;
       stage.style.setProperty('--tilt-x',`${(xx*6).toFixed(2)}px`);
       stage.style.setProperty('--tilt-y',`${(yy*5).toFixed(2)}px`);
     });
     stage.addEventListener('pointerleave',()=>{stage.style.setProperty('--tilt-x','0px');stage.style.setProperty('--tilt-y','0px');});
   }
 });

 // 04: Responsive animated isometric cube wave. Pure Canvas; pauses outside viewport.
 $$ (document,'[data-v123-wave]').forEach(root=>{
   const canvas=$(root,'[data-wave-canvas]');
   if(!canvas)return;
   const ctx=canvas.getContext('2d',{alpha:true});
   if(!ctx)return;
   let w=0,h=0,dpr=1,active=false,visible=false,raf=0,phase=0;
   let target={i:6,j:4,weight:.3},pointer={i:6,j:4,weight:.3};
   const cols=14,rows=10;
   const cell=(i,j)=>({x:w*.5+(i-j)*sx, y:h*.5+(i+j-(cols+rows-2)/2)*sy});
   let sx=14,sy=7;
   const poly=(p,fill)=>{
     ctx.beginPath();ctx.moveTo(p[0][0],p[0][1]);
     for(let i=1;i<p.length;i++)ctx.lineTo(p[i][0],p[i][1]);
     ctx.closePath();ctx.fillStyle=fill;ctx.fill();
   };
   const background=()=>{
     const g=ctx.createRadialGradient(w*.5,h*.45,12,w*.52,h*.51,w*.7);
     g.addColorStop(0,'rgba(255,255,255,.20)');g.addColorStop(1,'rgba(98,114,127,.04)');
     ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
   };
   function paint(time){
     if(!w||!h)return;
     ctx.clearRect(0,0,w,h);background();
     pointer.i+=(target.i-pointer.i)*.075;
     pointer.j+=(target.j-pointer.j)*.075;
     pointer.weight+=(target.weight-pointer.weight)*.055;
     const t=prefersStill()?0:time*.001;
     const entries=[];
     for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)entries.push({i,j});
     entries.sort((a,b)=>(a.i+a.j)-(b.i+b.j));
     entries.forEach(({i,j})=>{
       const loc=cell(i,j);
       const di=i-pointer.i,dj=j-pointer.j;
       const dist=Math.sqrt(di*di+dj*dj);
       const wave=pointer.weight*25*Math.exp(-dist*dist/14)*Math.cos(dist*1.25-t*3.6);
       const calm=(Math.sin(i*.47+j*.83+t*.65)+1)*5;
       const rise=Math.max(6,13+calm+wave);
       const top=loc.y-rise,base=loc.y+3;
       const x=loc.x,y=top;
       const topPts=[[x,y-sy*.95],[x+sx*.95,y],[x,y+sy*.95],[x-sx*.95,y]];
       const frontR=[[x+sx*.95,y],[x,y+sy*.95],[x,base+sy*.95],[x+sx*.95,base]];
       const frontL=[[x-sx*.95,y],[x,y+sy*.95],[x,base+sy*.95],[x-sx*.95,base]];
       const shade=clamp(190+rise*.38,186,222);
       const topFill=`rgb(${Math.round(shade+18)},${Math.round(shade+21)},${Math.round(shade+23)})`;
       const leftFill=`rgb(${Math.round(shade-11)},${Math.round(shade-5)},${Math.round(shade)})`;
       const rightFill=`rgb(${Math.round(shade-40)},${Math.round(shade-30)},${Math.round(shade-22)})`;
       poly(frontL,leftFill);poly(frontR,rightFill);poly(topPts,topFill);
       ctx.beginPath();ctx.moveTo(x-sx*.95,y);ctx.lineTo(x,y-sy*.95);ctx.lineTo(x+sx*.95,y);
       ctx.strokeStyle='rgba(255,255,255,.56)';ctx.lineWidth=.6;ctx.stroke();
       if(rise>29 && (i+j)%4===0){
         ctx.beginPath();ctx.arc(x,y-sy*.25,1.2,0,2*Math.PI);ctx.fillStyle='rgba(255,255,255,.74)';ctx.fill();
       }
     });
   }
   function resize(){
     const r=canvas.getBoundingClientRect();w=Math.max(150,r.width);h=Math.max(150,r.height);
     dpr=Math.min(2,window.devicePixelRatio||1);
     canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
     ctx.setTransform(dpr,0,0,dpr,0,0);
     sx=clamp(w/33,9.5,18);sy=sx*.52;
     paint(0);
   }
   const frame=ms=>{if(!active)return;phase=ms;paint(ms);raf=requestAnimationFrame(frame)};
   const sync=()=>{
     const should=visible && !document.hidden && !prefersStill();
     if(should&&!active){active=true;raf=requestAnimationFrame(frame)}
     if(!should&&active){active=false;cancelAnimationFrame(raf);paint(0)}
   };
   const updatePoint=e=>{
     const r=canvas.getBoundingClientRect();
     const x=e.clientX-r.left-w*.5,y=e.clientY-r.top-h*.5;
     const u=x/sx,v=y/sy+(cols+rows-2)/2;
     target.i=clamp((u+v)/2,0,cols-1);
     target.j=clamp((v-u)/2,0,rows-1);
     target.weight=1.4;
     if(prefersStill())paint(0);
   };
   canvas.addEventListener('pointermove',updatePoint);
   canvas.addEventListener('pointerleave',()=>{target.weight=.28;target.i=7;target.j=4;});
   const ro=window.ResizeObserver?new ResizeObserver(resize):null;
   ro?.observe(canvas);
   if(!ro)window.addEventListener('resize',resize);
   if(window.IntersectionObserver){
     const io=new IntersectionObserver(entries=>{visible=!!entries[0]?.isIntersecting;sync()},{rootMargin:'80px'});io.observe(root);
   } else visible=true;
   document.addEventListener('visibilitychange',sync);
   reduce?.addEventListener?.('change',sync);
   resize();sync();
 });

 // Motion is paused when not visible or when reduced motion is preferred.
 $$ (document,'.v123-commerce').forEach(root=>{
   if(!window.IntersectionObserver)return;
   const io=new IntersectionObserver(entries=>root.classList.toggle('v123-suspended',!entries[0]?.isIntersecting),{rootMargin:'80px'});
   io.observe(root);
 });
})();
