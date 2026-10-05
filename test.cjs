const {chromium}=require("playwright-core"),path=require('path'),url=require('url')
const site=process.argv[2]||'http://localhost:8774/index.html';
(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true});
try {
await Promise.all([1440,390,1024,768,320,1280].map(async w=>{
const p=await b.newPage({viewport:{width:w,height:w>800?920:850},hasTouch:w<800,colorScheme:w===1280?'dark':'light'});
if(site.includes('localhost'))await p.route('http://localhost:8774/**',route=>route.fulfill({path:'p/'+new URL(route.request().url()).pathname.slice(1)}))
p.on('pageerror',e=>console.error(e.message));p.on('console',m=>{if(m.type()==='error') console.log(m.text().slice(0,120))});
await p.goto(site,{waitUntil:'load'});await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400)
console.log(w,await p.evaluate(()=>[document.body.scrollWidth,document.querySelectorAll('.more').length,document.querySelector('.mark').innerText,document.querySelector('h1').getBoundingClientRect().height,...[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+3).slice(0,6).map(e=>e.tagName+'.'+e.className)]))
await p.screenshot({path:'v'+w+'.png'})
if(w===1440||w===390){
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

await p.evaluate(()=>{document.documentElement.style.scrollBehavior='auto';document.getElementById('work').scrollIntoView()})
await p.waitForTimeout(350)
await p.screenshot({path:'work'+w+'.png'})
await p.click('#saitu .more',{timeout:3000})
await p.waitForTimeout(800)
await p.screenshot({path:'dlg'+w+'.png'})
await p.keyboard.press('Escape');await p.waitForTimeout(700);
console.log('after',w,await p.evaluate(()=>[document.querySelector('dialog[open]')?.id,document.querySelector('.saitu img').style.visibility]))
}
}))
}finally{await b.close()}})()
