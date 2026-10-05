const {chromium}=require("playwright-core"),fs=require("fs")
;(async()=>{const b=await chromium.launch({channel:'chrome'})
try {
for(const width of process.argv.slice(2).map(Number)){
 const p=await b.newPage({viewport:{width,height:width>1000?960:850},colorScheme:width===390||width===1280?'dark':'light'})
 p.on('pageerror',e=>console.log('error',e.message))
 await p.route("http://localhost:8123/**",r=>{const path='p/'+new URL(r.request().url()).pathname.substring(1);return fs.existsSync(path)?r.fulfill({path}):r.fulfill({status:404})})
 await p.goto('http://localhost:8123/index.html')
 await p.evaluate(()=>document.fonts.ready)
 await p.waitForTimeout(1450)
 console.log(width,await p.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.clientWidth,document.querySelector('.knot').className,document.querySelectorAll('.more').length]))

 const q=s=>p.locator(s)
 const sleep=n=>p.waitForTimeout(n)
 const assert=require('node:assert/strict')
 if(width===320)await p.screenshot({path:'finalSmall.png'})
 await q('.hero .solid').click()
 await sleep(800)
 await q('.run-sim').click()
 await sleep(1600)
 await p.screenshot({path:'motion'+width+'.png'})
 console.log('track samples',width,await q('#tracks').evaluate(el=>el.getAttribute('d').length))
 await p.click('[data-drive=stop]')
 assert.equal(await q('#tracks').getAttribute('d'),null)
 await p.click('#theme')
 await sleep(700)
 await q('#saitu .more').click()
 await sleep(610)
 for(let i=0;i<8;i++){
   console.log(i,await q('#detail-title').innerText())
   assert.ok(await q('#detail').evaluate(e=>e.scrollWidth<=e.clientWidth+1))
   await p.click('#next-project')
   await sleep(350)
 }
 await p.click('[data-detail-close]')
 await sleep(650)
 console.log('duplicates',await p.evaluate(()=>[...document.querySelectorAll('[id]')].filter(el=>document.getElementById(el.id)!==el).map(e=>e.id)))
 assert.equal(await p.locator('img[style*="visibility: hidden"]').count(),0)
 const pts=await p.evaluate(()=>{
  if (!document.querySelector('.auto').offsetWidth) return [];
  return [...document.querySelectorAll('.auto-stops li')].map(li=>{
   const f=document.querySelector('#auto-path')
   const x=parseFloat(li.style.left),y=parseFloat(li.style.top)
   let d=Infinity
   for(let i=0;i<=f.getTotalLength();i+=.25){const pos=f.getPointAtLength(i);d=Math.min(d,Math.hypot(pos.x-x,pos.y-y))}
   return d
  })
 })
 if(width>1240)assert.ok(pts.every(d=>d<.35))
 await p.close()
}
}finally{await b.close()}})()
