const {chromium}=require('playwright-core'),fs=require('node:fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:1220,height:900},reducedMotion:'reduce',deviceScaleFactor:1.5})
 await p.goto("https://math-path-saitu-test.pages.dev/#home",{waitUntil:'domcontentloaded'})
 await p.getByText('Try a warm-up',{exact:true}).first().waitFor()
 await p.evaluate(()=>document.fonts.ready)
 await p.waitForTimeout(1000)
 const head=await p.locator('header').first().boundingBox()
 if(head.height!==64)throw new Error('Check nav')
 const tab=await p.context().newCDPSession(p)
 const shot=await tab.send('Page.captureScreenshot',{format:'webp',quality:96,clip:{x:0,y:64,width:1220,height:740,scale:1}})
 const buf=Buffer.from(shot.data,'base64')
 fs.writeFileSync('p/image/saitu-home.webp',buf)
 console.log('Screenshot saved',buf.length)
 }finally{await b.close()}
})()
