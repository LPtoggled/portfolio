const fs=require('fs')
const edit=(file,fn)=>{let f='p/'+file;fs.writeFileSync(f,fn(fs.readFileSync(f,'utf8').replaceAll('\r','')).replaceAll('?v=12','?v=13').trimEnd()+'\n')}
const swap=(s,a,b,t='')=>{let i=s.indexOf(a),k=s.indexOf(b,i+1);if(i<0||k<0)throw Error(a);return s.slice(0,i)+t+s.slice(k)}
edit('index.html',s=>swap(swap(s,'<nav class="auto"','<main id="top">'),'    <figure class="knot">','  </section>',fs.readFileSync('instrument.html','utf8').trimEnd()+'\n').replace('knot.js','plotter.js'))
edit('404.html',s=>s.replace(/  .lost img .*\n/,'  .lost strong {display:block;color:var(--accent);font:700 clamp(6rem,20vw,13rem)\/1 Archivo,sans-serif;letter-spacing:-.08em;margin-bottom:2rem}\n').replace(/    <img .*\n/,'    <strong>404</strong>\n'))
edit('script.js',s=>swap(s,'  /* Header border','  /* Copy email',`  // Progress is part of the header rule. Re-measure after section heights change.
  const header = document.querySelector('.top');
  function progress() {
    const range = root.scrollHeight - innerHeight;
    header.style.setProperty('--read', range > 0 ? Math.max(0, Math.min(1, scrollY / range)) : 0);
  }
  window.addEventListener('scroll', progress, { passive: true });
  window.addEventListener('resize', progress);
  if ('ResizeObserver' in window) new ResizeObserver(progress).observe(document.body);
  progress();

`))
edit('styles.css',s=>{
  s=swap(s,'.auto {','/* Theme change:')
  s=swap(s,'.auto{','@media(max-width:1060px)')
  s=swap(s,'/* A transparent,','/* Work index */',`/* Scroll progress follows the navigation baseline. */
.top::after{content:"";position:absolute;inset:auto 0 -1px;height:2px;background:var(--accent);transform:scaleX(var(--read,0));transform-origin:left;pointer-events:none}

/* A pair of reels and a pen carried by two variable-length cables. */
.plotter{min-width:0;padding-left:4%}
.drawing{display:block;width:100%;height:auto;user-select:none;overflow:visible}
.plotter.ready .drawing{cursor:crosshair;touch-action:none}
.hardware{filter:drop-shadow(0 4px 4px #251c4326)}
.plotter figcaption{display:none;align-items:center;gap:.35rem;padding:0 3%;color:var(--muted)}
.plotter.ready figcaption{display:flex}
.plotter .tip{margin-right:auto}
.plotter button{display:inline-flex;align-items:center;justify-content:center;gap:.45rem;min-width:40px;min-height:40px;transition:color .2s,transform .25s var(--spring)}
.plotter button:active{transform:scale(.93)}
.plotter button:disabled{opacity:.36;color:var(--muted);cursor:default}
.plotter .replay{color:var(--ink);margin-right:.45rem}
.plotter .replay:hover{color:var(--blue)}
.drawing.pen-down #carriage{filter:drop-shadow(0 0 5px var(--accent))}

`)
  return s.replaceAll('.knot','.plotter').replace(',.reset,',',').replace(',.reset:active','').replace('max-width:600px;margin:1rem','max-width:600px;padding-left:0;margin:1rem').replace(/^  (\.reset|\.guide|\.interactive \.guide).*\n/gm,'').replace('  .plotter figcaption{font-size:.75rem}', '  .plotter figcaption{font-size:.78rem;gap:0}\n  .plotter button{min-width:36px}\n  .plotter .replay{margin-right:0}')
})
