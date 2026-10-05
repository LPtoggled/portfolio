const {chromium}=require("playwright-core");
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try {
 const p=await b.newPage({viewport:{width:1220,height:900},reducedMotion:'reduce',deviceScaleFactor:1.5});
 p.setDefaultTimeout(12000)
 const base="https://math-path-saitu-test.pages.dev/#"
 await p.goto(base+'home',{waitUntil:'domcontentloaded'});
 await p.getByText('Try a warm-up',{exact:true}).first().waitFor();
 await p.evaluate(()=>document.fonts.ready)
 await p.waitForTimeout(1200)
 console.log(await p.locator('main').evaluate(e=>[...e.querySelectorAll('section,article,h1,h2')].filter(x=>x.offsetHeight).slice(0,12).map(x=>[x.tagName,x.className,x.getBoundingClientRect().y,x.offsetHeight])))
 console.log(await p.locator('header').first().boundingBox())
 console.log(await p.locator('main button').evaluateAll(ns=>ns.filter(x=>x.offsetHeight).map(x=>x.innerText.slice(0,35)).slice(0,28)))
 await p.screenshot({path:'new-hero.png',scale:'css'})
 for(const grade of ['Gr 7–9','Gr 10–12','Calc 1','Contests']){
 const btn=p.getByText(grade,{exact:true}).first()
 if(await btn.isVisible()){await btn.click();await p.waitForTimeout(200);console.log(grade,(await p.locator('main').innerText()).split('Contests').slice(1).join(' ').slice(0,540))}}
 for(const page of ['skills','prep']){
 await p.goto(base+page)
 await p.waitForTimeout(1100);
 console.log(page,(await p.locator('main').innerText()).slice(0,850))
 }
 }finally{await b.close()}
})()
