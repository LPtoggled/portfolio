const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome'}),errors=[]
try{
await Promise.all([1440].map(async width=>{
const p=await b.newPage({viewport:{width,height:width>800?900:850},hasTouch:width<500,colorScheme:width===1280||width===320?'dark':'light',reducedMotion:width===1440?'no-preference':'reduce'})
p.on('pageerror',e=>errors.push(e.message))
p.setDefaultTimeout(30000)
await p.route('http://localhost:8774/portfolio/**',r=>r.fulfill({path:'p/'+new URL(r.request().url()).pathname.split('/portfolio/')[1]}))
console.log('started');await p.goto('http://localhost:8774/portfolio/index.html')
console.log('loaded',errors);await p.evaluate(()=>document.fonts.ready)
if(width===1440){
await p.waitForTimeout(950);await p.screenshot({path:'mid.png'});await p.waitForTimeout(1800)}
await p.screenshot({path:'plot'+width+'.png'})
const board=p.locator('svg.drawing')
const box=await board.boundingBox()
const xy=(x,y)=>[box.x+box.width*x/680,box.y+box.height*y/510]
await p.mouse.move(...xy(177,300))
await p.mouse.down()
await p.mouse.move(...xy(350,400),{steps:10})
await p.mouse.up()
assert.equal(await p.locator('.sketch path').count(),1)
await p.click('.undo')
assert.equal(await p.locator('.sketch path').count(),0)
await p.click('.clear')
assert.equal(await p.locator('.initials').isVisible(),false)
await board.focus()
await p.keyboard.press('Space')
await p.keyboard.press('ArrowUp')
await p.keyboard.press('Space')
assert.equal(await p.locator('.sketch path').count(),1)
await p.click('.replay')
await p.evaluate(()=>{document.documentElement.style.scrollBehavior='auto';scrollTo(0,document.body.scrollHeight)})
await p.waitForTimeout(250)
console.log(width,await p.evaluate(()=>[document.querySelector('.top').style.getPropertyValue('--read'),document.querySelectorAll('.more').length,document.documentElement.scrollWidth<=innerWidth]))
if(width===1280)await p.screenshot({path:'scroll.png'})
}))
assert.deepEqual(errors,[])
}finally{await b.close()}})()

