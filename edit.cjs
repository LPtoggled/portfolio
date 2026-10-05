const fs=require('fs'),read=p=>fs.readFileSync('p/'+p,'utf8').replaceAll('\r',''),save=(p,s)=>fs.writeFileSync('p/'+p,s)
let h=read('index.html'),j=read('script.js'),c=read('styles.css')
function replace(s,a,b,t){let i=s.indexOf(a),k=s.indexOf(b,i+1);if(i<0||k<0)throw Error(a);return s.slice(0,i)+t+s.slice(k)}
const ic=n=>'<svg class="ic" width="18" height="18" aria-hidden="true"><use href="#i-'+n+'"/></svg>'
const x='https://x.com/j444wong'
h=h.replace('      "https://lptoggled.itch.io/"','      "'+x+'",\n      "https://lptoggled.itch.io/"').replace('<meta name="twitter:card"', '<meta name="twitter:creator" content="@j444wong">\n<meta name="twitter:card"').replaceAll('https://discord.com/users/lptoggled',x).replace('>Discord</span>', '>X (Twitter)</span>').replace('#i-discord','#i-twitter').replace(/<symbol id="i-discord".*<\/symbol>/,'<symbol id="i-twitter" viewBox="0 0 24 24" fill="currentColor"><path d="M18.9 2H22l-7.4 8.5L23.3 22h-6.8l-5.3-6.9L5.1 22H2l7.8-8.9L1.4 2h7l4.8 6.3zm-1.2 18h1.9L7.4 3.9h-2z"/></symbol>')
h=h.replace('>JW</a>',`><svg viewBox="0 0 74 32" width="64" height="32" aria-hidden="true"><path fill="currentColor" d="M12 1h10v19Q22 31 10 31H0v-8h8q4 0 4-4zM23 1h10l4 17 5-17h8l5 17 4-17h10l-9 30H50L46 16 42 31H32Z"/></svg></a>`)
h=replace(h,'    <a class="hdr-ic"', '    <button class="theme"', '')
h=h.replace(/    <li><a href="#match".*\n(    <li><a href="#work".*\n)/, '$1    <li><a href="#match" data-stop="match"><span>Robot</span></a></li>\n')
const socials=h.match(/    <ul class="socials">[^]*?<\/ul>/)[0]
const field=`    <div class="hero-text">
      <p class="status">Available for Summer 2027 co-op</p>
      <h1 class="name">Jerry <br>Wong<span>.</span></h1>
      <p class="lede">I build robots and the software that drives them. I study math at the University of Waterloo.</p>
      <div class="actions">
        <a class="btn solid" href="#work">See my work ${ic('down')}</a>
        ${[...socials.matchAll(/<a href="([^"]+)".*?(<svg.*?<\/svg>)<span>(.*?)<\/span>/g)].filter(v=>!v[1].includes('itch.io')).map(([,url,icon,title])=>'<a class="profile" target="_blank" rel="noopener" aria-label="'+title+'" href="'+url+'">'+icon+'</a>').join('\n        ')}
      </div>
    </div>
    <figure class="field-wrap">
      <svg id="field" class="field" tabindex="0" viewBox="0 0 660 514" role="group" aria-label="Drive the illustrated robot. Choose a destination or use WASD or arrow keys.">
        <defs>
          <pattern id="grid" width="92" height="46" patternUnits="userSpaceOnUse">
            <path d="M0 0L92 46M0 46L92 0" fill="none" stroke="currentColor" stroke-width="0.75"/>
          </pattern>
          <pattern id="cross" width="184" height="92" patternUnits="userSpaceOnUse">
            <path d="M86 46h12m-6-6v12" stroke="currentColor" stroke-width="1.5"/>
          </pattern>
          <radialGradient id="edge"><stop offset=".6" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
          <mask id="fade"><ellipse cx="330" cy="264" rx="353" ry="256" fill="url(#edge)"/></mask>
          <pattern id="shade" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5L5 0" stroke="#171713" stroke-width="2"/></pattern>
        </defs>
        <g mask="url(#fade)">
          <rect width="660" height="514" fill="url(#grid)" opacity=".24"/>
          <rect width="660" height="514" fill="url(#cross)" opacity=".65"/>
        </g>
        <g id="course" fill="none" stroke="var(--accent)" stroke-width="2.7">
          <path d="M53 299l102 51q32 16 -2 33l-17 9q-30 15 4 32l47 23q36 18 74 -1l337 -169" stroke-dasharray="8 6"/>
          <circle cx="53" cy="299" r="6" fill="var(--accent)"/>
          <circle cx="598" cy="277" r="10"/><circle cx="598" cy="277" r="3" fill="var(--accent)"/>
        </g>
        <path id="trail" class="trail" d=""/>
        <circle id="target" class="target" r="9" cx="-50" cy="-50"/>
        <g id="robot" transform="translate(333 349) scale(.94)">
          <path d="M-210 14L-12 -85 236 26 30 126Z" opacity=".26" fill="url(#shade)"/>
          <image x="-235" y="-304" width="480" height="408" href="image/rover.svg"/>
        </g>
      </svg>
      <figcaption>
        <div class="hint">
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><path d="M3 2l14 7-6 1.5L8 17z"/></svg>
          <span class="hint-key">Click to drive</span><span class="hint-touch">Tap to drive</span>
        </div>
        <dl class="readout" aria-live="off">
          <div><dt>X</dt><dd id="rx">0.0 in</dd></div>
          <div><dt>Y</dt><dd id="ry">0.0 in</dd></div>
          <div><dt>HDG</dt><dd id="rh">0°</dd></div>
        </dl>
        <button type="button" class="reset" aria-label="Reset robot" title="Reset robot">
          <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 9a7 7 0 1 1 1 5M3 3v6h6"/></svg>
        </button>
        <div class="joy" id="joy" aria-hidden="true"><span class="joy-knob"></span></div>
      </figcaption>
    </figure>
  </section>

  <section id="work" class="work">
    <h2 class="section-h">Selected work</h2>
    <article class="project saitu" id="saitu">
      <div class="browser">
        <img src="image/saitu-map.png" width="1180" height="800" alt="Saitu maps the separate AMC 10 and AMC 12 routes through AIME, alongside the Canadian and other national routes." decoding="async">
      </div>
      <div class="project-text">
        <p class="role">Web application <span>In development</span></p>
        <h3>Saitu <span lang="zh-Hans">赛途</span></h3>
        <p>Where do you go after the AMC 10? Saitu is a Chinese-language guide that maps the routes between academic competitions, from your first contest to national team selection.</p>
        <p class="extra">On the math map, both AMC 10 and AMC 12 lead to AIME. The paths then split toward USAJMO and USAMO. Select a stop to check the organizer’s rules or mark your own progress.</p>
        <p>The directory covers 544 competitions across 14 categories. Students can explore 30 qualification routes and look up admissions information for 298 universities.</p>
        <p class="extra">The public preview includes the map and past paper links. The practice bank and scoring tools are still in development.</p>
        <p class="stack">JavaScript · Supabase · Python · Netlify</p>
        <div class="links">
          <a class="btn" href="https://math-path-saitu-live.netlify.app/#map" target="_blank" rel="noopener">Explore the map ${ic('out')}</a>
        </div>
      </div>
    </article>

    <article id="match" class="feature">`
