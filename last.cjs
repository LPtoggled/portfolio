const fs=require('fs')
function edit(f,fn){fs.writeFileSync(f,fn(fs.readFileSync(f,'utf8')).trimEnd()+'\n')}
edit('p/index.html',s=>s.replace('      <li class="no-img">\n        <div>\n          <h3>Treasury',`      <li class="no-img">
        <svg class="study" viewBox="0 0 144 103" aria-hidden="true">
          <path d="M18 18v66h109M18 62h109M18 40h109M45 18v66m27-66v66m27-66v66" stroke="currentColor" stroke-opacity=".18"/>
          <path d="M18 75Q29 28 59 30T126 50M18 38Q58 54 126 23" stroke="currentColor" stroke-width="2"/>
          <path d="M18 63C39 65 56 33 126 30" stroke="var(--accent)" stroke-width="3"/>
          <circle cx="72" cy="39" r="4" fill="var(--accent)"/>
        </svg>
        <div>
          <h3>Treasury`).replace('      <li class="no-img">\n        <div>\n          <h3>5-DOF',`      <li class="no-img">
        <svg class="study" viewBox="0 0 144 103" aria-hidden="true">
          <g stroke="currentColor" stroke-width="2.5" stroke-linejoin="round">
            <path d="M23 85h53M28 85l5-10h32l6 10M42 75V62L67 20 106 41 101 50 71 36 55 63V75Z" fill="var(--accent)"/>
            <path d="M104 43v14l-8 6 4 9m4-15 8 6-4 9M49 61l21-33 33 17"/>
            <g fill="var(--bg)"><circle cx="49" cy="61" r="9"/><circle cx="70" cy="28" r="10"/><circle cx="104" cy="45" r="6"/></g>
          </g>
          <path d="M99 77h10v9H99Z" fill="currentColor"/>
        </svg>
        <div>
          <h3>5-DOF`).replace('      <li class="no-img earlier">','      <li class="earlier">\n        <img src="image/rc-car.webp" width="1000" height="562" loading="lazy" alt="RC race car">').replace('over 4,000 trading days from 2010 to 2026, used to test','across more than 4,000 trading days from 2010 to 2026. I tested').replace('A two-player co-op space game built in 72 hours at the UWaterloo Game Jam with a team of four. Tether physics, oxygen and fuel as resources, one shared keyboard. Unity and C#.','Two players share a keyboard, a tether and a limited supply of oxygen and fuel. Four of us built this game in Unity and C# at the UWaterloo Game Jam.').replace('Shipped a complete, playable game inside the 72 hours, published on itch.io.', 'We published the game on itch.io within the 72-hour jam.').replace('Free for any team to configure in minutes instead of remodelling from scratch each season.', 'Any team can adapt the parts in Onshape for free.').replace('id="field" class="field"', 'id="field" class="field"'))
edit('p/styles.css',s=>s.replace('.builds img{width:9rem;', '.study{fill:none;background:var(--mount);flex:none}\n.builds img,.study{width:9rem;').replace('.builds img{width:22%', '.builds img,.study{width:22%').replace('.builds img{width:20%', '.builds img,.study{width:20%').replace('  .socials{gap:1.4rem}', '  .socials{display:grid;grid-template-columns:1fr 1fr;gap:.8rem 1rem}').replace('.detail-body .role,.detail-body .stack{font-size:.82rem}', '.detail-body .role,.detail-body .stack{font-size:.82rem}').replace('  .builds h3{font-size:1.23rem}', '  .builds h3{font-size:1.23rem}\n  .builds .tag{display:block;margin-top:.35rem}'))
edit('check.cjs',s=>s.replace("await p.screenshot({path:'all'+width+'.png',fullPage:true})",`for (const id of ['#saitu','.builds','#about','#contact']){
 await p.locator(id).evaluate(e=>e.scrollIntoView())
 await p.evaluate(()=>Promise.all(Array.from(document.images).filter(i=>i.src).map(i=>i.decode())))
 await p.waitForTimeout(300)
 await p.screenshot({path:id.slice(1)+width+'.png'})
}
await p.evaluate(()=>scrollTo(0,0))`))

