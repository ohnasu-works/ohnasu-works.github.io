/* Oh!nasu Works — アプリ紹介ページの下に出す「ほかのアプリ」の動く列。
   アプリを増やす時は、下の一覧に1行足すだけ：[フォルダ名, 日本語名, 英語名, 日本語の一言, 英語の一言, 英語ページがあれば1] */
(function () {
  var APPS = [
    ["nyanglish", "にゃんグリッシュ", "Nyanglish", "ゲームで​遊んで、​英語が​よみが​える", "Win back your English through play", 0],
    ["nyangul", "にゃんグル", "Nyangul", "ゲームで​覚える​韓国語", "Learn Korean through games", 1],
    ["nyanpass", "にゃんパス", "Nyanpass", "ゲームで​覚える​ITパスポート", "IT Passport exam prep, in Japanese", 0],
    ["nyankana", "にゃんカナ", "NyanKana", "旅しながら​覚える​日本語", "Learn Japanese as you travel", 1],
    ["daystitch", "Daystitch", "Daystitch", "会議を​録音するだけで、​AIが​議事録に。", "Record a meeting. AI writes the minutes.", 1],
    ["pdfriend", "PDFriend", "PDFriend", "PDFの​文字を、​その​場で​直せる。", "Edit PDF text right where it is.", 1],
    ["mupokecam", "ミュポケカム", "MupokeCam", "名刺を​撮るだけで、​自動で​整理。", "Snap a business card. It files itself.", 0],
    ["sidecalc", "SideCalc", "SideCalc", "電卓を、​2つ​並べて​使える。", "Two calculators, side by side.", 1],
    ["glowmirror", "グロウミラー", "Glow Mirror", "すぐ​起動する、​4Kの鏡。", "An instant 4K mirror.", 1],
    ["biasboard", "BiasBoard", "BiasBoard", "推しに​届ける、​LED掲示板。", "An LED sign for your bias.", 1],
    ["misete", "Misete", "Misete", "言葉が​通じなくても、​見せるだけ。", "No common language? Just show it.", 1],
    ["mekuriscan", "Mekuri Scan", "Mekuri Scan", "トレカは​表と​裏で​1枚に。​漫画は​1冊に。", "Front and back make one card.", 1],
    ["dearlens", "ディアレンズ", "Dearlens", "寝ている​子を、​起こさない​カメラ。", "A camera that won’t wake them.", 1],
    ["archivo", "Archivo", "Archivo", "ZIP・RAR・7zを、​タップで​解凍。", "Tap a ZIP, RAR or 7z to open it.", 1]
  ];
  var me = document.currentScript, base = me.src.replace(/assets\/more\.js.*$/, ''), en = !/^ja/i.test(document.documentElement.lang || 'ja');
  var here = location.pathname.replace(/^.*?\/([a-z]+)\/(en\/)?(index\.html)?$/, '$1'), foot = document.querySelector('.site-footer');
  if (!foot) return;
  var css = document.createElement('style');
  css.textContent = '.more{padding:64px 0 60px;border-top:1px solid var(--line);overflow:hidden;font-family:"LINE Seed JP",var(--font-body)}.more h2{font-size:clamp(28px,4vw,40px);font-weight:800;line-height:1.3}.more-x{margin-top:22px;overflow-x:auto;scrollbar-width:none}.more-x::-webkit-scrollbar{display:none}.more ul{display:flex;gap:14px;width:max-content;margin:0;padding:0 16px;list-style:none}.more a{display:grid;grid-template-columns:72px 1fr;gap:4px 16px;align-content:center;align-items:center;width:330px;min-height:112px;padding:16px 18px;border-radius:24px;background:var(--soft);color:var(--ink);text-decoration:none}.more a:hover b{text-decoration:underline;text-underline-offset:4px}.more img{width:72px;height:72px;border-radius:17px;grid-row:1/3}.more b{font-size:19px;line-height:1.3;align-self:end}.more span{font-size:15px;line-height:1.5;align-self:start;color:var(--muted);word-break:keep-all;overflow-wrap:anywhere}.more .all{display:inline-block;width:auto;min-height:0;padding:0;background:none;margin-top:22px;font-weight:700;font-size:17px;text-decoration:underline;text-underline-offset:6px}';
  document.head.append(css);
  var sec = document.createElement('section'); sec.className = 'more'; sec.setAttribute('aria-labelledby', 'more-h');
  sec.innerHTML = '<div class="wrap"><h2 id="more-h"></h2></div><div class="more-x"><ul></ul></div><div class="wrap"><a class="all"></a></div>';
  sec.querySelector('h2').textContent = en ? 'More apps from Oh!nasu Works' : 'ほかのアプリ';
  var all = sec.querySelector('.all'); all.textContent = en ? 'See all apps' : 'すべてのアプリを見る'; all.href = base + (en ? 'en/index.html' : 'index.html');
  var ul = sec.querySelector('ul'), x = sec.querySelector('.more-x'), i0 = APPS.findIndex(function (a) { return a[0] === here; });
  APPS.slice(i0 + 1).concat(APPS.slice(0, Math.max(0, i0))).forEach(function (a) {
    var li = document.createElement('li'), l = document.createElement('a'), im = new Image(72, 72), b = document.createElement('b'), s = document.createElement('span');
    l.href = base + a[0] + (en && a[5] ? '/en/' : '/') + 'index.html'; im.loading = 'lazy'; im.alt = ''; im.src = base + 'assets/img/home/icons/' + a[0] + '.webp'; b.textContent = a[en ? 2 : 1]; s.textContent = a[en ? 4 : 3];
    l.append(im, b, s); li.append(l); ul.append(li);
  });
  foot.before(sec);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  [].slice.call(ul.children).forEach(function (li) { var c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.firstChild.tabIndex = -1; ul.append(c); });
  var seen = false, rest = 0, pos = 0, prev = 0, wait = function () { rest = Date.now() + 3500; };
  ['pointerdown', 'touchstart', 'touchmove', 'wheel', 'focusin'].forEach(function (n) { x.addEventListener(n, wait, { passive: true }); });
  x.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') rest = Date.now() + 700; });
  function step(t) {
    if (!seen) return; var dt = Math.min(60, t - prev || 16); prev = t;
    if (Date.now() > rest) { if (Math.abs(pos - x.scrollLeft) > 3) pos = x.scrollLeft; pos += dt * .034; var h = ul.children[ul.children.length / 2].offsetLeft - ul.children[0].offsetLeft; if (pos >= h) pos -= h; x.scrollLeft = pos; } else pos = x.scrollLeft;
    requestAnimationFrame(step);
  }
  new IntersectionObserver(function (e) { var on = e[0].isIntersecting; if (on && !seen) { seen = true; requestAnimationFrame(step); } seen = on; }).observe(x);
})();
