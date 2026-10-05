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
 await p.screenshot({path:'folio'+width+'.png'})
 for(const id of ['swerve','saitu','match','weekfare','lab','archive']){
 const el=p.locator('#'+id)
 await el.evaluate(e=>e.scrollIntoView({behavior:'instant',block:'center'}))
 await p.waitForTimeout(100)
 if(id==='lab'||id==='archive')await p.screenshot({path:id+width+'.png'})
 else await (id==='weekfare'&&width>1000?p.locator('.pair'):el).screenshot({path:id+width+'.png'})
 }
 await p.close()
}
}finally{await b.close()}})()
