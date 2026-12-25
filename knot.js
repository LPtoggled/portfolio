// An orthographic study of the (2,3) torus knot. All geometry is generated here.
(() => {
  const figure = document.querySelector('.knot');
  const canvas = figure.querySelector('canvas');
  const play = figure.querySelector('.spin');
  const reset = figure.querySelector('.reset');
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!gl) return; // The HTML contains a still of the same model.

  const vertex = `#version 300 es
  precision highp float;
  uniform vec2 angle;
  uniform float aspect;
  out vec3 normal;
  out float relief;
  out float groove;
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
    p.xy = turn(-0.32)*p.xy;
    return p;
  }
  void main(){
    // A single continuous triangle strip, with one revolution per pair of rings.
    float index = float(gl_VertexID / 2);
    float u = (floor(index/65.) + float(gl_VertexID % 2)) / 384.;
    float t = tau*u;
    float v = tau*mod(index,65.)/64.;
    vec3 center = curve(t);
    vec3 tangent = normalize(vec3(cos(t)+4.*cos(2.*t),-sin(t)+4.*sin(2.*t),-3.*cos(3.*t)));
    vec3 b = normalize(cross(tangent,vec3(0.,0.,1.)));
    vec3 n = cos(v)*b + sin(v)*cross(tangent,b);
    vec3 p = center + 0.72*n;
    // Estimate how much of the ambient light the other strands block.
    float occlusion = 0.;
    for(int i=0;i<24;i++){
      vec3 d = curve(t+tau*float(i)/24.)-p;
      float r = dot(d,d);
      occlusion += max(0.,dot(d,n))*inversesqrt(r)/(r+.1);
    }
    relief = exp(-0.28*occlusion);
    normal = orient(n);
    groove = u*156.;
    vec3 q = orient(p);
    gl_Position = vec4(q.x/aspect, q.y, -q.z*.68, 3.93);
  }`;
  const fragment = `#version 300 es
  precision highp float;
  in vec3 normal;
  in float relief;
  in float groove;
  out vec4 color;
  void main(){
    vec3 n = normalize(normal);
    vec3 key = normalize(vec3(-.45,.78,.54));
    float diffuse = clamp(.51+.49*dot(n,key),0.,1.);
    float l = diffuse*relief;
    vec3 violet = mix(vec3(.105,.024,.30),vec3(.435,.19,.94),smoothstep(.0,.52,l));
    violet = mix(violet,vec3(.88,.81,1.),pow(l,3.));
    float rim = pow(1.-abs(n.z),3.);
    violet += vec3(.24,.15,.40)*rim;
    violet += vec3(.23,.21,.28)*pow(max(0.,dot(n,normalize(key+vec3(0,0,1)))),16.)*relief;
    // Anti-aliased etched lines across the tube.
    float width = max(fwidth(groove),.001);
    float d = abs(fract(groove)-.5);
    float line = 1.-smoothstep(.068-.48*width,.068+.48*width,d);
    line *= 1.-smoothstep(.35,1.15,width);
    violet = mix(violet,vec3(.085,.014,.265),line*.79);
    violet += vec3(.082,.075,.106)*sin(6.283185*groove)*(1.-smoothstep(.2,.8,width));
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
    return () => {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(angle, yaw, pitch);
      gl.uniform1f(aspect, canvas.width / canvas.height);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 384 * 65 * 2);
    };
  }

  let draw = renderer();
  if (!draw) return;
  const home = [0.23, -0.24];
  let [yaw, pitch] = home;
  let drag = null, spinning = false, visible = true, frame = 0, lastTime = 0;
  function resize() {
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    draw();
  }
  function tick(now) {
    if (lastTime) yaw += Math.min(now-lastTime, 60)*.00039;
    lastTime = now;
    draw();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    lastTime = 0;
    if (spinning && visible && !document.hidden) frame = requestAnimationFrame(tick);
    const label = spinning ? 'Pause rotation' : 'Animate rotation';
    play.title = label;
    play.setAttribute('aria-label',label);
    figure.classList.toggle('spinning', spinning);
  }
  function stop() {
    spinning = false;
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
    drag = {x:e.clientX, y:e.clientY, yaw, pitch, id:e.pointerId};
  });
  canvas.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    const speed = 5 / canvas.clientWidth;
    yaw = drag.yaw - (e.clientX - drag.x)*speed;
    pitch = drag.pitch + (e.clientY - drag.y)*speed;
    draw();
  });
  canvas.addEventListener('lostpointercapture', () => {drag = null;});
  canvas.addEventListener('keydown', e => {
    if (e.key === 'Home') return restore();
    if (!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    stop();
    if (e.key === 'ArrowLeft') yaw += .16;
    if (e.key === 'ArrowRight') yaw -= .16;
    if (e.key === 'ArrowUp') pitch -= .16;
    if (e.key === 'ArrowDown') pitch += .16;
    draw();
  });
  play.addEventListener('click', () => { spinning = !spinning; sync(); });
  reset.addEventListener('click', restore);
})();
