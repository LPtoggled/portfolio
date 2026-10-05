const {chromium}=require("playwright-core");
(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true});
try {
const p=await b.newPage({viewport:{width:1180,height:800}});
await p.goto("https://math-path-saitu-live.netlify.app/#home",{waitUntil:'domcontentloaded'});await p.waitForTimeout(2200);console.log(p.url(),(await p.locator('body').innerText()).slice(0,800));console.log(await p.locator('nav a').evaluateAll(ns=>ns.map(x=>x.href).slice(0,12)));for (const hash of ["map","learn","prep"]) {await p.goto("https://math-path-saitu-live.netlify.app/#"+hash);await p.waitForTimeout(950);console.log(hash,(await p.locator("main").innerText()).slice(0,500));await p.screenshot({path:hash+".png"});}
}finally{await b.close()}})()

