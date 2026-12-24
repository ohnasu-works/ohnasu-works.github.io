/* Oh!nasu Works — トップページの動き
   1 メニュー  2 話すキャラ  3 学習ゲームの切りかえと問題  4 ミニゲームの列  5 動くデモ  6 そのほか */
(function () {
  var S = JSON.parse(document.getElementById('str').textContent);
  var root = document.documentElement;
  var $ = function (s, p) { return (p || document).querySelector(s); };
  var $$ = function (s, p) { return Array.prototype.slice.call((p || document).querySelectorAll(s)); };
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var stopped = calm.matches;
  var seen = new Map();                       /* 画面に見えているものだけ動かす */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { seen.set(e.target, e.isIntersecting); if (e.target.classList.contains('scene')) e.target.classList.toggle('run', e.isIntersecting); });
  }, { threshold: .15 });
  function watch(el) { seen.set(el, false); io.observe(el); return function () { return seen.get(el) && !stopped && !document.hidden; }; }

  /* 期限のある表示は、次の日（日本時間）から自動で消す */
  $$('[data-until]').forEach(function (el) { if (Date.now() > Date.parse(el.dataset.until + 'T23:59:59+09:00')) el.hidden = true; });

  /* ---------- 1 メニュー ---------- */
  var mb = $('.menu-b'), menu = $('#menu');
  function setMenu(open) { menu.hidden = !open; mb.setAttribute('aria-expanded', open); mb.textContent = open ? S.close : S.menu; document.body.style.overflow = open ? 'hidden' : ''; }
  mb.addEventListener('click', function () { setMenu(menu.hidden); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); mb.focus(); } });
  window.matchMedia('(min-width: 961px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });

  /* ---------- 2 話すキャラ ---------- */
  var cast = $('.cast'), chs = $$('.ch', cast), castOn = watch(cast), talkT, last = -1, touched = 0;
  function talk(ch) {
    clearTimeout(talkT);
    chs.forEach(function (c) { if (c !== ch) c.classList.remove('talk', 'hop'); });
    var say = $('.say', ch), r = ch.getBoundingClientRect(), mid = r.left + r.width / 2, half = say.offsetWidth / 2 + 12;
    var l = mid - half < 0, rr = mid + half > root.clientWidth;
    say.classList.toggle('at-l', l); say.classList.toggle('at-r', rr);
    say.style.left = l ? Math.max(0, 12 - r.left) + 'px' : ''; say.style.right = rr ? Math.max(0, r.right - root.clientWidth + 12) + 'px' : '';
    ch.classList.remove('hop'); void ch.offsetWidth; ch.classList.add('hop', 'talk');
    talkT = setTimeout(function () { ch.classList.remove('talk', 'hop'); }, 2300);
  }
  chs.forEach(function (c) { c.addEventListener('click', function () { touched = Date.now(); talk(c); }); });
  setInterval(function () {
    if (!castOn() || Date.now() - touched < 6000) return;
    var l = chs.filter(function (c) { return c.offsetParent; }), n;
    do { n = Math.floor(Math.random() * l.length); } while (n === last && l.length > 1);
    last = n; talk(l[n]);
  }, 3400);

  /* ---------- 3 学習ゲーム ---------- */
  var learn = $('#learn'), stage = $('.stage'), tabs = $$('.tabs [role=tab]'), pans = $$('.pan'), stageOn = watch(stage);
  var cur = 0, prog = 0, hold = false, SPAN = 11000;
  function show(i, focus) {
    cur = (i + tabs.length) % tabs.length; prog = 0;
    tabs.forEach(function (t, k) { var on = k === cur; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; t.style.setProperty('--p', 0); });
    pans.forEach(function (p, k) { p.classList.toggle('is-on', k === cur); p.inert = k !== cur; });
    learn.style.setProperty('--c', tabs[cur].dataset.c);
    quizzes[cur].start();
    if (focus) tabs[cur].focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { hold = true; show(i); t.style.setProperty('--p', 1); });
    t.addEventListener('keydown', function (e) { var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); hold = true; show(cur + d, true); } });
  });

  function Quiz(box, color) {
    var data = JSON.parse(box.dataset.quiz), see = $('.q-see', box), opts = $('.q-opts', box), n = -1, mine = false, t = [], me = this;
    box.style.setProperty('--pc', color);
    function later(f, ms) { t.push(setTimeout(f, ms)); }
    function clear() { t.forEach(clearTimeout); t = []; }
    function next() {
      clear(); n = (n + 1) % data.items.length;
      var it = data.items[n], ans;
      see.className = 'q-see'; see.textContent = '';
      if (data.kind === 'img') {
        var im = new Image(); im.src = it[0]; im.alt = ''; see.append(im);
        ans = { 'プリン': 'pudding', 'ハムスター': 'hamster', '手紙': 'letter', 'キツネ': 'fox', 'カレンダー': 'calendar' }[it[1]];
      } else {
        var b = document.createElement('b'), s = document.createElement('small'); b.textContent = it[0]; s.textContent = it[1]; if (it[0].length > 3) b.className = 'lng'; see.append(b, s); ans = it[2][it[3]];
      }
      void see.offsetWidth; see.classList.add('in');
      opts.textContent = '';
      it[2].forEach(function (w) {
        var bt = document.createElement('button'); bt.type = 'button'; bt.textContent = w;
        bt.addEventListener('click', function () { mine = true; hold = true; tabs[cur].style.setProperty('--p', 1); pick(bt, w === ans); });
        opts.append(bt);
      });
      if (!mine) later(function () { if (!stopped && stageOn()) pick([].filter.call(opts.children, function (x) { return x.textContent === ans; })[0], true); else later(next, 1500); }, 2700);
    }
    function pick(bt, ok) {
      if (!ok) { bt.classList.remove('ng'); void bt.offsetWidth; bt.classList.add('ng'); return; }
      clear(); bt.classList.add('ok'); see.classList.remove('in'); see.classList.add('out');
      if (mine) { [].forEach.call(opts.children, function (x) { x.disabled = true; }); $('.q-ask', box).dataset.q = $('.q-ask', box).dataset.q || $('.q-ask', box).textContent; $('.q-ask', box).textContent = S.ok; }
      later(function () { var a = $('.q-ask', box); if (a.dataset.q) a.textContent = a.dataset.q; next(); }, mine ? 950 : 1050);
    }
    me.start = function () { mine = false; next(); };
    me.stop = clear;
  }
  var quizzes = pans.map(function (p, i) { return new Quiz($('.quiz', p), tabs[i].dataset.c); });
  var baseShow = show;
  show = function (i, f) { quizzes.forEach(function (q) { q.stop(); }); baseShow(i, f); };
  show(0);
  stage.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') stage.dataset.over = 1; });
  stage.addEventListener('pointerleave', function () { delete stage.dataset.over; });

  /* スマホは絵を横にすべらせても切りかわる */
  var sx = null, sy = 0;
  $('.pans').addEventListener('touchstart', function (e) { if (e.target.closest('.quiz')) return; sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  $('.pans').addEventListener('touchend', function (e) {
    if (sx === null) return; var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.6) { hold = true; show(cur + (dx < 0 ? 1 : -1)); tabs[cur].style.setProperty('--p', 1); }
  });

  /* ---------- 4 ミニゲームの列 ---------- */
  var rx = $('.rail-x'), ul = $('ul', rx), railOn = watch(rx), rest = 0, pos = 0;
  [].slice.call(ul.children).forEach(function (li) { var c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); $('a', c).tabIndex = -1; ul.append(c); });
  var half = function () { return ul.children[ul.children.length / 2].offsetLeft - ul.children[0].offsetLeft; };
  ['pointerdown', 'touchstart', 'wheel', 'focusin', 'keydown'].forEach(function (n) { rx.addEventListener(n, function () { rest = Date.now() + 3500; }, { passive: true }); });
  rx.addEventListener('touchmove', function () { rest = Date.now() + 3500; }, { passive: true });
  rx.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') rest = Date.now() + 700; });

  /* ---------- 5 動くデモ ---------- */
  $$('.scene').forEach(function (s) { io.observe(s); });

  /* SideCalc：押せる電卓。さわるまでは自動で打つ */
  var sc = $('.sc-sidecalc'), scOn = watch(sc), scMine = false;
  var calcs = $$('.calc', sc).map(function (box) {
    var out = $('output', box), a = null, op = null, v = '0', fresh = true;
    function put() { var n = +v; out.textContent = Math.abs(n) >= 1e8 ? n.toExponential(2) : n.toLocaleString('en-US', { maximumFractionDigits: 3 }); }
    function run() { var x = a, y = +v; a = op === '+' ? x + y : op === '−' ? x - y : op === '×' ? x * y : y ? x / y : 0; v = String(Math.round(a * 1e6) / 1e6); a = +v; }
    function key(k) {
      var b = $('[data-k="' + k + '"]', box); b.classList.add('hit'); setTimeout(function () { b.classList.remove('hit'); }, 150);
      if (/\d/.test(k)) { if (fresh) { v = k; fresh = false; } else if (v.length < 8) v = v === '0' ? k : v + k; }
      else if (k === 'AC') { v = '0'; a = op = null; fresh = true; }
      else { if (op && !fresh) run(); else a = +v; op = k === '=' ? null : k; fresh = true; }
      put();
    }
    box.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (!scMine) { scMine = true; calcs.forEach(function (c) { c('AC'); }); } key(b.dataset.k); });
    return key;
  });
  var script = [[0, '12800×10='], [1, '9650×10='], [0, '........'], [0, 'A'], [1, 'A']], si = 0, sj = 0;
  setInterval(function () {
    if (scMine || !scOn()) return;
    var st = script[si], k = st[1][sj]; if (k === 'A') k = 'AC'; if (k !== '.') calcs[st[0]](k);
    if (++sj >= st[1].length) { sj = 0; si = (si + 1) % script.length; }
  }, 330);

  /* グロウミラー：つまみで拡大。さわるまでは自動でゆっくり */
  var gm = $('.gm'), gz = $('.gm-z input'), go = $('.gm-z output'), gmOn = watch($('.sc-glowmirror')), gmMine = false, gt = 0;
  function zoom(v) { gm.style.setProperty('--zm', v); go.textContent = v.toFixed(1) + '×'; }
  gz.addEventListener('input', function () { gmMine = true; zoom(+gz.value); });

  /* Misete：いろいろな言語へ */
  var you = $('.ms .you'), msOn = watch($('.sc-misete')), mi = 0;
  setInterval(function () { if (!msOn()) return; mi = (mi + 1) % S.langs.length; you.children[0].textContent = S.langs[mi][0]; you.children[1].textContent = S.langs[mi][1]; you.classList.remove('chg'); void you.offsetWidth; you.classList.add('chg'); }, 2100);

  /* BiasBoard：LEDの掲示板 */
  var led = $('.led'), lc = led.getContext('2d'), ledOn = watch($('.sc-biasboard')), off = document.createElement('canvas'), oc = off.getContext('2d', { willReadFrequently: true });
  var COL = ['#FF4F98', '#FFD23F', '#4FE3C1', '#7FB2FF'], li = 0, mineText = '', map = null, mw = 0, lx = 0, ROWS = 26, pitch = 0, cols = 0, W = 0, H = 0;
  function ledText(t) {
    var f = '800 ' + (ROWS - 5) + 'px "LINE Seed JP","Noto Sans KR","Hiragino Sans",sans-serif';
    oc.font = f; mw = Math.ceil(oc.measureText(t).width) + 4; off.width = mw; off.height = ROWS; oc.font = f; oc.textBaseline = 'middle'; oc.fillStyle = '#fff'; oc.fillText(t, 2, ROWS / 2 + 1);
    var d = oc.getImageData(0, 0, mw, ROWS).data; map = new Uint8Array(mw * ROWS); for (var i = 0; i < map.length; i++) map[i] = d[i * 4 + 3];
  }
  function ledSize() { var r = led.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1); if (!r.width) return; W = led.width = Math.round(r.width * dpr); H = led.height = Math.round(r.height * dpr); pitch = H / (ROWS + 5); cols = Math.ceil(W / pitch); }
  function ledDraw() {
    if (!pitch) return; lc.clearRect(0, 0, W, H); var r = pitch * .38, x0 = Math.floor(lx), a, c, y, dark = new Path2D(), lit = new Path2D();
    for (c = 0; c < cols; c++) for (y = 0; y < ROWS; y++) { a = c + x0; var on = a >= 0 && a < mw && map[y * mw + a] > 110, p = on ? lit : dark, cx = (c + .5) * pitch, cy = (y + 4) * pitch; p.moveTo(cx + r, cy); p.arc(cx, cy, r, 0, 6.283); }
    lc.fillStyle = '#33283A'; lc.fill(dark); lc.fillStyle = COL[li % COL.length]; lc.fill(lit);
  }
  function ledNext() { if (!mineText) li++; ledText(mineText || S.led[li % S.led.length]); lx = -cols; }
  new ResizeObserver(function () { ledSize(); ledDraw(); }).observe(led);
  ledSize(); ledText(S.led[0]); lx = stopped ? -2 : -cols * .35; ledDraw();
  if (document.fonts) document.fonts.load('800 21px "LINE Seed JP"', S.led.join('')).then(function () { ledText(mineText || S.led[li % S.led.length]); ledDraw(); });
  $('.led-in input').addEventListener('input', function () { mineText = this.value.trim(); if (!mineText) li--; ledNext(); lx = -Math.floor(cols * .3); ledDraw(); });

  /* ---------- まとめて動かす ---------- */
  var prev = performance.now(), tick = 0;
  (function loop(now) {
    var dt = Math.min(60, now - prev); prev = now; tick++;
    if (stageOn() && !hold && !stage.dataset.over && !stage.contains(document.activeElement)) { prog += dt / SPAN; if (prog >= 1) show(cur + 1); else tabs[cur].style.setProperty('--p', prog.toFixed(3)); }
    if (railOn()) {
      if (now && Date.now() > rest) { if (Math.abs(pos - rx.scrollLeft) > 3) pos = rx.scrollLeft; pos += dt * .038; var h = half(); if (pos >= h) pos -= h; rx.scrollLeft = pos; }
      else pos = rx.scrollLeft;
    }
    if (!gmMine && gmOn()) { gt += dt / 1000; var z = 1 + (1 - Math.cos(gt * .8)) * .55; zoom(z); gz.value = z; }
    if (ledOn() && map) { lx += dt * .021; if (lx > mw + 2) ledNext(); if (tick % 2) ledDraw(); }
    requestAnimationFrame(loop);
  })(prev);

  /* ---------- 6 そのほか ---------- */
  var still = $('.still');
  function setStop(v) { stopped = v; root.classList.toggle('still-on', v); still.textContent = v ? S.go : S.stop; vids(); if (!v) { hold = false; quizzes[cur].start(); } }
  still.addEventListener('click', function () { setStop(!stopped); });
  var v = $('.about video'), vIn = false;
  function vids() { if (vIn && !stopped) { var p = v.play(); if (p) p.catch(function () {}); } else v.pause(); }
  new IntersectionObserver(function (e) { vIn = e[0].isIntersecting; vids(); }, { threshold: .2 }).observe(v);
  if (stopped) still.textContent = S.go;

  var cb = $('#copyMail');
  cb.addEventListener('click', function () {
    var m = $('#mail').textContent, done = function () { cb.textContent = S.copied; setTimeout(function () { cb.textContent = S.copy; }, 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(m).then(done, function () {}); 
  });
})();