h=replace(h,'    <div class="hero-text">','      <div class="feature-media">',field+'\n')
h=replace(h,'        <h3>FTC DECODE robot', '        <table class="specs">',`        <p class="role">Robotics <span>2025–26</span></p>
        <h3>FTC DECODE</h3>
        <p>I led software and engineering for Team 19498. Our 13-person team won the Ontario Provincial Championship and set the Canadian season record with 323 non-penalty points in one match.</p>
        <p>We used AprilTags and odometry to track our position while moving, so we could shoot without stopping to line up.</p>
`)
h=h.replace('<div class="pair trio">','<div class="pair">').replace('    <h2 class="section-h small">More builds</h2>','    <h2 class="section-h small">More builds</h2>')
h=replace(h,'      <article class="project">\n        <div class="browser">','    <h2 class="section-h small">','    </div>\n\n')
h=h.replace('Read the build log','Build log').replace('Watch the record match','Record match').replace('Code on GitHub','Code')
h=h.replace(' Used by 40+ students.','').replace('Normalized Postgres schema in Supabase with row-level security, auth and REST APIs. Phone-first, with a cook mode that has step timers.', 'I built the planner on Postgres and Supabase, with row-level security and REST APIs. A mobile cooking view keeps a timer for each step.').replace('An FTC-legal swerve module where drive and steering share one axis, so each wheel turns a full 360°. An absolute encoder on the steering axis means the robot knows its wheel angles at boot with no homing routine.', 'Each wheel can turn a full 360°. An absolute encoder reads its steering angle at startup, so the robot can drive immediately without a homing routine.').replace('over 4,000+ trading days','over 4,000 trading days')
h=h.replace('  <h3>Iterations</h3>',`  <p>We scored 150+ solo points in official matches. The Java vision pipeline used OpenCV and a Limelight 3A to localize the robot within three inches. I managed software specs, code reviews and hardware testing.</p>
  <h3>Iterations</h3>`)
