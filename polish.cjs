const fs=require('fs')
function edit(f,fn){fs.writeFileSync(f,fn(fs.readFileSync(f,'utf8')).trimEnd()+'\n')}
edit('p/styles.css',s=>s.replace('-.066em','-.057em').replace('-.053em','-.046em')
.replace('overflow:visible}\n.machine','overflow:hidden}\n.machine')
.replace('.machine{transform:scale(.94);',`.machine{transform:scale(.94);`)
.replace('.detail-body .role{margin:0 0 1rem}', '.detail-body .role,.detail-body .stack{font-size:.82rem}\n.detail-body .role{margin:0 0 1rem}')
.replace('margin-right:1.08rem','margin-right:1.08rem')
.replace('.browser{background:', '.browser{background:').replace('padding:7.5%;cursor:zoom-in','padding:6%')
.replace('.top nav>a:hover:after', '.top nav>a:hover:after')
.replace('font: .81rem/1.4 var(--mono);letter-spacing:-.02em','font: .84rem/1.4 var(--mono);letter-spacing:0')
.replace('.hint svg{stroke:var(--accent)}',`.hint svg{stroke:var(--accent)}
.hint .keys{display:none}
@media(pointer:fine){
  .driving + figcaption .hint-key{display:none}
  .driving + figcaption .keys{display:inline}
}`)
.replace('  .readout>div:last-child{display:none}', '  .readout>div:last-child{display:none}')
.replace('  .auto-stops a span { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }','')
.replace('.auto-stops a.on span{opacity:0}', '.auto-stops a.on span{opacity:0}\n.auto-stops a span{pointer-events:none;white-space:nowrap}')
.replace('  .pair{grid-template-columns:1fr}', '  .pair{grid-template-columns:1fr}')
.replace('  .hint,.readout{font-size:.74rem}', '  .hint,.readout{font-size:.74rem;letter-spacing:-.03em}')
.replace('  .readout,.hint{font-size:.69rem;gap:.35rem}', '  .readout,.hint{font-size:.69rem;gap:.35rem}')
.replace('  .name br{display:none}', '  .name br{display:none}')
.replace('  .project .links + .more { margin-top: 0.75rem; }','')
.replace('  .detail-body h2{font-size:1.78rem}', '  .detail-body h2{font-size:1.78rem}'))
edit('p/index.html',s=>s.replace('>Click to drive</span>', '>Click to drive</span><span class="keys">WASD to steer</span>').replace(' <span>In development</span>', ' <span>In development</span>').replace('Which contest comes after the AMC 10? Saitu is a Chinese-language guide that maps the routes between academic competitions, from your first contest to national team selection.', 'Saitu helps Chinese-speaking students figure out which contest to enter next. Its interactive map traces each step from a first competition to national team selection.').replace('The directory covers 544 competitions across 14 categories. Students can explore 30 qualification routes and look up admissions information for 298 universities.', 'Students can browse 544 competitions across 14 categories, follow 30 qualification routes and check admissions data for 298 universities.').replace('The public preview includes the map and past paper links. The practice bank and scoring tools are still in development.', 'The public preview includes the map and past paper links. The practice bank and scoring tools aren’t available in this preview.').replace('I’m a math student at the University of Waterloo.', 'I’m a math student at the University of Waterloo.').replace('Held stable step-response tracking in a 20&nbsp;ms control loop through rapid direction reversals and load changes.', 'The steering stayed stable through abrupt reversals and load changes, with a correction every 20&nbsp;ms.'))
edit('p/script.js',s=>s.replace("    var next = currentTheme()", "    if (root.classList.contains('vt-theme')) return;\n    var next = currentTheme()")
.replace('    if (dist < 4) { if (done) done(); return; }','    if (dist < 4) { anim = null; if (done) done(); return; }')
.replace('    if (anim) cancelAnimationFrame(anim);','    if (anim) cancelAnimationFrame(anim);')
.replace("    var c = shown[i];","    var c = shown[i];")
.replace("    var hay =", "    var hay ="))

