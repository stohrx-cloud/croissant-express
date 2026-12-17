/* Croissant Express, /3: the open-now line and quiet reveals. */
(function () {
  'use strict';
  document.documentElement.classList.add('js');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- open now, in Oakville time (placeholder hours, confirm with the bakery) ---------- */
  var HOURS = { wd: [7, 17], we: [8, 16] };
  function toronto() {
    var o = {};
    new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
    return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday), mins: (+o.hour) * 60 + (+o.minute) };
  }
  function span(day) { return (day === 0 || day === 6) ? HOURS.we : HOURS.wd; }
  function clock(h) { return (h % 12 || 12) + (h < 12 ? ' am' : ' pm'); }
  function openLine() {
    var el = document.getElementById('open-line'); if (!el) return;
    var t = toronto(), s = span(t.day), open = t.mins >= s[0] * 60 && t.mins < s[1] * 60;
    el.textContent = open ? 'Open now until ' + clock(s[1])
      : t.mins < s[0] * 60 ? 'Opens today at ' + clock(s[0])
      : 'Opens tomorrow at ' + clock(span((t.day + 1) % 7)[0]);
    el.classList.toggle('is-open', open);
  }
  try { openLine(); setInterval(openLine, 60000); } catch (e) { /* keeps the plain line */ }

  /* ---------- reveals: content is never hidden without script ---------- */
  var rvs = [].slice.call(document.querySelectorAll('.rv'));
  if (still || !('IntersectionObserver' in window)) { rvs.forEach(function (e) { e.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  rvs.forEach(function (e) { io.observe(e); });
})();
