/* Local scoped fade scrolling: no changes to shared pages. */
(() => {
 const region=document.querySelector('[data-agents-future-scroll]');
 if(!region)return;
 const sync=()=>{const max=region.scrollHeight-region.clientHeight;region.dataset.atTop=String(region.scrollTop<=3);region.dataset.atEnd=String(region.scrollTop>=max-3);};
 region.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync,{passive:true});
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(sync).observe(region);
 sync();
})();
