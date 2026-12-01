/* Magic UI Terminal animation port for standalone Astro & file:// preview.
   Reference: https://magicui.design/docs/components/terminal */
(() => {
  const terminal = document.querySelector('[data-ai-terminal]');
  if (!terminal) return;
  const lines = [...terminal.querySelectorAll('.ai-terminal-line')];
  if (!lines.length) return;
  const scroller = terminal.querySelector('[data-ai-terminal-scroll]');
  const original = lines.map(line => line.textContent);
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let started = false;
  let stopped = false;
  const sleep = ms => new Promise(done => setTimeout(done, ms));
  const reveal = () => {
    terminal.dataset.ready = 'true';
    lines.forEach((line, i) => {
      line.textContent = original[i];
      line.dataset.visible = 'true';
      line.classList.remove('is-typing');
    });
  };
  const run = async () => {
    if (started) return;
    started = true;
    if (reduce.matches || document.hidden) return reveal();
    lines.forEach(line => { line.textContent = ''; line.removeAttribute('data-visible'); });
    terminal.dataset.ready = 'true';
    for (let i=0; i<lines.length && !stopped; i++) {
      const line = lines[i];
      line.dataset.visible = 'true';
      const text = original[i];
      if (line.hasAttribute('data-ai-terminal-type')) {
        line.classList.add('is-typing');
        for (let j=0; j<=text.length && !stopped; j++) {
          line.textContent = text.slice(0,j);
          await sleep(28);
        }
        line.classList.remove('is-typing');
      } else {
        line.textContent = text;
        await sleep(260);
      }
      if (scroller) scroller.scrollTop = scroller.scrollHeight;
    }
  };
  if ('IntersectionObserver' in window) {
    const watcher = new IntersectionObserver(entries=>{
      if (entries.some(entry=>entry.isIntersecting)) { watcher.disconnect(); run(); }
    },{threshold:.25});
    watcher.observe(terminal);
  } else run();
  reduce.addEventListener?.('change',()=>{if (reduce.matches) {stopped=true;reveal();}});
})();
