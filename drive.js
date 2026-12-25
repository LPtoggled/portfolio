// Body frame: +x right, +y toward the front, positive yaw clockwise.
// Velocities are normalized by the module's 3.5 m/s limit. The chassis
// is an illustrative square, so turn input is a fraction of wheel speed.
(() => {
  const panel = document.getElementById('swerve');
  const find = s => panel.querySelector(s);
  const pad = find('#chassis');
  const turn = find('#yaw');
  const run = find('.run-sim');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const toDeg = 180 / Math.PI;
  const radius = 84;
  const presets = {strafe:[.8,0,0], spin:[0,0,.72], arc:[.34,.54,.45], stop:[0,0,0]};
  const positions = [[-1,1],[1,1],[-1,-1],[1,-1]];
  const names = ['Front left','Front right','Rear left','Rear right'];
  const wheels = positions.map(([x,y],i) => {
    const g = document.createElementNS('http://www.w3.org/2000/svg','g');
    g.setAttribute('transform','translate(' + x*126 + ' ' + -y*126 + ')');
    g.innerHTML = `
      <circle r="42" fill="#161326" stroke="#b1a7d0" stroke-width="1.4"/>
      <circle r="36" fill="none" stroke="#82769d" stroke-dasharray="1 4.65" stroke-width="3"/>
      <g class="steer">
        <rect x="-25" y="-19" width="50" height="38" rx="6" fill="#53486e" stroke="#ada2ca"/>
        <path d="M-21 -13V13M21 -13V13" stroke="#ece8fb" stroke-dasharray="3 20" stroke-width="3"/>
        <rect x="-16" y="-30" width="32" height="60" rx="6" fill="url(#rubber)" stroke="#ccc3e2"/>
        <g clip-path="url(#tire)"><rect class="track" x="-16" y="-40" width="32" height="80" fill="url(#tread)"/></g>
        <path d="M-8 -24H8" stroke="#f7f3ff" stroke-width="3" stroke-linecap="round"/>
        <g class="velocity" fill="#cebaff">
          <path stroke="#c4a9ff" stroke-width="3"/>
          <path d="M0 -2 -6 9 6 9Z"/>
        </g>
      </g>`;
    find('#modules').append(g);
    const row = find('.wheels tbody').insertRow();
    row.innerHTML = '<th scope="row">'+names[i]+'</th><td></td><td></td>';
    return {x,y,angle:0,speed:0,phase:0,rotor:g.querySelector('.steer'),
      tread:g.querySelector('.track'),arrow:g.querySelector('.velocity'),row};
  });
  let vx, vy, yaw, moving = false, visible = false, frame = 0, then = 0;
  let panX = 0, panY = 0, heading = 0;
  const pattern = find('#paper');
  const tracks = find('#tracks');
  const marks = [];
  let distanceSinceMark = 0;
  const wrap = angle => angle - 360*Math.floor((angle+180)/360);
  const round = n => Math.round(n) || 0;
  function command(x,y,w,preset) {
    const divisor = Math.max(1, Math.hypot(x,y));
    x /= divisor;
    y /= divisor;
    if (Math.hypot(x,y)<.035) x = y = 0;
    w = Math.max(-1,Math.min(1,w));
    // v_i = v + omega cross r_i. Scale the whole command when any
    // one wheel saturates, preserving the intended turning radius.
    const vectors = wheels.map(m => [x+w*m.y*Math.SQRT1_2, y-w*m.x*Math.SQRT1_2]);
    const scale = Math.max(1,...vectors.map(([a,b])=>Math.hypot(a,b)));
    vx = x/scale;
    vy = y/scale;
    yaw = w/scale;
    wheels.forEach((wheel,i) => {
      const [a,b] = vectors[i];
      let speed = Math.hypot(a,b)/scale;
      let delta = speed > 1e-6 ? wrap(Math.atan2(a,b)*toDeg-wheel.angle) : 0;
      if (Math.abs(delta)>90) {
        delta -= Math.sign(delta)*180;
        speed *= -1;
      }
      wheel.speed = speed;
      wheel.angle += delta;
      wheel.rotor.style.transform = 'rotate('+wheel.angle+'deg)';
      const reach = 38+Math.abs(speed)*36;
      wheel.arrow.style.display = Math.abs(speed)<.001 ? 'none' : '';
      wheel.arrow.setAttribute('transform',speed<0?'rotate(180)':'rotate(0)');
      wheel.arrow.children[0].setAttribute('d','M0 -31V-'+(reach-5));
      wheel.arrow.children[1].setAttribute('transform','translate(0 -'+reach+')');
      wheel.row.cells[1].textContent = round(wrap(wheel.angle))+'°';
      wheel.row.cells[2].textContent = (Math.abs(speed)<.001?0:speed*3.5).toFixed(2)+' m/s';
    });
    const px = x*radius, py = -y*radius;
    find('#handle').setAttribute('transform','translate('+px+' '+py+')');
    find('#shaft').setAttribute('d','M0 0L'+px+' '+py);
    const a = w*2.9;
    find('#sweep').setAttribute('d','M0 -99A99 99 0 0 '+(w>0?1:0)+' '+99*Math.sin(a)+' '+-99*Math.cos(a));
    turn.value = round(w*100);
    const turnText = w===0 ? 'Straight' : Math.abs(round(w*100))+'% '+(w<0?'left':'right');
    find('#yaw-label').textContent = turnText;
    turn.setAttribute('aria-valuetext',turnText);
    const speed = Math.hypot(vx,vy);
    const text = speed ? (speed*3.5).toFixed(2)+' m/s · '+((round(Math.atan2(x,y)*toDeg)+360)%360)+'°'
                       : w ? 'Pivot in place' : 'Stopped';
    find('#motion').textContent = text;
    pad.setAttribute('aria-label','Drive direction. '+text);
    panel.querySelectorAll('[data-drive]').forEach(btn => btn.setAttribute('aria-pressed',btn.dataset.drive===preset));
    run.disabled = !speed && !w;
    if (run.disabled) {
      moving = false;
      marks.length = 0;
      distanceSinceMark = 0;
      tracks.removeAttribute('d');
    }
    sync();
  }

  // Keep the chassis as the reference frame and advance the ground under
  // it. One corner is 126 px from each centerline. Track marks follow the
  // signed motor command, including when a steering reversal is avoided.
  function advance(time) {
    const dt = then ? Math.min(.06,(time-then)/1000) : 0;
    then = time;
    const travel = dt*165;
    const angle = -travel*yaw/Math.hypot(126,126);
    const c = Math.cos(angle), s = Math.sin(angle);
    // Apply the inverse chassis movement to the ground and recent tire
    // contacts. Integrate the arc, including the straight-line limit.
    const ds = angle ? travel*s/angle : travel;
    const dc = angle ? travel*(1-c)/angle : 0;
    const dx = -vx*ds-vy*dc, dy = vy*ds-vx*dc;
    const oldX = panX;
    panX = oldX*c-panY*s+dx;
    panY = oldX*s+panY*c+dy;
    heading += angle;
    pattern.setAttribute('patternTransform','translate('+panX+' '+panY+') rotate('+heading*toDeg+')');
    for (const mark of marks) {
      const x = mark.x;
      mark.x = x*c-mark.y*s+dx;
      mark.y = x*s+mark.y*c+dy;
      mark.angle += angle;
    }
    distanceSinceMark += travel;
    if (distanceSinceMark>=6) {
      distanceSinceMark %= 6;
      marks.unshift({x:0,y:0,angle:0});
      if (marks.length>44) marks.pop();
    }
    const lines = wheels.map(wheel=>'M'+126*wheel.x+' '+(-126*wheel.y));
    marks.forEach(mark=>{
      const u = 126*Math.cos(mark.angle), v = 126*Math.sin(mark.angle);
      wheels.forEach(({x,y},i)=>{
        lines[i] += 'L'+(mark.x+x*u+y*v).toFixed(1)+' '+(mark.y+x*v-y*u).toFixed(1);
      });
    });
    tracks.setAttribute('d',lines.join(''));
    wheels.forEach(wheel => {
      wheel.phase = (wheel.phase + travel*wheel.speed) % 7;
      wheel.tread.setAttribute('transform','translate(0 '+wheel.phase+')');
    });
    frame = requestAnimationFrame(advance);
  }
  function sync() {
    run.textContent = moving ? 'Pause drive' : 'Run drive';
    run.setAttribute('aria-pressed',moving);
    if (visible && moving && !document.hidden) {
      if (!frame) frame = requestAnimationFrame(advance);
    } else {
      cancelAnimationFrame(frame);
      frame = then = 0;
    }
  }
  function select(name) {
    [x,y,w] = presets[name];
    command(x,y,w,name);
  }
  let x, y, w, pointer;
  function point(e) {
    const p = new DOMPoint(e.clientX,e.clientY).matrixTransform(pad.getScreenCTM().inverse());
    const r = Math.max(radius,Math.hypot(p.x,p.y));
    x = p.x/r;
    y = -p.y/r;
    if (Math.hypot(x,y)<.035) x = y = 0;
    command(x,y,w);
  }
  pad.addEventListener('pointerdown',e => {
    if (!e.isPrimary || e.button!==0) return;
    pointer = e.pointerId;
    pad.setPointerCapture(pointer);
    point(e);
  });
  pad.addEventListener('pointermove',e => { if (pointer===e.pointerId) point(e); });
  pad.addEventListener('lostpointercapture',()=>{ pointer = null; });
  pad.addEventListener('keydown',e => {
    const step = e.shiftKey ? .02 : .1;
    switch(e.key) {
      case 'ArrowUp': y+=step; break;
      case 'ArrowDown': y-=step; break;
      case 'ArrowRight': x+=step; break;
      case 'ArrowLeft': x-=step; break;
      case ' ': e.preventDefault(); select('stop'); return;
      default: return;
    }
    e.preventDefault();
    const r = Math.max(1,Math.hypot(x,y));
    x /= r; y /= r;
    if(Math.hypot(x,y)<.035) x = y = 0;
    command(x,y,w);
  });
  turn.addEventListener('input',()=>{ w=+turn.value/100; command(x,y,w); });
  panel.querySelectorAll('[data-drive]').forEach(btn=>btn.addEventListener('click',()=>select(btn.dataset.drive)));
  run.addEventListener('click',()=>{ moving=!moving; sync(); });
  new IntersectionObserver(([e])=>{visible=e.isIntersecting; sync();}).observe(pad);
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',()=>{ if(reduced.matches) { moving=false; sync(); } });
  select('arc');
})();