h=h.replace('      <h3 class="list-h">Toolbox</h3>','      <details><summary>Tools &amp; languages</summary>').replace('      <h3 class="list-h">Record</h3>','      </details>\n      <details><summary>Experience &amp; awards</summary>').replace('      </ol>\n    </div>', '      </ol></details>\n    </div>')
h=replace(h,'      <p>I\'m in Honours','      <p class="muted-line">',`      <p>I study Honours Mathematics at the University of Waterloo. I’m in co-op sequence 3 and expect to graduate in 2031.</p>
      <p>In high school, I split my time between writing robot code, designing parts in Onshape and leading a team of 13. Now I mentor three FTC teams, helping students debug sensors and work together in Git.</p>
`)
h=h.replace('I\'m looking for a Summer 2027 co-op, May to August, in software, robotics or quantitative work. The fastest way to reach me is email.', 'I’m looking for a co-op in software, robotics or quantitative work from May to August 2027.').replace('id="cmdk-input"','id="cmdk-input" aria-label="Search projects and commands"').replace('It is <time','<time').replace(' in Waterloo.', ' · Waterloo, ON')
h=h.replaceAll('?v=10','?v=11').replace('#E6E9ED','#f8f7f2').replace('<link rel="stylesheet"', '<link rel="preload" as="image" href="image/rover.svg">\n<link rel="stylesheet"')
save('index.html',h)
save('404.html',read('404.html').replace('?v=9','?v=11'))

j=replace(j,'  /* Scoreboard numbers','  /* Copy email','')
j=j.replaceAll('#0F1216','#191a19').replace('#E6E9ED','#f8f7f2').replaceAll('https://math-path-saitu-live.netlify.app/','https://math-path-saitu-live.netlify.app/#map').replace("icon: 'discord', label: 'Discord', run: visit('https://discord.com/users/lptoggled'), k: 'chat'","icon: 'twitter', label: 'X (Twitter)', run: visit('https://x.com/j444wong'), k: 'social j444wong twitter'").replace("label: 'Open Saitu competition map'", "label: 'Explore Saitu competition map'").replace("k: 'scoreboard 323'", "k: 'FTC 323'").replace("label: 'Record match', run: go('match')","label: 'FTC DECODE', run: go('match')")
j=j.replace("card.matches('.project') ? card : card.querySelector('div')","card.querySelector('.project-text') || (card.matches('.project') ? card : card.querySelector('div'))")
j=j.replace("    (card.querySelector('.project-text') || (card.matches('.project') ? card : card.querySelector('div'))).appendChild(btn);",`    var host = card.querySelector('.project-text') || (card.matches('.project') ? card : card.querySelector('div'));
    (host.querySelector('.links') || host).appendChild(btn);`)
j=j.replace("card.matches('.project') ? card : card.querySelector('div');","card.querySelector('.project-text') || (card.matches('.project') ? card : card.querySelector('div'));")
j=j.replace("      dBody.appendChild(copyEl);","      copyEl.querySelectorAll('.more').forEach(function (btn) { btn.remove(); });\n      dBody.appendChild(copyEl);")
j=j.replace('  var IN_PER_UNIT = 144 / 600; // 12 ft field drawn 600 units wide','  var IN_PER_UNIT = 144 / 660;').replace('var pose = { x: 90, y: 510, h: 0 }; // h in degrees, 0 = facing the far wall',`var home = { x: 333, y: 349, h: 225 };
  var pose = Object.assign({}, home);
  var bearing = document.getElementById('bearing');
  function driving() { svg.classList.add('driving'); }`)
