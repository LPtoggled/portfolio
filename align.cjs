const fs = require('fs');
function replace(file,a,b,content){
  const path='p/'+file;
  const s=fs.readFileSync(path,'utf8').replaceAll('\r','');
  const i=s.indexOf(a), j=s.indexOf(b,i+1);
  if(i<0||j<0)throw Error(a);
  fs.writeFileSync(path,(s.slice(0,i)+content+s.slice(j)).replaceAll('?v=12','?v=14'))
}
replace('index.html','  <svg class="auto-svg"','  <ol class="auto-stops">',`  <svg class="auto-svg" aria-hidden="true">
    <path id="auto-path"/>
    <path id="auto-done"/>
    <circle id="progress-dot" r="6"/>
  </svg>
`)
replace('404.html','styles.css?v=12','">','styles.css?v=14')
replace('styles.css','.auto {','/* Theme change:',`/* The track uses CSS pixels, so the SVG marker and the centre of each link
   sit on the same path regardless of the viewport height. */
.auto {
  display:none;
  position:fixed;
  left:5px;
  top:50%;
  transform:translateY(-50%);
  width:36px;
  height:min(70vh,560px);
  z-index:5;
}
@media (min-width:1240px) { .auto {display:block} }
.auto-svg,.auto-stops {position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.auto-svg {overflow:visible;fill:none}
#auto-path {stroke:var(--line);stroke-width:2;stroke-dasharray:4 6}
#auto-done {stroke:var(--accent);stroke-width:2;stroke-linecap:round}
#progress-dot {fill:var(--accent);stroke:var(--bg);stroke-width:2;z-index:1}
.auto-stops {list-style:none;padding:0}
.auto-stops li {position:absolute;transform:translate(-50%,-50%)}
.auto-stops a {
  width:26px;height:26px;display:grid;place-items:center;pointer-events:auto;
  border-radius:50%;font-size:.78rem;font-weight:600;
}
.auto-stops a::before {
  box-sizing:border-box;content:"";width:10px;height:10px;
  border-radius:50%;background:var(--bg);border:2px solid var(--line);
}
.auto-stops a.passed::before {background:var(--accent);border-color:var(--accent)}
.auto-stops a span {
  position:absolute;left:100%;padding:.3rem;background:var(--bg);
  opacity:0;transform:translateX(-4px);transition:opacity .18s,transform .18s;
  pointer-events:none;white-space:nowrap;
}
.auto-stops a:is(:focus-visible,:hover) span {opacity:1;transform:none}
.auto-stops .on::before {opacity:0}
.auto-stops .on:not(.coincident)::before {opacity:1}

`)
replace('styles.css','.auto{left:5px','@media(max-width:1060px)','')
replace('script.js','  /* Header border','  /* Copy email',`  // Both strokes, the moving dot and the section links use the same path
  // length in rendered pixels. No viewBox or non-scaling dash conversion.
  const sidebar = document.querySelector('.auto');
  const track = document.getElementById('auto-path');
  const fill = document.getElementById('auto-done');
  const dot = document.getElementById('progress-dot');
  const links = [...sidebar.querySelectorAll('[data-stop]')];
  let stops = [], length = 0, maxScroll = 0, queued = false;

  function layoutStops() {
    const {width, height} = sidebar.getBoundingClientRect();
    if (!width || !height) {
      stops = [];
      return;
    }
    const x = width / 2;
    const y = t => 8 + (height - 16) * t;
    const curve = [
      'M', x, 8,
      'C', 5, y(.14), width - 5, y(.28), x, y(.42),
      'S', 5, y(.69), x, y(.79),
      'S', width - 5, y(.94), x, height - 8
    ].join(' ');
    track.setAttribute('d', curve);
    fill.setAttribute('d', curve);
    length = track.getTotalLength();
    fill.style.strokeDasharray = length + ' ' + length;
    maxScroll = Math.max(1, root.scrollHeight - innerHeight);
    const padding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    stops = links.map(link => {
      const section = document.getElementById(link.dataset.stop);
      const start = section.getBoundingClientRect().top + scrollY - padding;
      const fraction = Math.max(0, Math.min(1, start / maxScroll));
      const distance = length * fraction;
      const point = track.getPointAtLength(distance);
      link.parentElement.style.left = point.x + 'px';
      link.parentElement.style.top = point.y + 'px';
      return {link, distance};
    });
    updateProgress();
  }

  function updateProgress() {
    queued = false;
    if (!stops.length) return;
    const distance = length * Math.max(0, Math.min(1, scrollY / maxScroll));
    const point = track.getPointAtLength(distance);
    dot.setAttribute('cx', point.x);
    dot.setAttribute('cy', point.y);
    fill.style.strokeDashoffset = length - distance;
    let current = 0;
    stops.forEach(({distance: stop}, i) => {
      if (distance + .5 >= stop) current = i;
    });
    stops.forEach(({link, distance: stop}, i) => {
      link.classList.toggle('passed', i <= current);
      link.classList.toggle('coincident', Math.abs(distance - stop) < 6);
      link.classList.toggle('on', i === current);
      if (i === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', () => {
    if (queued || !stops.length) return;
    queued = true;
    requestAnimationFrame(updateProgress);
  }, {passive:true});
  window.addEventListener('resize', layoutStops);
  window.addEventListener('load', layoutStops);
  if ('ResizeObserver' in window) new ResizeObserver(layoutStops).observe(document.body);
  layoutStops();

`)

