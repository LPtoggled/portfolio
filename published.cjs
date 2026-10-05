const {chromium}=require('playwright-core')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1366,height:900}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 for(let n=0;n<10;n++){
 await p.goto('https://lptoggled.github.io/portfolio/?version=ce7d569-'+n)
 if(await p.locator('.knot').count()) break
 await p.waitForTimeout(6000)
 }
 console.log(await p.evaluate(()=>[document.querySelector('.knot')?.className,document.querySelector('.model img')?.naturalWidth,getComputedStyle(document.documentElement).getPropertyValue('--accent'),document.querySelectorAll('.more').length,document.querySelectorAll('a[href="https://x.com/j444wong"]').length]))
 await p.click('.spin',{timeout:3500})
 await p.waitForTimeout(400)
 console.log(await p.locator('.spin').getAttribute('aria-label'),errors)
 }finally{await b.close()}
})()