j=j.replace(/    robot.setAttribute\('transform'.*/, `    robot.setAttribute('transform', 'translate(' + pose.x + ' ' + pose.y + ')');
    bearing.setAttribute('transform', 'rotate(' + pose.h + ')');`).replace('(pose.x - 300)','(pose.x - home.x)').replace('(300 - pose.y)','(home.y - pose.y)').replace("Math.round(deg) + '°'","Math.round(deg) % 360 + '°'")
j=j.replace('    if (anim) cancelAnimationFrame(anim);','    driving();\n    if (anim) cancelAnimationFrame(anim);').replace('Math.max(40, Math.min(560, tx))','Math.max(75, Math.min(580, tx))').replace('Math.max(40, Math.min(560, ty))','Math.max(96, Math.min(462, ty))')
j=j.replace('    driveTo(p.x, p.y);',`    if (teleop) cancelAnimationFrame(teleop);
    teleop = null;
    keys = {};
    driveTo(p.x, p.y);`)
j=j.replace('  function drive() {',`  var previous;
  function drive(now) {
    var dt = previous ? Math.min(2, (now - previous) * .06) : 1;
    previous = now;`).replace('    pose.h += w;', '    pose.h += w * dt;\n    v *= dt;').replace('Math.max(30, Math.min(570, pose.x','Math.max(75, Math.min(580, pose.x').replace('Math.max(30, Math.min(570, pose.y','Math.max(96, Math.min(462, pose.y')
j=j.replace('  function startTeleop() {','  function startTeleop() {\n    driving();').replace("    trail.style.strokeDasharray = 'none';","    previous = 0;\n    trail.style.strokeDasharray = 'none';").replace("    joyId = e.pointerId;", "    if (joyId !== null) return;\n    joyId = e.pointerId;").replace("  joyEl.addEventListener('pointerup', joyEnd);","  joyEl.addEventListener('lostpointercapture', joyEnd);\n  joyEl.addEventListener('pointerup', joyEnd);")
j=replace(j,'  // Opening autonomous:', '  /* ---------- Project pages',`  document.querySelector('.reset').addEventListener('click', function () {
    cancelAnimationFrame(anim);
    cancelAnimationFrame(teleop);
    anim = teleop = null;
    keys = {};
    if (joyId !== null) joyEnd({pointerId: joyId});
    pose = Object.assign({}, home);
    svg.classList.remove('driving');
    trail.setAttribute('d', '');
    target.setAttribute('cx', -50);
    render();
  });
  window.addEventListener('blur', function () {
    keys = {};
    if (joyId !== null) joyEnd({pointerId: joyId});
  });

`)
j=j.replace("    if (detail.open) {\n      detail.close();",`    if (busy) return;
    var log = document.getElementById('log-ftc');
    if (log.open) log.close();
    if (detail.open) {
      detail.close();`)
j=j.replace("if (busy || !detail.open) return;", "if (!detail.open) return;\n    if (busy) { closeQueued = true; return; }").replace('  function openDetail(i) {','  var closeQueued = false;\n  function openDetail(i) {').replace("      if (after) after();\n    }\n    var cap","      if (after) after();\n      if (closeQueued) { closeQueued = false; closeDetail(); }\n    }\n    var cap")
save('script.js',j)
h=h.replace('transform="translate(333 349) scale(.94)">','transform="translate(333 349)">\n          <g class="machine">').replace('href="image/rover.svg"/>','href="image/rover.svg"/>\n          </g>\n          <path id="bearing" d="M-8 -87L0 -104 8 -87Z" fill="var(--accent)"/>')
h=h.replace('<span class="hint-key">Click to drive</span>', '<span class="hint-key" title="Click the field, then use WASD or the arrow keys">Click to drive</span>')
save('index.html',h)
// Retain the focus, motion and native dialog styles shared with the previous release.
const part=(a,b)=>c.substring(c.indexOf(a),c.indexOf(b,c.indexOf(a)))
const base=c.slice(0,c.indexOf('/* Palette'))+readOutside('new.css')
const shared=part('/* Build log dialog */','/* Scoreboard,')+part('.auto {\n  position: fixed','/* ---------- Background:')+part('/* ---------- Project pages ---------- */','/* ---------- Availability,')+part('/* ---------- Touch joystick','/* Responsive */')
function readOutside(p){return fs.readFileSync(p,'utf8')}
save('styles.css',base+shared+readOutside('end.css'))


