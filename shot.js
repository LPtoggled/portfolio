// One DECODE shot as a strobe photograph: the same ball at even time steps,
// flying from the shooter into the goal. Drag the goal and the launch angle and
// speed are solved again. Balls are ray-traced per pixel; there are no assets.
(() => {
  const figure = document.querySelector('.shot');
  const canvas = figure.querySelector('canvas');
  const play = figure.querySelector('.spin');
  const reset = figure.querySelector('.reset');
  const readout = figure.querySelector('.solution');
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!gl) return; // The HTML contains a still of the same scene.

  /* ---------- Scene, in metres. Balls are drawn oversized. ---------- */
  const G = 9.81, RADIUS = .265, LIP = 1.22, STEPS = 6, FLIGHT = 9;
  const SHOOTER = [-1.2, .74, 2.05];
  const HOME = [1.33, -1.3];
  const LIMIT = { x: [-.1, 1.5], z: [-2.9, -.75] };
  const CAMERA = [.02, 1.62, 5.6], PITCH = .062, FOCAL = 2.8;

  const common = `#version 300 es
  precision highp float;
  `;
  const projection = `
  uniform float aspect;
  vec4 project(vec3 v){
    return vec4(${FOCAL.toFixed(3)}*v.x/aspect, ${FOCAL.toFixed(3)}*v.y, (-v.z*1.01-.2), -v.z);
  }`;

  const ballVertex = common + projection + `
  uniform vec3 center;
  uniform float radius;
  out vec3 ray;
  void main(){
    vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1)*2.-1.;
    vec3 v = center + vec3(corner*radius*1.3, 0.);
    ray = v;
    gl_Position = project(v);
  }`;
  const ballFragment = common + `
  uniform vec3 center;
  uniform float radius;
  uniform float fade;
  uniform float shade;
  uniform mat3 spin;
  in vec3 ray;
  out vec4 color;
  const float HOLE = .172;
  const float INNER = .9;

  // Closest hole axis. The holes sit in mirrored rings, like the moulded ball.
  void ring(vec3 q, float lon, float lat, float n, float shift, inout vec4 best){
    float a = 6.28318531/n;
    float l = (floor((lon-shift)/a+.5))*a+shift;
    vec3 axis = vec3(cos(lat)*cos(l), sin(lat), cos(lat)*sin(l));
    float d = dot(q,axis);
    if(d > best.w) best = vec4(axis,d);
  }
  vec4 nearest(vec3 q){
    float lon = atan(q.z,q.x);
    vec4 best = vec4(0.,sign(q.y),0.,abs(q.y));
    ring(q,lon, .87,5.,.3,best);
    ring(q,lon,-.87,5.,.3,best);
    ring(q,lon, .29,8.,0.,best);
    ring(q,lon,-.29,8.,.3927,best);
    return best;
  }
  float box(float x, float width){ return exp(-x*x/(width*width)); }

  vec3 plastic(vec3 n, vec3 d, float open){
    vec3 r = reflect(d,n);
    float key = smoothstep(-.55,1.,dot(n,normalize(vec3(-.48,.8,.42))));
    vec3 c = mix(vec3(.10,.018,.29),vec3(.46,.19,.98),key);
    c = mix(c,vec3(.74,.62,1.),pow(key,4.)*.55);
    float sky = dot(r,normalize(vec3(-.42,.82,.40)));
    c += open*vec3(.62,.60,.60)*smoothstep(.86,.985,sky);
    c += open*vec3(.16,.13,.20)*box(sky-.62,.07);
    float bounce = dot(r,normalize(vec3(.62,-.62,.1)));
    c += open*vec3(.26,.10,.46)*smoothstep(.55,.95,bounce);
    c += open*vec3(.26,.20,.42)*pow(1.-max(0.,-dot(n,d)),3.);
    return c;
  }
  // Distance along the ray to the wall of a hole, from a point inside it.
  float bore(vec3 o, vec3 d, vec3 axis){
    vec3 p = o-axis*dot(o,axis), v = d-axis*dot(d,axis);
    float a = max(dot(v,v),1e-6), b = dot(p,v), c = dot(p,p)-HOLE*HOLE;
    return (-b+sqrt(max(0.,b*b-a*c)))/a;
  }
  vec4 trace(vec3 d){
    vec3 o = -center/radius;
    float b = dot(o,d), h = b*b-dot(o,o)+1.;
    if(h < 0.) return vec4(0.);
    float s = sqrt(h);
    vec3 p = o+d*(-b-s);
    vec4 hole = nearest(spin*p);
    vec3 axis = hole.xyz*spin;
    float off = sqrt(max(0.,1.-hole.w*hole.w));
    if(off > HOLE){
      // A small rounded lip catches the light around each hole.
      float lip = 1.-smoothstep(0.,.045,off-HOLE);
      vec3 inward = normalize(axis-p*dot(axis,p)+1e-5);
      return vec4(plastic(normalize(p+inward*lip*.75),d,1.),1.);
    }
    float k = h-1.+INNER*INNER;
    float wall = bore(p,d,axis);
    float enter = k > 0. ? s-sqrt(k) : 9.;
    if(wall < enter){
      vec3 w = p+d*wall;
      vec3 n = -normalize(w-axis*dot(w,axis));
      return vec4(plastic(n,d,.25)*.72,1.);
    }
    vec3 q = p+d*(s+sqrt(k));
    vec4 back = nearest(spin*q/INNER);
    vec3 exit = back.xyz*spin;
    if(INNER*sqrt(max(0.,1.-back.w*back.w)) < HOLE){
      float side = bore(q,d,exit);
      if(side > s-sqrt(k)) return vec4(0.);
      vec3 w = q+d*side;
      return vec4(plastic(-normalize(w-exit*dot(w,exit)),d,0.)*.62,1.);
    }
    vec3 n = -q/INNER;
    float light = .32+.3*max(0.,dot(n,normalize(vec3(.3,-.75,.5))));
    return vec4(plastic(n,d,0.)*light+vec3(.035,.0,.09),1.);
  }
  void main(){
    vec3 x = dFdx(ray), y = dFdy(ray);
    vec4 sum = vec4(0.);
    for(int i=0;i<4;i++){
      vec2 j = vec2((i&1)==0?-.125:.125,(i&2)==0?-.375:.375);
      if(i==1||i==2) j = vec2(j.x*3.,j.y/3.);
      vec4 c = trace(normalize(ray+x*j.x+y*j.y));
      sum += vec4(min(c.rgb,1.)*c.a,c.a);
    }
    color = sum*.25*fade;
    color.rgb *= shade;
  }`;

  const wallVertex = common + projection + `
  uniform mat4 view;
  uniform vec4 frame;      // goal x, z, cos, sin
  in vec3 position;
  in vec3 facing;
  in vec3 local;
  out vec3 normal;
  out vec3 place;
  void main(){
    mat2 m = mat2(frame.z,frame.w,-frame.w,frame.z);
    vec3 p = position, n = facing;
    p.xz = m*p.xz+frame.xy;
    n.xz = m*n.xz;
    normal = n;
    place = local;
    gl_Position = project((view*vec4(p,1.)).xyz);
  }`;
  const wallFragment = common + `
  uniform sampler2D tag;
  uniform float inside;
  in vec3 normal;
  in vec3 place;           // panel uv, and 1 on the face that carries the tag
  out vec4 color;
  void main(){
    float light = .5+.5*dot(normalize(normal),normalize(vec3(-.5,.75,.55)));
    vec3 c = mix(vec3(.44,.37,.66),vec3(.87,.835,.97),light);
    if(inside > .5) c *= mix(vec3(.30,.22,.48),vec3(.93,.91,.97),smoothstep(.55,1.75,place.y));
    if(normal.y > .5) c = vec3(.443,.208,.922);
    if(place.z > .5 && place.y > 1.145) c = vec3(.443,.208,.922);
    if(place.z > .5){
      vec2 uv = (place.xy-vec2(0.,.63))/.82+.5;
      if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){
        // Nearest texels, blended only across the pixel that straddles an edge.
        vec2 at = vec2(uv.x,1.-uv.y)*10., w = fwidth(at);
        vec2 edge = floor(at+.5);
        at = edge+clamp((at-edge)/w,-.5,.5);
        float bit = texture(tag,at/10.).r;
        c = mix(vec3(.05,.035,.09),vec3(.965,.955,.985),bit);
      }
    }
    color = vec4(c,1.);
  }`;

  const shadowVertex = common + projection + `
  uniform mat4 view;
  uniform vec4 spot;       // x, z, size, strength
  out vec2 at;
  void main(){
    at = vec2(gl_VertexID & 1, gl_VertexID >> 1)*2.-1.;
    gl_Position = project((view*vec4(spot.x+at.x*spot.z,0.,spot.y+at.y*spot.z,1.)).xyz);
  }`;
  const shadowFragment = common + `
  uniform vec4 spot;
  uniform float height;
  in vec2 at;
  out vec4 color;
  void main(){
    float a = max(0.,1.-dot(at,at));
    color = vec4(vec3(.075,.03,.16),1.)*(a*a*spot.w*smoothstep(0.,.14,gl_FragCoord.y/height));
  }`;

  function program(vs, fs) {
    const p = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return null;
      gl.attachShader(p, shader);
      gl.deleteShader(shader);
    }
    gl.bindAttribLocation(p, 0, 'position');
    gl.bindAttribLocation(p, 1, 'facing');
    gl.bindAttribLocation(p, 2, 'local');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(p, i);
      u[name] = gl.getUniformLocation(p, name);
    }
    return { p, u };
  }

  /* The goal: an open three-sided bin whose two back walls stand taller. */
  const HALF = .82, DEPTH = .95, BACK = 1.9;
  function goalMesh() {
    const data = [];
    function wall(ax, az, bx, bz, height, tagged) {
      const length = Math.hypot(bx - ax, bz - az), T = .045;
      const dx = (bx - ax) / length, dz = (bz - az) / length;
      const nx = -dz, nz = dx; // outward for the front wall (towards +z)
      const c = (s, y, o) => [
        ax + dx * s * length + nx * o * T, y, az + dz * s * length + nz * o * T
      ];
      const face = (points, n, tag) => {
        for (const i of [0, 1, 2, 0, 2, 3]) {
          const [s, y, o] = points[i];
          data.push(...c(s, y, o), ...n, (s - .5) * length, y, tag);
        }
      };
      face([[0, 0, 1], [1, 0, 1], [1, height, 1], [0, height, 1]], [nx, 0, nz], tagged ? 1 : 0);
      face([[0, 0, 0], [1, 0, 0], [1, height, 0], [0, height, 0]], [-nx, 0, -nz], 0);
      face([[0, height, 0], [1, height, 0], [1, height, 1], [0, height, 1]], [0, 1, 0], 0);
      face([[0, 0, 0], [0, 0, 1], [0, height, 1], [0, height, 0]], [-dx, 0, -dz], 0);
      face([[1, 0, 0], [1, 0, 1], [1, height, 1], [1, height, 0]], [dx, 0, dz], 0);
    }
    wall(-HALF, DEPTH / 2, HALF, DEPTH / 2, LIP, true);
    wall(-HALF, DEPTH / 2, 0, -DEPTH / 2, BACK, false);
    wall(0, -DEPTH / 2, HALF, DEPTH / 2, BACK, false);
    return new Float32Array(data);
  }

  // AprilTag 36h11 #24, the one on the red goal that the robot's camera reads.
  const TAG = [
    '1111111111', '1000000001', '1010100001', '1010110001', '1010101001',
    '1011110001', '1010001001', '1001110001', '1000000001', '1111111111'
  ];

  let ball, wall, shadow, vao, empty;
  function build() {
    ball = program(ballVertex, ballFragment);
    wall = program(wallVertex, wallFragment);
    shadow = program(shadowVertex, shadowFragment);
    if (!ball || !wall || !shadow) return false;
    empty = gl.createVertexArray();
    vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, goalMesh(), gl.STATIC_DRAW);
    for (let i = 0; i < 3; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12);
    }
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 10, 10, 0, gl.RED, gl.UNSIGNED_BYTE,
      new Uint8Array([...TAG.join('')].map(bit => bit * 255)));
    for (const name of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, name, gl.LINEAR);
    for (const name of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, name, gl.CLAMP_TO_EDGE);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return true;
  }

  const cp = Math.cos(PITCH), sp = Math.sin(PITCH);
  function toView([x, y, z]) {
    x -= CAMERA[0]; y -= CAMERA[1]; z -= CAMERA[2];
    return [x, y * cp - z * sp, y * sp + z * cp];
  }
  const view = (() => {
    const o = toView([0, 0, 0]);
    return new Float32Array([1, 0, 0, 0, 0, cp, sp, 0, 0, -sp, cp, 0, ...o, 1]);
  })();

  /* ---------- The solver ---------- */
  // Aim about 9 degrees above the minimum-speed angle so the ball drops in.
  function solve([gx, gz]) {
    const dx = gx - SHOOTER[0], dz = gz - SHOOTER[2];
    const distance = Math.hypot(dx, dz), rise = LIP + RADIUS * .4 - SHOOTER[1];
    const angle = Math.PI / 4 + Math.atan2(rise, distance) / 2 + .15;
    const speed = Math.sqrt(G * distance * distance /
      (2 * Math.cos(angle) ** 2 * (distance * Math.tan(angle) - rise)));
    const up = speed * Math.sin(angle), along = speed * Math.cos(angle);
    const drop = rise - RADIUS * 3;
    const end = (up + Math.sqrt(up * up - 2 * G * drop)) / G;
    return { angle, speed, up, along, distance, ux: dx / distance, uz: dz / distance, end };
  }
  function ballAt(s, t) {
    const d = Math.min(s.along * t, s.distance);
    return [SHOOTER[0] + s.ux * d, SHOOTER[1] + s.up * t - G * t * t / 2, SHOOTER[2] + s.uz * d];
  }
  // Backspin about the axis square to the flight, after a tilt unique to each ball.
  function rotation(s, t, id) {
    const spin = 8.5 * t + id * 2.4, tilt = id * 1.7 + .5;
    const c = Math.cos(spin), n = Math.sin(spin), a = -s.uz, b = s.ux, k = 1 - c;
    const m = [a * a * k + c, -b * n, a * b * k, b * n, c, -a * n, a * b * k, a * n, b * b * k + c];
    const p = Math.cos(tilt), q = Math.sin(tilt), out = new Float32Array(9);
    for (let i = 0; i < 3; i++) { // columns of tilt * spin
      const x = m[i], y = m[i + 3], z = m[i + 6];
      out[i * 3] = p * x - q * y;
      out[i * 3 + 1] = q * x + p * y;
      out[i * 3 + 2] = z;
    }
    // The shader works in view space, so undo the camera pitch first.
    for (let i = 0; i < 3; i++) {
      const y = out[3 + i], z = out[6 + i];
      out[3 + i] = y * cp - z * sp;
      out[6 + i] = y * sp + z * cp;
    }
    return out;
  }

  let goal = [...HOME], target = [...HOME], velocity = [0, 0], clock = .52;
  function draw() {
    const aspect = canvas.width / canvas.height;
    const s = solve(goal);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    const phase = clock - Math.floor(clock), first = Math.floor(clock);
    const balls = [];
    for (let i = 0; i < STEPS; i++) {
      const u = (i + phase) / STEPS, t = u * s.end, p = ballAt(s, t);
      const grow = Math.min(1, (i + phase) / .55);
      const sunk = Math.max(0, LIP - p[1]) / (RADIUS * 2.6) * (u > .5);
      balls.push({
        p, inGoal: u > .5 && s.along * t > s.distance - DEPTH / 2,
        size: RADIUS * (1 - (1 - grow) ** 3), fade: Math.min(1, grow * 1.5),
        shade: 1 - Math.min(.9, sunk * 1.1), spin: rotation(s, t, first - i)
      });
    }

    // Soft contact shadows place the arc above an unseen floor.
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(shadow.p);
    gl.bindVertexArray(empty);
    gl.uniform1f(shadow.u.aspect, aspect);
    gl.uniformMatrix4fv(shadow.u.view, false, view);
    gl.uniform1f(shadow.u.height, canvas.height);
    const spot = (x, z, size, strength) => {
      gl.uniform4f(shadow.u.spot, x, z, size, strength);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    spot(goal[0], goal[1], 1.5, .42);
    for (const { p, inGoal, size, fade } of balls) {
      if (!inGoal) spot(p[0], p[2], size * (1.15 + p[1] * .45), fade * .4 / (1 + p[1] * .9));
    }

    const yaw = Math.atan2(-s.ux, -s.uz) * .55;
    const walls = (start, count, inside) => {
      gl.enable(gl.DEPTH_TEST);
      gl.useProgram(wall.p);
      gl.bindVertexArray(vao);
      gl.uniform1f(wall.u.aspect, aspect);
      gl.uniform1f(wall.u.inside, inside);
      gl.uniformMatrix4fv(wall.u.view, false, view);
      gl.uniform4f(wall.u.frame, goal[0], goal[1], Math.cos(yaw), -Math.sin(yaw));
      gl.drawArrays(gl.TRIANGLES, start, count);
      gl.disable(gl.DEPTH_TEST);
    };
    const sphere = b => {
      gl.useProgram(ball.p);
      gl.bindVertexArray(empty);
      gl.uniform1f(ball.u.aspect, aspect);
      gl.uniform3fv(ball.u.center, toView(b.p));
      gl.uniform1f(ball.u.radius, b.size);
      gl.uniform1f(ball.u.fade, b.fade);
      gl.uniform1f(ball.u.shade, b.shade);
      gl.uniformMatrix3fv(ball.u.spin, false, b.spin);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    // Far to near: back walls, balls in the goal, front wall, the rest of the arc.
    balls.reverse();
    walls(30, 60, 1);
    balls.filter(b => b.inGoal).forEach(sphere);
    walls(0, 30, 0);
    balls.filter(b => !b.inGoal && b.size > .001).forEach(sphere);

    const text = Math.round(s.angle * 180 / Math.PI) + '° at ' + s.speed.toFixed(1) + ' m/s';
    if (readout.textContent !== text) readout.textContent = text;
  }

  /* ---------- Motion and input ---------- */
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let playing = !still, visible = true, frame = 0, last = 0, drag = null;
  function tick(now) {
    const dt = last ? Math.min(now - last, 40) / 1000 : 0;
    last = now;
    if (playing) clock += dt * STEPS / FLIGHT;
    let moving = false;
    for (let i = 0; i < 2; i++) {
      if (still) { goal[i] = target[i]; continue; }
      velocity[i] += ((target[i] - goal[i]) * 190 - velocity[i] * 19) * dt;
      goal[i] += velocity[i] * dt;
      if (Math.abs(target[i] - goal[i]) + Math.abs(velocity[i]) > .001) moving = true;
    }
    draw();
    frame = (playing || moving || drag) && visible && !document.hidden ? requestAnimationFrame(tick) : 0;
    if (!frame) last = 0;
  }
  function wake() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function sync() {
    const label = playing ? 'Pause' : 'Play';
    play.title = label;
    play.setAttribute('aria-label', label + ' the shot');
    figure.classList.toggle('spinning', playing);
    wake();
  }
  function aim(x, z) {
    target = [
      Math.max(LIMIT.x[0], Math.min(LIMIT.x[1], x)),
      Math.max(LIMIT.z[0], Math.min(LIMIT.z[1], z))
    ];
    wake();
  }
  function resize() {
    const scale = Math.max(1.5, Math.min(devicePixelRatio, 2));
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
    draw();
  }

  if (!build()) return;
  figure.classList.add('interactive');
  canvas.tabIndex = 0;
  resize();
  sync();
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake(); }).observe(canvas);
  document.addEventListener('visibilitychange', wake);

  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    cancelAnimationFrame(frame);
    frame = -1; // keep the loop asleep until the context returns
    figure.classList.remove('interactive');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    if (!build()) return;
    frame = 0;
    figure.classList.add('interactive');
    resize();
    wake();
  });
  canvas.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, from: [...target] };
  });
  canvas.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    // Pixels to metres at the depth of the goal, so it stays under the pointer.
    const metre = 2 * (CAMERA[2] - drag.from[1]) / FOCAL / canvas.clientHeight;
    aim(drag.from[0] + (e.clientX - drag.x) * metre, drag.from[1] + (e.clientY - drag.y) * metre * 2.6);
  });
  canvas.addEventListener('lostpointercapture', () => { drag = null; });
  canvas.addEventListener('keydown', e => {
    const step = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, -.2], ArrowDown: [0, .2] }[e.key];
    if (e.key === 'Home') aim(...HOME);
    else if (step) aim(target[0] + step[0], target[1] + step[1]);
    else return;
    e.preventDefault();
  });
  play.addEventListener('click', () => { playing = !playing; sync(); });
  reset.addEventListener('click', () => aim(...HOME));
})();
