const {chromium}=require('playwright-core'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1366,height:855},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 for(let n=0;n<11;n++){
 await p.goto('https://lptoggled.github.io/portfolio/?release=d15d86c-'+n)
 if(await p.locator('.plotter.ready').count())break
 await p.waitForTimeout(6000)
 }
 assert.equal(await p.locator('.plotter.ready').count(),1)
 await p.waitForTimeout(2450)
 await p.screenshot({path:'live-plotter.png'})
 assert.equal(await p.locator('.auto,.knot').count(),0)
 const paper=await p.locator('.draw-area').boundingBox()
 await p.touchscreen.tap(paper.x+120,paper.y+100)
 assert.equal(await p.locator('.sketch path').count(),1)
 await p.click('.undo')
 assert.equal(await p.locator('.sketch path').count(),0)
 await p.evaluate(()=>window.scrollTo({top:(document.documentElement.scrollHeight-innerHeight)/2,behavior:'instant'}))
 await p.waitForTimeout(450)
 console.log(await p.evaluate(()=>({indicator:document.querySelector('.top').style.getPropertyValue('--read'),bar:getComputedStyle(document.querySelector('.top'),'::after').transform, projects:document.querySelectorAll('.more').length})),errors)
 assert.deepEqual(errors,[])
 }finally{await b.close()}
})()
