const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
try{
let p=await b.newPage({viewport:{width:1366,height:855}}),errors=[]
p.on('pageerror',e=>errors.push(e.message))
for(let n=0;n<9;n++){
await p.goto("https://lptoggled.github.io/portfolio/?release=da4b719-"+n)
if(await p.locator('#saitu').count())break
await p.waitForTimeout(7000)
}
assert.equal(await p.locator('#saitu').count(),1)
console.log('live',await p.evaluate(async()=>{
await document.fonts.ready;
return [document.title, document.fonts.check('700 25px Archivo'),document.querySelector('.saitu .btn').href,Array.from(document.querySelectorAll('a[href*="x.com/"]')).map(a=>a.href),document.body.innerHTML.includes('discord'),document.querySelectorAll('.more').length]
}))
await p.screenshot({path:'live.png'})
await p.click('#work .saitu .more',{timeout:5000})
await p.waitForSelector('#detail[open]')
await p.waitForTimeout(750)
console.log('Map in project',await p.locator('.detail-img').evaluate(e=>e.naturalWidth))
await p.keyboard.press('Escape')
await p.waitForSelector('#detail',{state:'hidden'})
console.log('page errors',errors)
}finally{await b.close()}})()
