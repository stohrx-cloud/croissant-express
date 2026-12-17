/* Croissant Express, the quiet take: reveals, the open line, the arch photograph, menu tabs and the pickup order. No libraries. */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- hours (Toronto time). Placeholder hours: confirm with the bakery. ---------- */
  var HOURS = { wd: [7, 17], we: [8, 16] };
  function toronto(d) {
    var parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(d || new Date());
    var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
    var day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday);
    return { day: day, mins: (+o.hour) * 60 + (+o.minute) };
  }
  function span(day) { return (day === 0 || day === 6) ? HOURS.we : HOURS.wd; }
  function clock(mins) {
    var h = Math.floor(mins / 60), m = mins % 60, ap = h < 12 ? 'am' : 'pm', h12 = h % 12 || 12;
    return h12 + (m ? ':' + (m < 10 ? '0' : '') + m : '') + ' ' + ap;
  }
  function openLine() {
    var el = $('#open-line'); if (!el) return;
    var t = toronto(), s = span(t.day), open = t.mins >= s[0] * 60 && t.mins < s[1] * 60, text;
    if (open) text = 'Open now until ' + clock(s[1] * 60);
    else if (t.mins < s[0] * 60) text = 'Opens today at ' + clock(s[0] * 60);
    else text = 'Opens tomorrow at ' + clock(span((t.day + 1) % 7)[0] * 60);
    el.textContent = text + ' · 325 Lakeshore Road East';
    el.classList.toggle('is-open', open); el.classList.toggle('is-closed', !open);
  }
  openLine(); setInterval(openLine, 60000);

  /* ---------- reveals ---------- */
  var rvs = $$('.rv');
  if (!('IntersectionObserver' in window) || still) rvs.forEach(function (e) { e.classList.add('in'); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    rvs.forEach(function (e) { io.observe(e); });
  }

  /* ---------- the photograph in the arch follows the section being read (wide screens only) ---------- */
  var arch = $('#arch'), shots = arch ? $$('img', arch) : [], secs = $$('[data-photo]');
  var split = matchMedia('(min-width: 1000px) and (min-height: 680px)'), shown = 'top';
  function photo(key) {
    if (key === shown) return;
    shown = key;
    shots.forEach(function (im) { im.classList.toggle('on', im.getAttribute('data-for') === key); });
  }
  function pick() {
    var key = 'top', mid = innerHeight / 2;
    if (split.matches && scrollY > 120) secs.forEach(function (sec) { if (sec.getBoundingClientRect().top < mid) key = sec.getAttribute('data-photo'); });
    photo(key);
  }
  if (shots.length) {
    var picking = false;
    addEventListener('scroll', function () { if (!picking) { picking = true; requestAnimationFrame(function () { picking = false; pick(); }); } }, { passive: true });
    addEventListener('resize', pick);
    pick();
    // on wide screens, fetch and decode the other photographs once the page has settled, so a crossfade never hitches
    var warm = function () {
      if (!split.matches) return;
      shots.forEach(function (im) { im.loading = 'eager'; if (im.decode) im.decode().catch(function () {}); });
    };
    if (document.readyState === 'complete') setTimeout(warm, 300); else addEventListener('load', function () { setTimeout(warm, 300); });
  }

  /* ---------- folding: one gentle height curve for everything that opens or closes ---------- */
  var EASE = 'cubic-bezier(0.4, 0, 0.2, 1)';
  function fold(el, open, after) {
    if (el._open === undefined) el._open = !el.hidden;
    if (el._open === open) return;
    el._open = open;
    if (still || !el.animate) { el.hidden = !open; if (after) after(); return; }
    // padding closes with the height, so nothing pops at either end
    var cs = getComputedStyle(el), was = el.hidden;
    var from = was ? 0 : el.getBoundingClientRect().height, pt0 = was ? '0px' : cs.paddingTop, pb0 = was ? '0px' : cs.paddingBottom;
    if (el._anim) el._anim.cancel();
    el.hidden = false;
    var to = open ? el.getBoundingClientRect().height : 0, pt1 = open ? cs.paddingTop : '0px', pb1 = open ? cs.paddingBottom : '0px';
    el.style.overflow = 'hidden';
    var a = el._anim = el.animate(
      [{ height: from + 'px', paddingTop: pt0, paddingBottom: pb0, opacity: open ? 0 : 1 }, { height: to + 'px', paddingTop: pt1, paddingBottom: pb1, opacity: open ? 1 : 0 }],
      { duration: Math.min(380, 220 + Math.abs(to - from) * 0.28), easing: EASE });
    a.onfinish = function () { el._anim = null; el.style.overflow = ''; if (!open) el.hidden = true; if (after) after(); };
  }

  /* ---------- menu tabs: the list changes height on the same curve while the new one fades in ---------- */
  var tabsEl = $('#tabs'), panelsEl = $('#panels'), panels = $$('.panel', panelsEl), tabs = [], cur = -1, tAnim = null;
  panels.forEach(function (p, i) {
    var h = $('h3', p), b = document.createElement('button');
    b.type = 'button'; b.className = 'tab';
    b.id = 'tab-' + p.id; b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', p.id);
    b.textContent = h.textContent; h.classList.add('vh');
    p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', b.id);
    b.addEventListener('click', function () { show(i, true); });
    b.addEventListener('keydown', function (e) {
      var to = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? panels.length - 1 : -1;
      if (to < 0 && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      to = (to + panels.length) % panels.length;
      show(to, true); tabs[to].focus();
    });
    tabsEl.appendChild(b); tabs.push(b);
  });
  function show(i, move) {
    if (i === cur) return;
    var from = panelsEl.getBoundingClientRect().height;
    if (tAnim) tAnim.cancel();
    panels.forEach(function (p, k) { p.hidden = k !== i; });
    tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; });
    cur = i;
    if (!move || still || !panelsEl.animate) return;
    var to = panelsEl.getBoundingClientRect().height;
    tAnim = panelsEl.animate([{ height: from + 'px' }, { height: to + 'px' }], { duration: Math.min(440, 260 + Math.abs(to - from) * 0.22), easing: EASE });
    tAnim.onfinish = function () { tAnim = null; };
    panels[i].animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280, easing: 'ease-out' });
  }
  if (panels.length) { tabsEl.hidden = false; show(0, false); }

  /* ---------- the pickup order ---------- */
  var cart = {};                       // key -> { name, note, price, qty }
  var order = [];                      // keys in the order they were added
  var money = function (n) { return '$' + n.toFixed(2); };
  var lines = $('#ticket-lines'), empty = $('#ticket-empty'), form = $('#ticket-form'), totalEl = $('#ticket-total');
  var done = $('#ticket-done'), doneH = $('#ticket-done-h'), timeSel = $('#ticket-time'), nameIn = $('#ticket-name');
  var barEl = $('#cart-bar'), barN = $('#cart-bar-n'), barT = $('#cart-bar-t'), ticket = $('#order'), sideBtn = $('#side-order');
  var buttons = {}, doneShown = false;

  $$('.items li[data-p]').forEach(function (li) {
    var nm = $('b', li).textContent, two = li.hasAttribute('data-p2'), group = li.parentNode.getAttribute('data-g') || '';
    [['p', two ? 'S' : ''], ['p2', 'L']].forEach(function (pair) {
      var v = li.getAttribute('data-' + pair[0]); if (!v) return;
      var size = pair[1], key = group + '|' + nm + '|' + size, price = parseFloat(v);
      var note = [size === 'S' ? 'Small' : size === 'L' ? 'Large' : '', group].filter(Boolean).join(', ');
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'add';
      b.setAttribute('aria-label', 'Add ' + (size === 'S' ? 'small ' : size === 'L' ? 'large ' : '') + nm + ', ' + money(price));
      b.innerHTML = (size ? '<i>' + size + '</i>' : '') + '<span>' + money(price) + '</span><span class="n" aria-hidden="true"></span>';
      b.addEventListener('click', function () {
        change(key, +1, { name: nm, note: note, price: price });
        b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
      });
      li.appendChild(b); buttons[key] = b;
    });
  });

  function change(key, by, item) {
    if (!cart[key]) { if (by < 0 || !item) return; cart[key] = { name: item.name, note: item.note, price: item.price, qty: 0 }; order.push(key); }
    cart[key].qty += by;
    if (cart[key].qty <= 0) { delete cart[key]; order.splice(order.indexOf(key), 1); }
    doneShown = false;
    render();
  }

  function render() {
    var count = 0, sum = 0;
    order.forEach(function (k) { count += cart[k].qty; sum += cart[k].qty * cart[k].price; });
    // keep existing rows, so only the changed number moves
    var seen = {};
    $$('li', lines).forEach(function (li) {
      var k = li.dataset.k;
      if (cart[k]) { seen[k] = li; fold(li, true); }
      else fold(li, false, function () { if (!cart[k] && li.parentNode) li.parentNode.removeChild(li); });
    });
    order.forEach(function (k) {
      var it = cart[k], li = seen[k];
      if (!li) {
        li = document.createElement('li'); li.dataset.k = k;
        li.innerHTML = '<span class="t-name"></span><span class="step"><button type="button" data-by="-1"></button><output></output><button type="button" data-by="1"></button></span><span class="t-sum"></span>';
        $('.t-name', li).appendChild(document.createTextNode(it.name));
        if (it.note) { var sm = document.createElement('small'); sm.textContent = it.note; $('.t-name', li).appendChild(sm); }
        var bs = $$('button', li);
        bs[0].textContent = '−'; bs[0].setAttribute('aria-label', 'One fewer ' + it.name);
        bs[1].textContent = '+'; bs[1].setAttribute('aria-label', 'One more ' + it.name);
        lines.appendChild(li);
        if (!still) { li.hidden = true; fold(li, true); }
      }
      $('output', li).textContent = it.qty;
      $('.t-sum', li).textContent = money(it.qty * it.price);
    });
    Object.keys(buttons).forEach(function (k) {
      var b = buttons[k], q = cart[k] ? cart[k].qty : 0;
      b.classList.toggle('has', q > 0);
      $('.n', b).textContent = q || '';
    });
    fold(empty, count === 0 && !doneShown);
    fold(form, count > 0);
    fold(done, doneShown);
    totalEl.textContent = money(sum);
    var n = count + (count === 1 ? ' item' : ' items');
    barN.textContent = n;
    barT.textContent = money(sum);
    hasItems = count > 0;
    // on wide screens the button in the side panel carries the order instead of a floating bar
    if (sideBtn) { sideBtn.textContent = count ? 'View order · ' + n + ' · ' + money(sum) : 'Order for pickup'; sideBtn.setAttribute('href', count ? '#order' : '#menu'); }
    showBar();
  }
  lines.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-by]'); if (!b) return;
    change(b.closest('li').dataset.k, +b.dataset.by);
  });

  // the bar only shows while the ticket itself is off screen. It is always drawn, parked below the screen, so sliding it in costs nothing.
  var ticketSeen = false, hasItems = false;
  barEl.hidden = false;
  function showBar() {
    var on = hasItems && !ticketSeen;
    barEl.classList.toggle('show', on);
    barEl.tabIndex = on ? 0 : -1;
    if (on) barEl.removeAttribute('aria-hidden'); else barEl.setAttribute('aria-hidden', 'true');
  }
  showBar();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { ticketSeen = es[0].isIntersecting; showBar(); }, { threshold: 0.15 }).observe(ticket);
  }

  function fillTimes() {
    var t = toronto(), s = span(t.day), opts = [], open = t.mins >= s[0] * 60 && t.mins < s[1] * 60 - 20;
    var start, end, label = '';
    if (open) { opts.push(['asap', 'As soon as it is ready, about 15 minutes']); start = Math.ceil((t.mins + 30) / 15) * 15; end = s[1] * 60 - 15; }
    else if (t.mins < s[0] * 60) { start = s[0] * 60 + 15; end = s[1] * 60 - 15; label = 'Today '; }
    else { var nx = span((t.day + 1) % 7); start = nx[0] * 60 + 15; end = nx[1] * 60 - 15; label = 'Tomorrow '; }
    for (var m = start; m <= end && opts.length < 40; m += 15) opts.push([String(m), label + clock(m)]);
    timeSel.innerHTML = '';
    opts.forEach(function (o) { var e = document.createElement('option'); e.value = o[0]; e.textContent = o[1]; timeSel.appendChild(e); });
  }
  fillTimes();

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var count = 0; order.forEach(function (k) { count += cart[k].qty; });
    var when = timeSel.options[timeSel.selectedIndex].textContent;
    when = timeSel.value === 'asap' ? 'in about 15 minutes' : 'for ' + when.replace(/^Today /, '').replace(/^Tomorrow /, 'tomorrow at ');
    doneH.textContent = 'Thanks, ' + (nameIn.value.trim() || 'friend') + '. ' + count + (count === 1 ? ' item ' : ' items ') + when + '.';
    cart = {}; order = [];
    doneShown = true;
    render();
    done.focus({ preventScroll: true });
  });
  $('#ticket-again').addEventListener('click', function () { doneShown = false; fillTimes(); render(); });
})();
