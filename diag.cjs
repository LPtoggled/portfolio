const {chromium}=require('playwright-core'), assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome'}), errors=[]
try{
const live=process.argv[2]
const p=await b.newPage({viewport:{width:1440,height:900},colorScheme:'dark',reducedMotion:'reduce'})
p.on('pageerror',e=>errors.push(e.message))
p.setDefaultTimeout(12000)
if(!live)await p.route('http://localhost:8774/portfolio/**',r=>r.fulfill({path:'p/'+new URL(r.request().url()).pathname.split('/portfolio/')[1]}))
for(let n=0;n<10;n++){
await p.goto(live?'https://lptoggled.github.io/portfolio/?v='+live+'-'+n:'http://localhost:8774/portfolio/index.html')
if(await p.locator('.auto-svg circle').count())break
await p.waitForTimeout(5500)
}
await p.evaluate(()=>document.fonts.ready)
console.log('knot',await p.locator('.knot').getAttribute('class'))
assert.equal(await p.locator('.plotter').count(),0)
for(const [width,height] of [[1440,900]]){
await p.setViewportSize({width,height})
await p.waitForTimeout(220)
if(width<1240){assert.ok(!await p.locator('.auto').isVisible());continue}
const info=await p.evaluate(async()=>{
const nav=document.querySelector('.auto'),track=document.querySelector('#auto-path'),done=document.querySelector('#auto-done'),dot=document.querySelector('#progress-dot')
const links=[...nav.querySelectorAll('a')]
const wait=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
let data=[];let maxError=0,minGap=Infinity
const L=track.getTotalLength()
function check(f,elem){
 const pos=track.getPointAtLength(L*f).matrixTransform(track.getScreenCTM())
 const r=elem.getBoundingClientRect()
 data.push([elem.id||elem.dataset.stop,f,pos.y,r.y+r.height/2,done.style.strokeDashoffset]);maxError=Math.max(maxError,Math.hypot(r.x+r.width/2-pos.x,r.y+r.height/2-pos.y))
}
for(const f of [0,.18,.5,.87,.947,1]){
 const max=document.documentElement.scrollHeight-innerHeight
 scrollTo(0,max*f)
 await wait()
 check(scrollY/max,dot)
 maxError=Math.max(maxError,Math.abs(parseFloat(done.style.strokeDashoffset)-L*(1-scrollY/max)))
}
let y=-100
for(const a of links){
 a.click();await new Promise(r=>setTimeout(r,180))
 await wait()
 const f=scrollY/(document.documentElement.scrollHeight-innerHeight)
 check(f,a);check(f,dot)
 const r=a.getBoundingClientRect()
 minGap=Math.min(minGap,r.y-y)
 y=r.y
}
return {maxError,minGap,data}
})
console.log(width,height,info)

if(width===1536||width===1440){
await p.evaluate(()=>scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*.885))
await p.waitForTimeout(200)
await p.screenshot({path:'sidebar'+width+'.png',clip:{x:0,y:0,width:98,height}})
}
}
console.log('errors', errors)
assert.deepEqual(errors,[])
}finally{await b.close()}})()

