const fs=require('fs')
const cut=(s,a,b,t='')=>{const i=s.indexOf(a),end=s.indexOf(b,i+1);if(i<0||end<0)throw Error(a);return s.slice(0,i)+t+s.slice(end)}
function edit(file,fn){
  const f='p/'+file;
  let s=fn(fs.readFileSync(f,'utf8').replaceAll('\r',''))
  s=s.replaceAll('auto-bot','progress-dot').replaceAll('autoBot','progressDot').replaceAll('?v=11','?v=12').replaceAll('#f8f7f2','#f9f8fc').replaceAll('#191a19','#17151d')
  fs.writeFileSync(f,s.trimEnd()+'\n')
}
edit('index.html',s=>cut(s,'    <figure class="field-wrap">','  </section>',`    <figure class="knot">
      <div class="model">
        <img src="image/trefoil.webp" width="1200" height="960" alt="A violet trefoil knot, a single closed curve with three crossings">
        <canvas role="img" aria-label="Interactive trefoil knot. Drag or use arrow keys to rotate. Press Home to reset."></canvas>
      </div>
      <figcaption>
        <span>Trefoil knot</span>
        <span class="guide">Drag to rotate</span>
        <button type="button" class="spin" aria-label="Animate rotation" title="Animate rotation">
          <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path class="start" d="M5 2.5 17 10 5 17.5Z"/><path class="pause" d="M4 3h4v14H4zM12 3h4v14h-4z"/>
          </svg>
        </button>
        <button type="button" class="reset" aria-label="Reset orientation" title="Reset orientation">
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 9a7 7 0 1 1 1 5M3 3v6h6"/></svg>
        </button>
      </figcaption>
    </figure>
`).replace('<link rel="preload" as="image" href="image/rover.svg">','<script defer src="knot.js?v=12"></script>'))
edit('script.js',s=>cut(s,'  /* Field: drive','  /* ---------- Project pages').replace('Autonomous path in the left margin: the robot follows your scroll position','Section navigation with scroll progress').replace(/    var a = autoPath.getPointAtLength[^]*?    progressDot.style.transform = /,'    var kx = autoKx();\n    progressDot.style.transform = ').replace("px) rotate(' + ang + 'deg)","px)").replace(/    var a = autoPath.getPointAtLength[^]*?    autoBot.style.transform = /,'    var kx = autoKx();\n    autoBot.style.transform = '))
edit('styles.css',s=>{
  s=s.replace('Ink, warm stock and the safety orange of the robot housing.','Violet ink on cool paper.').replace(' --red:var(--accent);','').replaceAll('#f34e1e','#7135eb').replaceAll('#b5340e','#5f29cb').replaceAll('#ff673a','#ae8bff').replaceAll('#ff825d','#c4aaff').replaceAll('#ffbc99','#d6c4ff').replaceAll('#191a18','#191721').replaceAll('#5e6059','#605d6a').replaceAll('#d3d3ca','#d8d5e0').replaceAll('#fffefb','#fff').replaceAll('#e7e8e3','#ebe7f5').replaceAll('#232423','#221f2c').replaceAll('#454640','#484251').replaceAll('#323533','#332e41').replaceAll('#dee3e3','#e5e1f3').replace('color:#151613','color:var(--bg)').replace(',.readout,.hint',',.knot figcaption')
  s=cut(s,'/* The robot moves','/* Work index */',`/* A transparent, orthographic model. Keep the still visible without WebGL. */
.knot{min-width:0}
.model{position:relative;width:100%;aspect-ratio:5/4}
.model img,.model canvas{position:absolute;inset:0;width:100%;height:100%}
.model canvas,.knot button,.guide,.spin .pause,.spinning .start,.interactive .model img{display:none}
.interactive canvas{display:block;cursor:grab;touch-action:pan-y}
.interactive canvas:active{cursor:grabbing}
.knot figcaption{min-height:40px;display:flex;align-items:center;justify-content:center;color:var(--ink);margin-top:.65rem}
.interactive .guide{display:inline;color:var(--muted);margin-right:.65rem}
.guide:before{content:"/";margin:0 .9rem;color:var(--accent)}
.interactive button{display:grid;place-items:center;width:40px;height:40px}
.spinning .pause{display:block}
.spin:active{transform:scale(.9)}

`)
  s=cut(s,'/* Field focus','kbd {')
  s=cut(s,'.auto-bot {','.auto-stops {',`.auto-bot {
  position:absolute;left:0;top:0;width:12px;height:12px;margin:-6px 0 0 -6px;
  background:var(--accent);border:2px solid var(--bg);border-radius:50%;
  z-index:1;pointer-events:none;
}
`)
  s=cut(s,'/* ---------- Touch joystick','/* Native dialogs')
  s=cut(s,'@media (pointer:coarse){','@media(max-width:1060px)')
  s=s.replace(/^  (\.joy|\.readout|\.hint,|\.field-wrap figcaption|\.auto-bot|\.reset\{).*\n/gm,'').replace('.auto-bot{width:12px;height:12px;margin:-6px 0 0 -6px}\n','').replaceAll('.field-wrap{','.knot{').replace('  .knot{margin-top:1.3rem}',`  .knot{margin-top:1.8rem}
  .knot figcaption{font-size:.75rem}
  .guide:before{margin:0 .5rem}
  .interactive .guide{margin-right:0}`)
  return s.split('/* Off the field */')[0]
})
edit('404.html',s=>cut(cut(s,'  .lost svg','  .lost h1','  .lost img { width:min(360px,80vw); margin:0 auto 2rem; }\n'),'  .lost .robot','</style>').replace(/    <svg viewBox[^]*?<\/svg>/,'    <img src="/portfolio/image/trefoil.webp" width="1200" height="960" alt="">').replaceAll('Off the field','Page not found').replace("This page doesn't exist. The robot took a wrong turn somewhere, but the rest of the site is still here.","The link may be out of date. You can find my latest projects on the homepage."))

