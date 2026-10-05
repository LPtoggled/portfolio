const {chromium}=require('playwright-core'), assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome'}),errors=[]
try{
await Promise.all([320,1200].map(async width=>{
const p=await b.newPage({viewport:{width,height:855}})
p.on('pageerror',e=>errors.push(e.message))
p.setDefaultTimeout(5000)
if(width===1200)await p.addInitScript(()=>{const ctx=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...args){return t==='webgl2'?null:ctx.call(this,t,...args)}})
await p.route('http://localhost:8774/portfolio/**',r=>r.fulfill({path:'p/'+new URL(r.request().url()).pathname.split('/portfolio/')[1]}))
await p.goto('http://localhost:8774/portfolio/index.html')
await p.evaluate(()=>document.fonts.ready)
await p.screenshot({path:'after'+width+'.png'})
if(width===320){
const knot=p.locator('canvas')
const box=await knot.boundingBox()
const before=await knot.screenshot()
await p.mouse.move(box.x+90,box.y+120)
await p.mouse.down()
await p.mouse.move(box.x+190,box.y+105,{steps:4})
await p.mouse.up()
assert.ok(!before.equals(await knot.screenshot()))
await p.click('.reset')
assert.ok(before.equals(await knot.screenshot()))
console.log('Drag and reset OK')
}else{
assert.ok(await p.locator('.model img').isVisible())
assert.equal(await p.locator('.model img').evaluate(e=>e.naturalWidth),1200)
assert.equal(await p.locator('.spin').isVisible(),false)
console.log('Static fallback OK')
}
await p.goto('http://localhost:8774/portfolio/404.html')
assert.equal(await p.locator('img').evaluate(e=>e.naturalWidth),1200)
}))
assert.deepEqual(errors,[])
}finally{await b.close()}})()
