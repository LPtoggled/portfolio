const {chromium}=require('playwright-core')
;(async()=>{const b=await chromium.launch({channel:'chrome'})
try{
await Promise.all(['https://colebregman.com/','https://darrenchao.com/','https://tynanwinters.com/','https://benbernstein.me/'].map(async(url,i)=>{
 const page=await b.newPage({viewport:{width:1366,height:900},deviceScaleFactor:.48})
 try {
 await page.goto(url,{waitUntil:'domcontentloaded',timeout:14000})
 await page.waitForTimeout(2300)
 console.log(url,await page.title())
 await page.screenshot({path:'alt'+i+'.png'})
 await page.evaluate(()=>scrollTo({top:1040,behavior:'instant'}))
 await page.waitForTimeout(1100)
 await page.screenshot({path:'alt'+i+'x.png'})
 }catch(e){console.log(e.message.slice(0,90))}
 await page.close()
}))
}finally{await b.close()}})()
