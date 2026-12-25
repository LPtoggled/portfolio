// All distances are measured in drawing coordinates, independent of screen size.
(() => {
  const plotter = document.querySelector('.plotter');
  const paper = plotter.querySelector('.drawing');
  const signature = paper.querySelector('.initials');
  const path = paper.querySelector('#autograph');
  const sketch = paper.querySelector('.sketch');
  const pen = paper.querySelector('#carriage');
  const undo = plotter.querySelector('.undo');
  const length = path.getTotalLength();
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let frame, stroke, pointer, current, restoreMonogram = false;

  // Use the tangent to each drum for the cable's exit point. The length paid out
  // determines the hub angle, so the two hubs wind independently on curves.
  function reel(side, cx, offset, sign) {
    const cord = paper.querySelector('#' + side + '-cord');
    const hub = paper.querySelector('#' + side + '-hub');
    const cy = 70, radius = 23;
    return ({x, y}) => {
      x += offset;
      y -= 58;
      const dx = x - cx, dy = y - cy;
      const distance = Math.hypot(dx, dy);
      const angle = Math.atan2(dy, dx) + sign * Math.acos(Math.min(1, radius / distance));
      const free = Math.sqrt(Math.max(0, distance * distance - radius * radius));
      cord.setAttribute('x1', cx + radius * Math.cos(angle));
      cord.setAttribute('y1', cy + radius * Math.sin(angle));
      cord.setAttribute('x2', x);
      cord.setAttribute('y2', y);
      hub.setAttribute('transform', 'rotate(' + (angle - sign * free / radius) * 180 / Math.PI + ')');
    };
  }
  const left = reel('left', 74, -29, 1);
  const right = reel('right', 606, 29, -1);
  function position(point) {
    current = point;
    left(point);
    right(point);
    pen.setAttribute('transform', 'translate(' + point.x + ' ' + point.y + ')');
  }
  function stop() {
    cancelAnimationFrame(frame);
    signature.style.strokeDasharray = '';
    signature.style.strokeDashoffset = '';
  }
  function finish() {
    pointer = stroke = null;
    paper.classList.remove('pen-down');
  }
  function clear() {
    stop();
    finish();
    signature.style.display = 'none';
    sketch.replaceChildren();
    undo.disabled = true;
    restoreMonogram = false;
  }
  function replay() {
    clear();
    signature.style.display = '';
    if (motion.matches) {
      position(path.getPointAtLength(length));
      return;
    }
    let start;
    signature.style.strokeDasharray = length + ' ' + length;
    function draw(now) {
      start ??= now;
      const t = Math.min(1, (now - start) / 2150);
      const distance = length * (t - .5 * Math.sin(t * Math.PI * 2) / (Math.PI * 2));
      signature.style.strokeDashoffset = length - distance;
      position(path.getPointAtLength(distance));
      if (t < 1) frame = requestAnimationFrame(draw);
      else stop();
    }
    draw(performance.now());
  }
  function undoStroke() {
    if (undo.disabled) return;
    finish();
    sketch.lastElementChild?.remove();
    const last = sketch.lastElementChild;
    undo.disabled = !last;
    if (last) position(last.getPointAtLength(last.getTotalLength()));
    else if (restoreMonogram) {
      signature.style.display = '';
      position(path.getPointAtLength(length));
    }
  }

  function clamp(x, y) {
    return {x: Math.min(638, Math.max(42, x)), y: Math.min(486, Math.max(132, y))};
  }
  function move(point) {
    if (stroke) {
      const delta = Math.hypot(point.x - current.x, point.y - current.y);
      if (delta < 1) return;
      stroke.setAttribute('d', stroke.getAttribute('d') + 'L' + point.x.toFixed(1) + ' ' + point.y.toFixed(1));
    }
    position(point);
  }
  function begin(point) {
    stop();
    if (signature.style.display !== 'none') {
      signature.style.display = 'none';
      restoreMonogram = true;
    }
    position(point);
    stroke = document.createElementNS(paper.namespaceURI, 'path');
    stroke.setAttribute('d', 'M' + point.x + ' ' + point.y + 'h.01');
    sketch.append(stroke);
    undo.disabled = false;
    paper.classList.add('pen-down');
  }
  function coordinates(e) {
    const local = new DOMPoint(e.clientX, e.clientY).matrixTransform(paper.getScreenCTM().inverse());
    return clamp(local.x, local.y);
  }
  paper.querySelector('.draw-area').addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    pointer = e.pointerId;
    paper.focus({preventScroll:true});
    paper.setPointerCapture(pointer);
    begin(coordinates(e));
  });
  paper.addEventListener('pointermove', e => {
    if (e.pointerId === pointer) move(coordinates(e));
  });
  paper.addEventListener('lostpointercapture', e => {
    if (e.pointerId === pointer) finish();
  });
  paper.addEventListener('keydown', e => {
    if (pointer != null) return;
    if (e.key === ' ') {
      e.preventDefault();
      if (!e.repeat) stroke ? finish() : begin(current);
    } else if (e.key.startsWith('Arrow')) {
      e.preventDefault();
      stop();
      const step = e.shiftKey ? 20 : 6;
      const dx = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft');
      const dy = Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp');
      move(clamp(current.x + dx * step, current.y + dy * step));
    } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      undoStroke();
    }
  });
  paper.addEventListener('blur', finish);
  plotter.querySelector('.replay').addEventListener('click', replay);
  plotter.querySelector('.clear').addEventListener('click', clear);
  undo.addEventListener('click', undoStroke);
  plotter.classList.add('ready');
  replay();
})();
