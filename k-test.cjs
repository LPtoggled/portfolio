const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome'}), errors=[]
try{
for(const width of [1440,375,1280,320,768]){
const p=await b.newPage({viewport:{width,height:width>800?920:840},deviceScaleFactor:1,hasTouch:width<500,colorScheme:width===1280?'dark':'light'})
p.setDefaultTimeout(3000)
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,110))})
await p.route('http://localhost:8774/**',route=>{let path='p/'+new URL(route.request().url()).pathname.slice(1); if(!fs.existsSync(path))return route.fulfill({status:204}); if(path.endsWith('knot.js'))return route.fulfill({contentType:'application/javascript',body:fs.readFileSync(path,'utf8').replace('gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;', 'gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {console.error(gl.getShaderInfoLog(shader));return null;}')});return route.fulfill({path})})
await p.goto('http://localhost:8774/index.html')
await p.evaluate(()=>document.fonts.ready)
console.log(width,await p.evaluate(()=>[document.querySelector('.knot').className,document.querySelector('canvas').width,document.documentElement.scrollWidth,document.documentElement.clientWidth,document.querySelectorAll('.more').length]),errors)
if(width===1440){
let model=await p.evaluate(()=>{
let el=document.querySelector('canvas')
if(!el.width||el.tabIndex<0)return null
el.width=1200;el.height=960;
el.dispatchEvent(new KeyboardEvent('keydown',{key:'Home'}))
return el.toDataURL('image/webp',.95).split(',')[1]})
if(!model)throw Error('WebGL not ready')
fs.writeFileSync('p/image/trefoil.webp',Buffer.from(model,'base64'))
await p.reload();await p.evaluate(()=>document.fonts.ready)
}
await p.screenshot({path:'trefoil'+width+'.png'})
await p.click('.spin')
await p.waitForTimeout(400)
assert.equal(await p.locator('.spin').getAttribute('aria-label'),'Pause rotation')
await p.click('.reset')
await p.focus('canvas')
await p.keyboard.press('ArrowDown')
if(width===375)await p.screenshot({path:'turned.png'})
await p.close()
}
assert.deepEqual(errors,[])
}finally{await b.close()}})()
