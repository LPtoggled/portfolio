const {chromium}=require("playwright-core");
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try {
 const p=await b.newPage({viewport:{width:1320,height:890}});
 await p.goto("https://math-path-saitu-test.pages.dev/#home",{waitUntil:'domcontentloaded'});
 await p.waitForTimeout(2500)
 console.log(p.url(),(await p.locator('body').innerText()).slice(0,2450));
 console.log(await p.locator('nav a,button').evaluateAll(ns=>ns.map(x=>x.href||x.textContent.slice(0,25)).slice(0,24)))
 await p.screenshot({path:'saitu-current.png'})
 }finally{await b.close()}
})()
