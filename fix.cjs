const fs=require('fs')
function edit(f,fn){fs.writeFileSync(f,fn(fs.readFileSync(f,'utf8')))}
edit('p/styles.css',s=>s.replace('-.081em','-.066em').replace('-.066em;letter-spacing','-.055em;letter-spacing').replace('4.5rem);letter-spacing:-.066em','4.5rem);letter-spacing:-.053em').replace('.target{fill:', '.target[cx="-50"]{display:none}\n.target{fill:').replace('.lede{font-size:clamp', '.lede{font-size:clamp').replace('.name span{color:var(--accent)}','.name span{color:var(--accent);margin-left:.022em}'))
edit('p/script.js',s=>s.replace('<span>Open project</span>','<span>Details</span>').replace("'Open project: '","'Details for '"))
edit('p/index.html',s=>s.replace('I build robots and the software that drives them. I study math at the University of Waterloo.', 'I build robots and the software that drives them. I’m a math student at the University of Waterloo.').replace('Where do you go after the AMC 10?', 'Which contest comes after the AMC 10?').replace('I led software and engineering for Team 19498.', 'I led software and engineering for FTC Team 19498.'))
edit('test.cjs',s=>s.replace("url.pathToFileURL(path.resolve('p/index.html')).href","'http://localhost:8774/index.html'").replace("p.on('pageerror'",`if(site.includes('localhost'))await p.route('http://localhost:8774/**',route=>route.fulfill({path:'p/'+new URL(route.request().url()).pathname.slice(1)}))
p.on('pageerror'`).replace('await p.goto(site', 'await p.goto(site').replace('if(w===1440||w===390){',`if(w===1440||w===390){
console.log('webfont', await p.evaluate(()=>document.fonts.check('700 24px Archivo')))
await p.evaluate(()=>{document.documentElement.style.scrollBehavior='auto'})
await p.locator('#field').click({position:{x:120,y:150}})
await p.waitForTimeout(1300)
console.log('drive',await p.locator('#rx').innerText())
await p.click('.reset')
await p.keyboard.press('Control+k')
await p.fill('#cmdk-input','twitter')
console.log('twitter search',await p.locator('.cmdk-item.on').textContent())
await p.keyboard.press('Escape');await p.waitForTimeout(350)
await p.click('#theme');await p.waitForTimeout(850);
await p.screenshot({path:'theme'+w+'.png'})
await p.click('#theme');await p.waitForTimeout(850)
`).replace('await p.click(\'#saitu .more\'',`await p.click('#saitu .more'`).replace("console.log('after',",`console.log('after',`).replace("}finally{await b.close()}", "}finally{await b.close()}"))

