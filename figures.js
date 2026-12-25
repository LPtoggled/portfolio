(() => {
  const get = id => document.getElementById(id);
  const range = get('slope'), clue = get('clue');
  // Each target lies on y = mx + 1 for a reachable quarter-step m.
  const targets = [[4,3],[-4,4],[2,-2],[-4,-4],[4,2],[-4,3],[2,4],[4,-3]];
  let index = 0;
  function puzzle(){
    const [x,y] = targets[index];
    const m = Number(range.value);
    const solved = m*x+1===y;
    get('star').setAttribute('transform','translate('+x*28+' '+(-y*28)+')');
    get('slope-line').setAttribute('d','M-180 '+(180*m-28)+' L180 '+(-180*m-28));
    get('equation').textContent = m===0 ? 'y = 1' : 'y = '+ (m===1?'':m===-1?'−':m)+'x + 1';
    clue.textContent = solved ? 'Hit! The slope is '+m+'. Try another star.' :
      'Move the slider to reach ('+x+', '+y+').';
    clue.classList.toggle('solved',solved);
    get('slope-plot').classList.toggle('solved',solved);
  }
  range.addEventListener('input',puzzle);
  get('next-star').addEventListener('click',()=>{
    index = (index+1)%targets.length;
    range.value = 0;
    puzzle();
  });
  puzzle();

  const robot = get('ftc-img'), pins = [...document.querySelectorAll('.pins button')];
  const notes = [
    ['Vision','The Limelight reads AprilTags. Between sightings, the odometry wheels keep the position estimate moving with the chassis.'],
    ['Intake','A ball rarely arrives dead centre. Compliant rollers guide it in, and a colour sensor tells the motor when to stop.'],
    ['Drivetrain','Four mecanum wheels let the robot strafe. Spring-loaded tracking wheels stay on the floor to measure how far it actually travels.']
  ];
  const pinsByVersion = {
    v1:[[68,21],[39,49],[66,78]], v2:[[62,21],[41,60],[64,78]]
  };
  function annotate(i){
    const v = document.querySelector('.versions').dataset.v;
    pins.forEach((pin,k)=>{
      const [x,y] = pinsByVersion[v][k];
      pin.style.left = x+'%';
      pin.style.top = y+'%';
      pin.setAttribute('aria-pressed',i===k);
    });
    get('cad-title').textContent = v==='v1'?'First competition build · V1':'Competition robot · V2';
    document.querySelector('.callout strong').textContent = (i+1)+' / '+notes[i][0];
    document.querySelector('.callout p').textContent = notes[i][1];
  }
  pins.forEach((pin,i)=>pin.addEventListener('click',()=>annotate(i)));
  robot.addEventListener('versionchange',()=>annotate(pins.findIndex(p=>p.getAttribute('aria-pressed')==='true')));
  annotate(0);

  // A small sample menu. Quantities are grams per serving.
  const meals = [
    ['Pesto pasta',{pasta:100,pesto:25,tomatoes:60}],
    ['Bean tacos',{beans:120,tortillas:75,tomatoes:50}],
    ['Tomato rice',{rice:80,tomatoes:120,beans:60}],
    ['Pesto rice',{rice:85,pesto:20,tomatoes:80}],
    ['Pasta e fagioli',{pasta:70,beans:100,tomatoes:90}]
  ];
  const menu = ['Mon','Tue','Wed'].map((day,i)=>{
    const label = document.createElement('label');
    label.append(day);
    const select = document.createElement('select');
    meals.forEach(([name],j)=>select.add(new Option(name,j)));
    select.value=i;
    select.addEventListener('change',shopping);
    label.append(select);
    get('menu-days').append(label);
    return select;
  });
  let servings = 2;
  const [less,more] = document.querySelectorAll('.counter button');
  function shopping(){
    const totals = {};
    menu.forEach(select=>{
      for (const [food,g] of Object.entries(meals[select.value][1])) {
        totals[food] = (totals[food]||0) + g*servings;
      }
    });
    get('groceries').textContent = Object.entries(totals).map(([name,g])=>g+' g '+name).join(' · ');
    get('serves').textContent = servings+' '+(servings===1?'person':'people');
    less.disabled = servings===1;
    more.disabled = servings===8;
  }
  less.addEventListener('click',()=>{ servings--; shopping(); });
  more.addEventListener('click',()=>{ servings++; shopping(); });
  shopping();

  // The last complete observation of each month from the Treasury XML feed:
  // https://home.treasury.gov/resource-center/data-chart-center/interest-rates/pages/xml?data=daily_treasury_yield_curve&field_tdr_date_value=2024
  const chart = get('plot'), month = get('timeline');
  const tenors = [2,3,5,7,10,20,30];
  function showRates(rows){
    const fmt = new Intl.DateTimeFormat('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'});
    const cols = tenors.map((n,i)=>40+59*i);
    const y = rate=>149-rate*22;
    // Use equal spacing by tenor to keep the two short rates legible.
    let axes = '';
    for(const t of [0,2,4,6]){
      axes += '<path d="M28 '+y(t)+'h387" stroke="currentColor" opacity=".14"/><text x="0" y="'+(y(t)+5)+'">'+t+'%</text>';
    }
    const labels = tenors.map((n,i)=>'<text x="'+cols[i]+'" y="171" text-anchor="middle">'+n+'y</text>').join('');
    chart.innerHTML = '<g fill="currentColor">'+axes+labels+'</g><path fill="none" stroke="var(--blue)" stroke-width="3" stroke-linejoin="round"/>'+
      cols.map(x=>'<g transform="translate('+x+' 0)"><circle r="4.7" fill="var(--blue)" stroke="var(--mount)" stroke-width="2"/><text text-anchor="middle" y="-11" fill="currentColor"></text></g>').join('');
    function plot(){
      const [date,...rates] = rows[month.value];
      const label = fmt.format(new Date(date+'T00:00:00Z'));
      get('rate-date').textContent = label;
      month.setAttribute('aria-valuetext',label);
      const spread = Math.round((rates[4]-rates[0])*100);
      get('spread').textContent = '10y − 2y  '+(spread>0?'+':'')+spread+' bp';
      chart.setAttribute('aria-label',label+'. '+rates.map((v,i)=>tenors[i]+' year '+v+'%').join(', '));
      chart.children[1].setAttribute('d','M'+rates.map((v,i)=>cols[i]+' '+y(v)).join('L'));
      rates.forEach((v,i)=>{
        const group=chart.children[i+2];
        group.setAttribute('transform','translate('+cols[i]+' '+y(v)+')');
        group.lastChild.textContent = v.toFixed(2);
      });
    }
    month.max = rows.length-1;
    month.disabled = false;
    month.addEventListener('input',plot);
    plot();
  }
  fetch('treasury.json?v=16').then(response=>response.json()).then(showRates).catch(()=>{
    get('rate-date').textContent='Data unavailable';
    get('spread').textContent='See the source below';
  });

  const sketch = get('sketch'), controls = [...sketch.querySelectorAll('input')];
  const traces = document.querySelectorAll('.trace path');
  function trace(){
    const [a,b,angle] = controls.map((el,i)=>{
      el.previousElementSibling.querySelector('output').textContent = el.value+(i===2?'°':'');
      return +el.value;
    });
    const phi = angle*Math.PI/180;
    let d = '';
    for(let i=0;i<720;i++){
      const t = i*Math.PI/360;
      d += (i?'L':'M')+(62*Math.sin(a*t+phi)).toFixed(2)+' '+(43*Math.sin(b*t)).toFixed(2);
    }
    traces.forEach(path=>path.setAttribute('d',d+'Z'));
  }
  controls.forEach(el=>el.addEventListener('input',trace));
  trace();
  const mark = document.querySelector('.mark');
  document.querySelectorAll('[data-sketch],.mark').forEach(btn=>btn.addEventListener('click',e=>{
    if(btn===mark && (scrollY>8 || e.ctrlKey || e.metaKey || e.shiftKey)) return;
    e.preventDefault();
    get('formula').hidden = true;
    document.querySelector('.equation').setAttribute('aria-expanded','false');
    sketch.showModal();
  }));
  sketch.querySelector('[data-close]').addEventListener('click',()=>sketch.close());
  sketch.addEventListener('click',e=>{ if(e.target===sketch) sketch.close(); });
})();
