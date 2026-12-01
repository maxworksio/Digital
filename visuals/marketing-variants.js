/* V11.19 Marketing visual experiments.
   Three bespoke, local, dependency-free interactive concepts.
   All flows and object densities are illustrative, NOT conversion figures. */
(() => {
  'use strict';
  if (window.__marketingVariantsV119) return;
  window.__marketingVariantsV119 = true;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const round = (v,min,max) => Math.min(max,Math.max(min,v));
  const make=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;};

  function makeCanvas(scene){
    const canvas=make('canvas','mkt-canvas');canvas.setAttribute('aria-hidden','true');
    scene.append(canvas);
    const ctx=canvas.getContext('2d',{alpha:true});
    let w=1,h=1,dpr=1;
    return {
      canvas,ctx,
      dimensions:()=>({w,h}),
      resize(){
        const r=scene.getBoundingClientRect();w=Math.max(100,r.width);h=Math.max(100,r.height);
        dpr=Math.min(2,window.devicePixelRatio||1);
        canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
        ctx.setTransform(dpr,0,0,dpr,0,0);
      },
    };
  }
  function line(ctx,x1,y1,x2,y2,color,width=1){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}

  function chromeRibbons(scene){
    const cv=makeCanvas(scene);
    const overlays=make('div','mkt-ribbon-labels');
    ['ПОИСК КОНТАКТОВ','ПРЕДЛОЖЕНИЕ','ПЕРЕГОВОРЫ','ИНТЕГРАЦИИ'].forEach((label,i)=>{
      const tag=make('span','mkt-ribbon-stage',label);tag.style.left=(11+i*25.8)+'%';overlays.append(tag);
    });
    scene.append(overlays);
    let pointer=null;
    const n=5;
    const lanes=[-2,-1,0,1,2];
    const yAt=(x,i,t,w,h)=>{
      const p=x/w;
      const spread=(.18-.087*Math.sin(Math.PI*p));
      return h*(.53 + lanes[i]*spread*.57 + .026*Math.sin((p*1.4+i*.37)*Math.PI*2+t*.22+i*.6));
    };
    function paint(time){
      if(!cv.ctx)return;
      const {w,h}=cv.dimensions(),ctx=cv.ctx;
      ctx.clearRect(0,0,w,h);
      const t=time*.001;
      // Fine studio guide-lines establish the different commercial phases.
      [0.14,.397,.654,.91].forEach((p,i)=>{
        line(ctx,p*w,h*.20,p*w,h*.82,'rgba(215,230,242,.08)',1);
        const g=ctx.createRadialGradient(p*w,h*.52,1,p*w,h*.52,h*.38);
        g.addColorStop(0,'rgba(195,215,232,.034)');g.addColorStop(1,'rgba(195,215,232,0)');
        ctx.fillStyle=g;ctx.fillRect(p*w-h*.35,h*.12,h*.70,h*.85);
      });
      let highlight=-1,closest=999;
      if(pointer){lanes.forEach((_,i)=>{const d=Math.abs(pointer.y-yAt(pointer.x,i,t,w,h));if(d<closest){closest=d;highlight=i;}});if(closest>36)highlight=-1;}
      for(let i=0;i<n;i++){
        const selected=highlight===-1||i===highlight;
        ctx.save();ctx.globalAlpha=selected?1:.16;ctx.lineCap='round';ctx.lineJoin='round';
        ctx.beginPath();
        const lo=w*.035,hi=w*.963;
        for(let j=0;j<=160;j++){
          const x=lo+(hi-lo)*j/160;
          const y=yAt(x,i,t,w,h);
          if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
        }
        const grad=ctx.createLinearGradient(w*.025,0,w*.975,0);
        grad.addColorStop(0,'rgba(105,141,166,.09)');grad.addColorStop(.18,'rgba(172,198,217,.55)');
        grad.addColorStop(.43,'rgba(238,247,255,.83)');grad.addColorStop(.69,'rgba(138,169,191,.6)');grad.addColorStop(1,'rgba(220,237,249,.12)');
        ctx.shadowColor='rgba(195,219,238,.22)';ctx.shadowBlur=13;ctx.strokeStyle=grad;
        ctx.lineWidth=12+(i%3)*3;ctx.stroke();ctx.shadowBlur=0;
        const shine=ctx.createLinearGradient(0,h*.28,0,h*.8);
        shine.addColorStop(0,'rgba(254,255,255,.9)');shine.addColorStop(.7,'rgba(236,245,252,.2)');shine.addColorStop(1,'rgba(130,171,199,.11)');
        ctx.strokeStyle=shine;ctx.lineWidth=1.1;ctx.stroke();
        // Streaks moving on the same ribbon, not plotted data values.
        for(let k=0;k<3;k++){
          const p=((t*(.048+.01*i)+k/3+i*.17)%1);
          const x=lo+(hi-lo)*p,y=yAt(x,i,t,w,h);
          const r=3.5+(selected?1.8:0);
          const b=ctx.createRadialGradient(x,y,0,x,y,r*5);
          b.addColorStop(0,'rgba(255,255,255,.85)');b.addColorStop(.28,'rgba(211,231,248,.38)');b.addColorStop(1,'rgba(211,231,248,0)');
          ctx.fillStyle=b;ctx.beginPath();ctx.arc(x,y,r*5,0,2*Math.PI);ctx.fill();
          ctx.beginPath();ctx.ellipse(x,y,r*1.5,1.05,0,0,2*Math.PI);ctx.fillStyle='#f7fcff';ctx.fill();
        }
        ctx.restore();
      }
    }
    cv.canvas.addEventListener('pointermove',event=>{const r=cv.canvas.getBoundingClientRect();pointer={x:event.clientX-r.left,y:event.clientY-r.top};});
    cv.canvas.addEventListener('pointerleave',()=>pointer=null);
    return {resize:cv.resize,paint};
  }

  function init(host){
    if(host.dataset.ready) return; host.dataset.ready='true';
    host.replaceChildren();
    const top=make('div','mkt-top');
    const brand=make('div','mkt-brand');brand.innerHTML='<i></i><span>PARTNERSHIP / COMMERCE</span>';
    top.append(brand);
    const scene=make('div','mkt-scene');
    const bottom=make('div','mkt-bottom');
    const metric=make('div','mkt-metric');metric.innerHTML='<strong>1 000+</strong><span>коммуникаций с авторами и партнёрами</span>';
    bottom.append(metric);host.append(top,scene,bottom);
    let renderer=chromeRibbons(scene),raf=0,active=false,visible=false;
    const isVisible=()=>!host.closest('[data-showcase-panel]')?.hidden && host.getBoundingClientRect().width>0 && visible && !document.hidden;
    function tick(t){
      if(!active||!renderer)return;
      renderer.paint?.(reduce.matches?0:t);
      if(!reduce.matches)raf=requestAnimationFrame(tick);
    }
    function stop(){active=false;cancelAnimationFrame(raf);}
    function start(){if(active)return;active=true;raf=requestAnimationFrame(tick);}
    function sync(){if(isVisible())start();else stop();}
    const ro=new ResizeObserver(()=>{renderer?.resize?.();renderer?.paint?.(0);});ro.observe(host);
    const panel=host.closest('[data-showcase-panel]');
    if(panel)new MutationObserver(sync).observe(panel,{attributes:true,attributeFilter:['hidden']});
    if('IntersectionObserver' in window){new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??false;sync();},{rootMargin:'120px 0px'}).observe(host);}else visible=true;
    reduce.addEventListener?.('change',()=>{stop();renderer?.paint?.(0);sync();});
    document.addEventListener('visibilitychange',sync);
    renderer.resize?.();
    renderer.paint?.(0);
    sync();
  }
  const bootstrap=()=>document.querySelectorAll('[data-marketing-variants]').forEach(init);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bootstrap,{once:true});else bootstrap();
})();
