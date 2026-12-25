// An orthographic study of the (2,3) torus knot. All geometry is generated here.
(() => {
  const figure = document.querySelector('.knot');
  const canvas = figure.querySelector('canvas');
  const play = figure.querySelector('.spin');
  const reset = figure.querySelector('.reset');
  const style = figure.querySelector('select');
  const equation = figure.querySelector('.equation');
  const formula = document.getElementById('formula');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function showEquation(open) {
    formula.hidden = !open;
    equation.setAttribute('aria-expanded',open);
    equation.title = open ? 'Hide the equation' : 'Show the equation';
  }
  equation.addEventListener('click',()=>showEquation(formula.hidden));
  document.addEventListener('pointerdown',e=>{
    if (!formula.hidden && !formula.contains(e.target) && !equation.contains(e.target)) showEquation(false);
  });
  figure.addEventListener('keydown',e=>{
    if (e.key==='Escape' && !formula.hidden) { showEquation(false); equation.focus(); }
  });
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!gl) return; // The HTML contains a still of the same model.

  const vertex = `#version 300 es
  precision highp float;
  uniform vec2 angle;
  uniform float aspect;
  uniform highp int mode;
  out vec2 grid;
  out vec3 normal;
  out float relief;
  out float thread;
  const float tau = 6.28318530718;

  vec3 curve(float t){
    return vec3(sin(t)+2.*sin(2.*t), cos(t)-2.*cos(2.*t), -sin(3.*t));
  }
  mat2 turn(float a){
    return mat2(cos(a),sin(a),-sin(a),cos(a));
  }
  vec3 orient(vec3 p){
    p.xz = turn(angle.x)*p.xz;
    p.yz = turn(angle.y)*p.yz;
    p.xy = turn(-.22)*p.xy;
    return p;
  }
  // Sweep a softly rounded profile in a moving frame along the trefoil.
  vec3 surface(float t, float v){
    vec3 tangent = normalize(vec3(cos(t)+4.*cos(2.*t),-sin(t)+4.*sin(2.*t),-3.*cos(3.*t)));
    vec3 side = normalize(cross(tangent,vec3(0.,0.,1.)));
    vec2 offset = vec2(.70,.57)*vec2(cos(v),sin(v))*(1.+.04*cos(3.*v));
    offset = turn(t)*offset;
    return curve(t) + side*offset.x + cross(tangent,side)*offset.y;
  }
  void main(){
    // A single continuous triangle strip, with one revolution per pair of rings.
    float index = float(gl_VertexID / 2);
    float u = (floor(index/65.) + float(gl_VertexID % 2)) / 384.;
    float t = tau*u;
    float v = tau*mod(index,65.)/64.;
    grid = vec2(u*64.,v/tau*14.);
    vec3 p = surface(t,v);
    if (mode == 2) p = mix(curve(t),p,.098);
    vec3 along = surface(t+.001,v)-surface(t-.001,v);
    vec3 across = surface(t,v+.001)-surface(t,v-.001);
    vec3 n = normalize(cross(across,along));
    // Estimate how much of the ambient light the other strands block.
    float occlusion = 0.;
    for(int i=0;i<24;i++){
      vec3 d = curve(t+tau*float(i)/24.)-p;
      float r = dot(d,d);
      occlusion += max(0.,dot(d,n))*inversesqrt(r)/(r+.1);
    }
    relief = exp(-.45*occlusion);
    normal = orient(n);
    thread = 28.*(v-t);
    vec3 q = orient(p);
    gl_Position = vec4(q.x/aspect, q.y, -q.z*.68, 3.82);
  }`;
  const fragment = `#version 300 es
  precision highp float;
  uniform highp int mode;
  in vec2 grid;
  in vec3 normal;
  in float relief;
  in float thread;
  out vec4 color;
  float softbox(float x, float width){
    return exp(-x*x/(width*width));
  }
  void main(){
    vec3 n = normalize(normal);
    if (mode==1) {
      vec2 dist = abs(fract(grid+.5)-.5)/max(fwidth(grid),vec2(.00001));
      float stroke = 1.-smoothstep(.25,1.15,min(dist.x,dist.y));
      vec3 panel = mix(vec3(.14,.052,.29),vec3(.64,.47,.98),relief*(n.y*.25+.44));
      color = vec4(mix(panel,vec3(.87,.80,1.),stroke*relief),1.);
      return;
    }
    if (mode==2) {
      float k = dot(n,normalize(vec3(-.5,.77,.6)));
      color = vec4(mix(vec3(.34,.12,.68),vec3(.79,.64,1.),.47+.47*k),1.);
      return;
    }
    vec3 r = reflect(vec3(0.,0.,-1.),n);
    vec3 key = normalize(vec3(-.5,.82,.49));
    float light = smoothstep(-.61,1.,dot(n,key));
    float rim = pow(1.-abs(n.z),2.);
    vec3 violet = mix(vec3(.084,.012,.255),vec3(.465,.19,1.),light);
    violet = mix(violet,vec3(.85,.81,1.),pow(light,3.)*.64);

    // Broad overhead reflection and a narrower violet bounce from below.
    float sky = dot(r,normalize(vec3(-.36,.9,.29)));
    violet += vec3(.26,.27,.25)*smoothstep(.57,1.,sky);
    violet += vec3(.17,.16,.20)*softbox(sky-.56,.064);
    float bounce = dot(r,normalize(vec3(.54,-.72,-.45)));
    violet += vec3(.28,.145,.55)*smoothstep(.6,.92,bounce);
    violet += vec3(.34,.24,.40)*softbox(bounce-.86,.044);
    violet += (vec3(.25,.19,.41) - vec3(.27,.31,.10)*light)*rim;

    // Fade the fine fluting where it would be too narrow to resolve.
    float fade = 1.-smoothstep(.8,3.5,fwidth(thread));
    violet *= 1.-.35*fade*pow(.5+.5*sin(thread),5.);
    violet += vec3(.32,.28,.3)*fade*pow(.5+.5*sin(thread-1.35),4.);
    violet *= mix(vec3(.06,.01,.12),vec3(1.),relief);
    color = vec4(violet,1.);
  }`;

  function renderer() {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    const angle = gl.getUniformLocation(program, 'angle');
    const aspect = gl.getUniformLocation(program, 'aspect');
    const mode = gl.getUniformLocation(program,'mode');
    return () => {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(angle, yaw, pitch);
      gl.uniform1f(aspect, canvas.width / canvas.height);
      gl.uniform1i(mode,style.selectedIndex);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, Math.ceil(reveal*384)*65*2);
    };
  }

  let draw = renderer();
  if (!draw) return;
  const home = [0.165, -0.155];
  let [yaw, pitch] = home;
  let drag = null, spinning = false, visible = true, frame = 0, lastTime = 0;
  let reveal = 1, started = 0, vx = 0, vy = 0;
  try {
    if (!reduced.matches && !sessionStorage.getItem('trefoil-ink') && !location.hash) {
      sessionStorage.setItem('trefoil-ink','1');
      reveal = .045;
    }
  } catch {}
  function resize() {
    const scale = Math.max(1.5, Math.min(devicePixelRatio, 2));
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    draw();
  }
  function tick(now) {
    if (reveal<1) {
      if (!started) started = now;
      const t = Math.min(1,(now-started)/1150);
      reveal = .045 + .955*(1-Math.pow(1-t,1.45));
      if (t===1) reveal = 1;
    }
    const dt = lastTime ? Math.min(now-lastTime,60) : 0;
    yaw += dt*(spinning ? .00039 : vx);
    pitch += dt*vy;
    const friction = Math.exp(-dt/230);
    vx*=friction;
    vy*=friction;
    lastTime = now;
    draw();
    if (active()) frame = requestAnimationFrame(tick);
  }
  function active(){
    return visible && !document.hidden && (spinning || reveal<1 || Math.hypot(vx,vy)>.000025);
  }
  function sync() {
    cancelAnimationFrame(frame);
    lastTime = 0;
    if (active()) frame = requestAnimationFrame(tick);
    const label = spinning ? 'Pause rotation' : 'Animate rotation';
    play.title = label;
    play.setAttribute('aria-label',label);
    figure.classList.toggle('spinning', spinning);
  }
  function stop() {
    spinning = false;
    reveal = 1;
    vx = vy = 0;
    sync();
  }
  function restore() {
    stop();
    [yaw,pitch] = home;
    draw();
  }

  figure.classList.add('interactive');
  canvas.tabIndex = 0;
  resize();
  sync();
  style.addEventListener('change',()=>{reveal=1; draw();});
  reduced.addEventListener('change',()=>{if(reduced.matches) {stop(); draw();}});
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  document.addEventListener('visibilitychange', sync);
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    stop();
    figure.classList.remove('interactive');
    canvas.tabIndex = -1;
  });
  canvas.addEventListener('webglcontextrestored', () => {
    draw = renderer();
    if (!draw) return;
    figure.classList.add('interactive');
    canvas.tabIndex = 0;
    resize();
  });
  canvas.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    stop();
    canvas.setPointerCapture(e.pointerId);
    drag = {x:e.clientX, y:e.clientY, time:e.timeStamp, id:e.pointerId};
    draw();
  });
  canvas.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    const speed = 5 / canvas.clientWidth;
    const dx = (drag.x-e.clientX)*speed, dy = (e.clientY-drag.y)*speed;
    const dt = Math.max(8,e.timeStamp-drag.time);
    const clamp = v => Math.max(-.005,Math.min(.005,v));
    vx = clamp(.48*vx+.52*dx/dt);
    vy = clamp(.48*vy+.52*dy/dt);
    yaw += dx;
    pitch += dy;
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.time = e.timeStamp;
    draw();
  });
  canvas.addEventListener('pointerup',e=>{
    if (drag?.id!==e.pointerId) return;
    if (reduced.matches || e.timeStamp-drag.time>90) vx=vy=0;
    drag = null;
    sync();
  });
  canvas.addEventListener('lostpointercapture',()=>{if(drag) {drag=null; stop();}});
  canvas.addEventListener('keydown', e => {
    if (e.key === 'Home') {e.preventDefault(); return restore();}
    if (!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    stop();
    if (e.key === 'ArrowLeft') yaw += .16;
    if (e.key === 'ArrowRight') yaw -= .16;
    if (e.key === 'ArrowUp') pitch -= .16;
    if (e.key === 'ArrowDown') pitch += .16;
    draw();
  });
  play.addEventListener('click', () => { vx=vy=0; reveal=1; spinning = !spinning; sync(); });
  reset.addEventListener('click', restore);
})();
