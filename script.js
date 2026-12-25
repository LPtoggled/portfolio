(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Theme toggle */
  var themeBtn = document.getElementById('theme');
  function currentTheme() {
    if (root.dataset.theme) return root.dataset.theme;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function labelTheme() {
    themeBtn.setAttribute('aria-label', currentTheme() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }
  labelTheme();
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function syncMeta() { themeMeta.setAttribute('content', currentTheme() === 'dark' ? '#17151d' : '#f9f8fc'); }
  syncMeta();
  themeBtn.addEventListener('click', function () {
    if (root.classList.contains('vt-theme')) return;
    var next = currentTheme() === 'dark' ? 'light' : 'dark';
    function apply() {
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) {}
      labelTheme();
      syncMeta();
    }
    if (reduce) { apply(); return; }
    if (document.startViewTransition) {
      // Grow the new theme out of the toggle as a circle
      var r = themeBtn.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      var radius = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
      root.style.setProperty('--tx', cx + 'px');
      root.style.setProperty('--ty', cy + 'px');
      root.style.setProperty('--tr', radius + 'px');
      root.classList.add('vt-theme');
      var vt = document.startViewTransition(apply);
      function clear() { root.classList.remove('vt-theme'); }
      vt.finished.then(clear, clear);
    } else {
      root.classList.add('theme-fade');
      apply();
      setTimeout(function () { root.classList.remove('theme-fade'); }, 500);
    }
  });

  // Both strokes, the moving dot and the section links use the same path
  // length in rendered pixels. No viewBox or non-scaling dash conversion.
  const sidebar = document.querySelector('.auto');
  const track = document.getElementById('auto-path');
  const progressPath = document.getElementById('auto-done');
  const dot = document.getElementById('progress-dot');
  const links = [...sidebar.querySelectorAll('[data-stop]')];
  let stops = [], length = 0, maxScroll = 0, queued = false;

  function layoutStops() {
    const {width, height} = sidebar.getBoundingClientRect();
    if (!width || !height) {
      stops = [];
      return;
    }
    const x = width / 2;
    const y = t => 8 + (height - 16) * t;
    const curve = [
      'M', x, 8,
      'C', 5, y(.14), width - 5, y(.28), x, y(.42),
      'S', 5, y(.69), x, y(.79),
      'S', width - 5, y(.94), x, height - 8
    ].join(' ');
    track.setAttribute('d', curve);
    progressPath.setAttribute('d', curve);
    length = track.getTotalLength();
    progressPath.style.strokeDasharray = length + ' ' + length;
    maxScroll = Math.max(1, root.scrollHeight - innerHeight);
    const padding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    stops = links.map(link => {
      const section = document.getElementById(link.dataset.stop);
      const start = section.getBoundingClientRect().top + scrollY - padding;
      const fraction = Math.max(0, Math.min(1, start / maxScroll));
      const distance = length * fraction;
      const point = track.getPointAtLength(distance);
      link.parentElement.style.left = point.x + 'px';
      link.parentElement.style.top = point.y + 'px';
      return {link, distance};
    });
    updateProgress();
  }

  function updateProgress() {
    queued = false;
    if (!stops.length) return;
    const distance = length * Math.max(0, Math.min(1, scrollY / maxScroll));
    const point = track.getPointAtLength(distance);
    dot.setAttribute('cx', point.x);
    dot.setAttribute('cy', point.y);
    progressPath.style.strokeDashoffset = length - distance;
    let current = 0;
    stops.forEach(({distance: stop}, i) => {
      if (distance + .5 >= stop) current = i;
    });
    stops.forEach(({link, distance: stop}, i) => {
      link.classList.toggle('passed', i <= current);
      link.classList.toggle('coincident', Math.abs(distance - stop) < 14);
      if (i === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  window.addEventListener('scroll', () => {
    if (queued || !stops.length) return;
    queued = true;
    requestAnimationFrame(updateProgress);
  }, {passive:true});
  window.addEventListener('resize', layoutStops);
  window.addEventListener('load', layoutStops);
  if ('ResizeObserver' in window) new ResizeObserver(layoutStops).observe(document.body);
  layoutStops();

  /* Copy email */
  var copy = document.getElementById('copy');
  copy.addEventListener('click', function () {
    navigator.clipboard.writeText(copy.dataset.email).then(function () {
      var t = copy.querySelector('.copy-t');
      t.textContent = 'Copied';
      copy.setAttribute('data-done', '');
      setTimeout(function () { t.textContent = 'Copy email'; copy.removeAttribute('data-done'); }, 2000);
    }, function () { location.href = 'mailto:' + copy.dataset.email; });
  });

  /* Local time in Waterloo */
  var clock = document.getElementById('clock');
  var fmt = new Intl.DateTimeFormat('en-CA', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Toronto' });
  function tickClock() { clock.textContent = fmt.format(new Date()); }
  tickClock();
  setInterval(tickClock, 30000);

  /* Robot version switcher */
  var versions = {
    v1: { src: 'image/ftc-v1.webp', alt: "FTC 19498's DECODE robot, version 1", w: 1600, h: 900 },
    v2: { src: 'image/ftc-v2.webp', alt: "FTC 19498's DECODE competition robot, version 2", w: 1600, h: 878 }
  };
  var ftcImg = document.getElementById('ftc-img');
  let swapTimer;
  document.querySelectorAll('.versions button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var v = versions[btn.dataset.v];
      if (btn.parentNode.dataset.v === btn.dataset.v) return;
      btn.parentNode.dataset.v = btn.dataset.v;
      clearTimeout(swapTimer);
      function swap() { ftcImg.src = v.src; ftcImg.alt = v.alt; ftcImg.width = v.w; ftcImg.height = v.h; ftcImg.classList.remove('swap'); ftcImg.dispatchEvent(new Event('versionchange')); }
      if (reduce) swap();
      else { ftcImg.classList.add('swap'); swapTimer = setTimeout(swap, 180); }
      document.querySelectorAll('.versions button').forEach(function (b) {
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
    });
  });
  new Image().src = versions.v1.src;

  /* Build log dialog */
  document.querySelectorAll('[data-open]').forEach(function (btn) {
    var dlg = document.getElementById(btn.dataset.open);
    btn.addEventListener('click', function () { dlg.showModal(); });
    function shut() {
      if (reduce) { dlg.close(); return; }
      dlg.classList.add('closing');
      setTimeout(function () { dlg.classList.remove('closing'); dlg.close(); }, 190);
    }
    dlg.addEventListener('click', function (e) { if (e.target === dlg) shut(); });
    dlg.querySelector('[data-close]').addEventListener('click', shut);
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); shut(); });
  });

  /* ---------- Project pages that grow out of their cards ---------- */
  function icon(name) { return '<svg class="ic" width="18" height="18" aria-hidden="true"><use href="#i-' + name + '"/></svg>'; }
  var detail = document.getElementById('detail');
  var dImg = detail.querySelector('.detail-img');
  var dBody = detail.querySelector('.detail-body');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.project, .builds > li:not(.earlier)'));
  var openCard = null, busy = false;

  function cardTitle(card) {
    var h = card.querySelector('h3').cloneNode(true);
    h.querySelectorAll('.tag').forEach(function (t) { t.remove(); });
    return h.textContent.trim();
  }

  cards.forEach(function (card, i) {
    var title = cardTitle(card);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'more';
    btn.innerHTML = icon('expand') + '<span>Details</span>';
    btn.setAttribute('aria-label', 'Details for ' + title);
    btn.addEventListener('click', function () { openDetail(i); });
    var host = card.querySelector('.project-text') || (card.matches('.project') ? card : card.querySelector('div'));
    (host.querySelector('.links') || host).appendChild(btn);
    var img = card.querySelector('img');
    if (img && !img.closest("[hidden]")) {
      img.classList.add('zoomable');
      img.addEventListener('click', function () { openDetail(i); });
    }
  });

  function fill(card) {
    dBody.innerHTML = '';
    var next = cards[(cards.indexOf(card) + 1) % cards.length];
    document.getElementById('next-project').textContent = 'Next project · ' + cardTitle(next) + ' →';
    var src = card.querySelector('.project-text') || (card.matches('.project') ? card : card.querySelector('div'));
    Array.prototype.forEach.call(src.children, function (el) {
      if (el.matches('img, .more, .browser')) return;
      var copyEl = el.cloneNode(true);
      if (el.tagName === 'H3') {
        copyEl = document.createElement('h2');
        copyEl.id = 'detail-title';
        copyEl.innerHTML = el.innerHTML;
      }
      copyEl.querySelectorAll('.more').forEach(function (btn) { btn.remove(); });
      dBody.appendChild(copyEl);
    });
  }

  // The card's photo morphs into the panel with a View Transition, which the browser
  // draws above everything, so nothing clips or stretches mid-flight.
  function morph(update, after, fallback) {
    if (reduce || !document.startViewTransition) {
      update();
      if (!reduce && fallback) fallback();
      if (after) after();
      return;
    }
    busy = true;
    root.classList.add('vt-detail');
    var ended = false;
    function finish() {
      if (ended) return;
      ended = true;
      clearTimeout(cap);
      root.classList.remove('vt-detail');
      busy = false;
      if (after) after();
      if (closeQueued) { closeQueued = false; closeDetail(); }
    }
    var cap = setTimeout(finish, 1500);
    var vt = document.startViewTransition(update);
    vt.finished.then(finish, finish);
  }

  var closeQueued = false;
  function setProject(card) {
    openCard = card;
    fill(card);
    var img = card.querySelector('img');
    detail.classList.toggle('no-img', !img);
    if (!img) return null;
    dImg.src = img.currentSrc || img.src;
    dImg.alt = img.alt || cardTitle(card);
    dImg.style.aspectRatio = img.getAttribute('width') + ' / ' + img.getAttribute('height');
    dImg.classList.toggle('contain', img.classList.contains('contain'));
    // Only morph a visible thumbnail. Demos keep their full screenshots in reserve.
    var rect = img.getBoundingClientRect();
    return rect.height && rect.bottom > 0 && rect.top < innerHeight ? img : null;
  }

  function openDetail(i) {
    if (busy || detail.open) return;
    var img = setProject(cards[i]);
    if (img) img.style.viewTransitionName = 'proj-img';
    morph(function () {
      if (img) {
        img.style.viewTransitionName = '';
        img.style.visibility = 'hidden';
        dImg.style.viewTransitionName = 'proj-img';
      }
      detail.style.viewTransitionName = 'proj-panel';
      detail.showModal();
      detail.scrollTop = 0;
      root.classList.add('modal-open');
    }, function () {
      dImg.style.viewTransitionName = '';
      detail.style.viewTransitionName = '';
    }, function () {
      detail.animate([{ opacity: 0, transform: 'translateY(24px) scale(0.97)' }, { opacity: 1, transform: 'none' }],
        { duration: 420, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' });
      detail.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, pseudoElement: '::backdrop' });
    });
  }

  function closeDetail() {
    if (!detail.open) return;
    if (busy) { closeQueued = true; return; }
    var img = openCard && openCard.querySelector('img');
    if (img && img.style.visibility !== 'hidden') img = null;
    function shut() {
      dImg.style.viewTransitionName = '';
      detail.style.viewTransitionName = '';
      detail.close();
      root.classList.remove('modal-open');
      if (img) {
        img.style.visibility = '';
        img.style.viewTransitionName = 'proj-img';
      }
    }
    if (!reduce && !document.startViewTransition) {
      // Fallback: shrink and fade, then close
      busy = true;
      var an = detail.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(12px) scale(0.98)' }],
        { duration: 200, easing: 'ease-in', fill: 'forwards' });
      detail.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, pseudoElement: '::backdrop', fill: 'forwards' });
      setTimeout(function () {
        shut();
        if (img) img.style.viewTransitionName = '';
        detail.getAnimations({ subtree: true }).forEach(function (x) { x.cancel(); });
        an.cancel();
        busy = false;
      }, 210);
      return;
    }
    if (img) dImg.style.viewTransitionName = 'proj-img';
    detail.style.viewTransitionName = 'proj-panel';
    morph(shut, function () { if (img) img.style.viewTransitionName = ''; });
  }
  document.getElementById('next-project').addEventListener('click', function () {
    if (busy || !openCard) return;
    var index = (cards.indexOf(openCard) + 1) % cards.length;
    var previous = openCard.querySelector('img');
    if (previous) previous.style.visibility = '';
    var img = setProject(cards[index]);
    if (img) img.style.visibility = 'hidden';
    detail.scrollTop = 0;
    detail.querySelector('[data-detail-close]').focus({preventScroll:true});
    if (!reduce) {
      [dBody, dImg].forEach(function(el) {
        el.animate([{opacity:0,transform:'translateX(16px)'},{opacity:1,transform:'none'}],
          {duration:280, easing:'cubic-bezier(.25,1,.35,1)'});
      });
    }
  });
  detail.querySelector('[data-detail-close]').addEventListener('click', closeDetail);
  detail.addEventListener('click', function (e) { if (e.target === detail) closeDetail(); });
  detail.addEventListener('cancel', function (e) { e.preventDefault(); closeDetail(); });

  /* ---------- Command menu (Ctrl+K, Cmd+K or /) ---------- */
  var cmdk = document.getElementById('cmdk');
  var cInput = document.getElementById('cmdk-input');
  var cList = document.getElementById('cmdk-list');
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  document.querySelector('.cmdk-key').textContent = isMac ? '⌘K' : 'Ctrl K';

  function go(id) { return function () { document.getElementById(id).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }; }
  function visit(url) { return function () { window.open(url, '_blank', 'noopener'); }; }
  var commands = [
    { g: 'Demos', icon: 'play', label: 'Drive the swerve chassis', run: go('swerve'), k: 'wheels steering demo motors' },
    { g: 'Demos', icon: 'play', label: 'Solve the Saitu puzzle', run: go('saitu'), k: 'slope math game' },
    { g: 'Demos', icon: 'play', label: 'Plan dinners in WeekFare', run: go('weekfare'), k: 'recipes' },
    { g: 'Demos', icon: 'play', label: 'Explore Treasury yields', run: go('treasury'), k: 'chart rates' },
    { g: 'Demos', icon: 'play', label: 'Sketch a Lissajous curve', run: function(){document.querySelector('[data-sketch]').click();}, k: 'lab' },
    { g: 'Sections', icon: 'hash', label: 'FTC DECODE', run: go('match'), k: 'FTC 323' },
    { g: 'Sections', icon: 'hash', label: 'Selected work', run: go('work'), k: 'projects' },
    { g: 'Sections', icon: 'hash', label: 'About', run: go('about'), k: 'toolbox record skills' },
    { g: 'Sections', icon: 'hash', label: 'Contact', run: go('contact'), k: 'email socials' },
    { g: 'Projects', icon: 'book', label: 'FTC DECODE robot build log', run: function () { document.getElementById('log-ftc').showModal(); }, k: 'robot first tech challenge' }
  ];
  cards.forEach(function (card, i) {
    commands.push({ g: 'Projects', icon: 'expand', label: cardTitle(card), k: card.textContent,
      run: function () {
        card.scrollIntoView({ block: 'center', behavior: 'instant' });
        requestAnimationFrame(function () { openDetail(i); });
      } });
  });
  commands.push(
    { g: 'Actions', icon: 'copy', label: 'Copy email address', run: function () { copy.click(); }, k: 'mail contact' },
    { g: 'Actions', icon: 'mail', label: 'Write me an email', run: function () { location.href = 'mailto:' + copy.dataset.email; }, k: 'contact' },
    { g: 'Actions', icon: 'moon', label: function () { return currentTheme() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'; }, run: function () { themeBtn.click(); }, k: 'theme dark light' },
    { g: 'Links', icon: 'play', label: 'Watch the record match', run: visit('https://www.youtube.com/watch?v=2yqwUCPhk14'), k: 'youtube video' },
    { g: 'Links', icon: 'github', label: 'GitHub', run: visit('https://github.com/lptoggled'), k: 'code' },
    { g: 'Links', icon: 'github', label: 'Robot code on GitHub', run: visit('https://github.com/LPtoggled/FTC-19498-DECODE'), k: 'ftc java' },
    { g: 'Links', icon: 'linkedin', label: 'LinkedIn', run: visit('https://www.linkedin.com/in/jerry-wong-251589347/'), k: 'resume' },
    { g: 'Links', icon: 'out', label: 'Open WeekFare', run: visit('https://weekfare.vercel.app/'), k: 'meal planner app' },
    { g: 'Links', icon: 'out', label: 'Try Saitu', run: visit(document.querySelector('#saitu a').href), k: 'math lessons puzzles skill tree contests competitions past papers' },
    { g: 'Links', icon: 'pad', label: 'ARISE simulator on itch.io', run: visit('https://iabai.itch.io/arise-sim'), k: 'fll lego unity' },
    { g: 'Links', icon: 'pad', label: 'itch.io games', run: visit('https://lptoggled.itch.io/'), k: 'unity game jam' },
    { g: 'Links', icon: 'twitter', label: 'X (Twitter)', run: visit('https://x.com/j444wong'), k: 'social j444wong twitter' }
  );

  var shown = [], active = 0;
  function labelOf(c) { return typeof c.label === 'function' ? c.label() : c.label; }
  function esc(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function score(c, q) {
    if (!q) return 1;
    var label = labelOf(c).toLowerCase(), hay = (label + ' ' + c.g + ' ' + (c.k || '')).toLowerCase();
    if (label.indexOf(q) === 0) return 4;
    if (label.indexOf(q) > -1) return 3;
    if (q.split(/\s+/).every(function (w) { return hay.indexOf(w) > -1; })) return 2;
    var j = 0;
    for (var n = 0; n < label.length && j < q.length; n++) if (label[n] === q[j]) j++;
    return j === q.length ? 1 : 0;
  }
  function renderList() {
    var q = cInput.value.trim().toLowerCase();
    shown = commands.map(function (c, i) { return { c: c, s: score(c, q), i: i }; })
      .filter(function (x) { return x.s > 0; })
      .sort(function (a, b) { return q ? b.s - a.s || a.i - b.i : a.i - b.i; })
      .map(function (x) { return x.c; });
    var html = '', last = null;
    shown.forEach(function (c, i) {
      if (!q && c.g !== last) { html += '<li class="cmdk-group" role="presentation">' + c.g + '</li>'; last = c.g; }
      html += '<li class="cmdk-item" role="option" id="cmdk-' + i + '" data-i="' + i + '">' + icon(c.icon) +
        '<span>' + esc(labelOf(c)) + '</span>' + (q ? '<small>' + c.g + '</small>' : '') + '</li>';
    });
    if (!shown.length) html = '<li class="cmdk-empty" role="presentation">Nothing matches “' + esc(q) + '”. Try a project name, “email” or “theme”.</li>';
    cList.innerHTML = html;
    setActive(0);
  }
  function setActive(i) {
    if (!shown.length) { cInput.removeAttribute('aria-activedescendant'); return; }
    active = (i + shown.length) % shown.length;
    cList.querySelectorAll('.cmdk-item').forEach(function (el) {
      var on = +el.dataset.i === active;
      el.classList.toggle('on', on);
      el.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on) el.scrollIntoView({ block: 'nearest' });
    });
    cInput.setAttribute('aria-activedescendant', 'cmdk-' + active);
  }
  function runCmd(i) {
    var c = shown[i];
    if (!c) return;
    cmdk.close();
    root.classList.remove('modal-open');
    c.run();
  }
  function openCmdk() {
    if (cmdk.open) return;
    if (busy) return;
    var sketch = document.getElementById('sketch');
    if (sketch.open) sketch.close();
    var log = document.getElementById('log-ftc');
    if (log.open) log.close();
    if (detail.open) {
      detail.close();
      if (openCard && openCard.querySelector('img')) openCard.querySelector('img').style.visibility = '';
    }
    cInput.value = '';
    renderList();
    cmdk.showModal();
    root.classList.add('modal-open');
    cInput.focus();
  }
  function closeCmdk() {
    if (!cmdk.open) return;
    function done() { cmdk.classList.remove('closing'); cmdk.close(); root.classList.remove('modal-open'); }
    if (reduce) { done(); return; }
    cmdk.classList.add('closing');
    setTimeout(done, 150);
  }
  cInput.addEventListener('input', renderList);
  cInput.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); runCmd(active); }
  });
  cList.addEventListener('mousemove', function (e) {
    var li = e.target.closest('.cmdk-item');
    if (li && +li.dataset.i !== active) setActive(+li.dataset.i);
  });
  cList.addEventListener('click', function (e) {
    var li = e.target.closest('.cmdk-item');
    if (li) runCmd(+li.dataset.i);
  });
  cmdk.addEventListener('click', function (e) { if (e.target === cmdk) closeCmdk(); });
  cmdk.addEventListener('cancel', function (e) { e.preventDefault(); closeCmdk(); });
  document.getElementById('cmdk-open').addEventListener('click', openCmdk);
  document.addEventListener('keydown', function (e) {
    var el = document.activeElement;
    var typing = el && (/INPUT|TEXTAREA|SELECT/.test(el.tagName) || el.isContentEditable);
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      if (cmdk.open) closeCmdk(); else openCmdk();
    } else if (e.key === '/' && !typing && !cmdk.open) {
      e.preventDefault();
      openCmdk();
    }
  });
})();
