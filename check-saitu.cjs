const {chromium}=require('playwright-core'),fs=require('fs'),assert=require('node:assert/strict')
const live=process.argv[2]==='live',url=live?'https://lptoggled.github.io/portfolio/':'http://localhost:8774/portfolio/',link='https://math-path-saitu-test.pages.dev/#home'
;(async()=>{
const b=await chromium.launch({channel:'chrome'}),errors=[]
try{
 for(const width of (live?[1366,390]:[1440,390,1024,320])){
  const page=await b.newPage({viewport:{width,height:width===320?680:920},colorScheme:width===390||width===1024?'dark':'light',reducedMotion:width===320?'reduce':'no-preference'})
  page.setDefaultTimeout(8000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+': '+r.url())})
  if(!live) await page.route(url+'**',r=>{const file='p/'+new URL(r.request().url()).pathname.split('/portfolio/')[1];return r.fulfill({path:file==='p/'?'p/index.html':file})})
  for(let n=0;n<15;n++){
    await page.goto(url+(live?'?v=15-'+Date.now():''),{timeout:25000})
    if((await page.locator('#saitu a').first().getAttribute('href'))===link)break
    if(!live)throw Error('wrong destination')
    console.log('waiting for GitHub Pages',n)
    await page.waitForTimeout(5000)
  }
  await page.evaluate(()=>document.fonts.ready)
  const metrics=await page.evaluate(()=>[document.querySelector('.knot').className,document.querySelector('.model img').naturalWidth,document.querySelector('#saitu img').naturalWidth,document.querySelector('#saitu img').naturalHeight,document.documentElement.scrollWidth])
  console.log(width,metrics)
  assert.ok(metrics[4]<=width && metrics[4]>=width-17)
  assert.equal(metrics[0],'knot interactive')
  assert.equal(metrics[1],1200)
  assert.ok(metrics[2]>1100)
  assert.equal(await page.locator('#saitu h3').innerText(),'Saitu')
  assert.equal(await page.locator('#saitu a').getAttribute('href'),link)
  assert.doesNotMatch(await page.content(),/netlify.app\/#map|Chinese|[\u3400-\u9fff]/i)
  const prefix=(live?'deployed':'check')+width
  if(live)await page.screenshot({path:prefix+'hero.png'})
  if(width>1200){
   await page.click('.spin')
   assert.equal(await page.locator('.spin').getAttribute('aria-label'),'Pause rotation')
   await page.click('.reset')
  }
  await page.locator('#saitu').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  await page.waitForTimeout(350)
  await page.screenshot({path:prefix+'work.png'})
  await page.click('#saitu .more')
  await page.locator('#detail[open]').waitFor()
  await page.waitForTimeout(580)
  assert.equal(await page.locator('#detail-title').innerText(),'Saitu')
  assert.match(await page.locator('#detail').innerText(),/tangent is horizontal/)
  assert.equal(await page.locator('#detail a').getAttribute('href'),link)
  assert.equal(await page.locator('#detail img').evaluate(img=>img.naturalWidth),metrics[2])
  await page.screenshot({path:prefix+'details.png'})
  await page.keyboard.press('Escape')
  await page.locator('#detail').waitFor({state:'hidden'})
  if(width>1200){
    await page.waitForTimeout(600)
    await page.keyboard.press('Control+k')
    await page.fill('#cmdk-input','try saitu')
    const popup=page.waitForEvent('popup')
    await page.keyboard.press('Enter')
    const tab=await popup
    await tab.waitForURL(link,{waitUntil:'commit',timeout:12000})
    console.log('command menu opens',tab.url())
    await tab.close()
  }
  await page.close()
 }
 assert.deepEqual(errors,[])
 console.log('PASS')
}finally{await b.close()}
})()
