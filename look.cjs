const {chromium}=require('playwright-core')
const refs=["https://www.ryankaisum.ca/vaccum.html","https://www.jerryli.design/projects/ftc-decode","https://drakeelliott.com/","https://colinjalbertportfolio.com/","https://madebyevan.com/","https://paco.me/","https://www.jerryli.design/","https://www.ryankaisum.ca/","https://brittanychiang.com/","https://rauno.me/","https://ciechanow.ski/gears/"]
;(async()=>{const b=await chromium.launch({channel:'chrome'})
try{
for(let base=0;base<refs.length;base+=3)await Promise.all(refs.slice(base,base+3).map(async(url,i)=>{
const page=await b.newPage({viewport:{width:1340,height:860},deviceScaleFactor:.47,reducedMotion:'reduce'})
try{
await page.goto(url,{waitUntil:"domcontentloaded",timeout:12000})
await page.waitForTimeout(1800)
console.log(i+base,await page.title(),page.url())
await page.screenshot({path:'ref'+(i+base)+'.png',timeout:5000})
if(base+i<4){
await page.evaluate(()=>scrollTo({top:Math.min(document.documentElement.scrollHeight-860,1080),behavior:'instant'}))
await page.waitForTimeout(800)
await page.screenshot({path:'ref'+(i+base)+'x.png',timeout:5000})}
}catch(e){console.log(i+base,e.message.slice(0,90))}
finally {await page.close()}
}))
}finally{await b.close()}})()
