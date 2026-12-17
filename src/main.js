// Small enhancements: theme toggle, mobile menu, active nav link, scroll reveal, map tooltips, email.
(function () {
  var root = document.documentElement;

  // Theme
  var themeBtn = document.querySelector('.theme-btn');
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  // Mobile menu
  var menuBtn = document.querySelector('.menu-btn');
  var navEl = document.getElementById('nav-links');
  if (menuBtn && navEl) {
    menuBtn.addEventListener('click', function () {
      var open = navEl.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    navEl.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { navEl.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
    });
  }

  // Email (assembled here so bots reading the HTML don't get it)
  document.querySelectorAll('a.email').forEach(function (a) {
    var addr = a.dataset.u + '@' + a.dataset.d;
    a.href = 'mailto:' + addr;
    a.textContent = addr;
  });

  // Enlarge a project figure
  var dlg = document.querySelector('.fig-dialog');
  document.querySelectorAll('.zoom-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var src = document.getElementById(b.dataset.fig);
      if (!dlg || !src || typeof dlg.showModal !== 'function') return;
      var body = dlg.querySelector('.fig-dialog-body');
      body.innerHTML = '';
      var c = src.firstElementChild.cloneNode(true);
      c.querySelectorAll('[id]').forEach(function (el) { el.id = el.id + '-zoom'; });
      c.querySelectorAll('[marker-end]').forEach(function (el) { el.setAttribute('marker-end', el.getAttribute('marker-end').replace(')', '-zoom)')); });
      body.appendChild(c);
      dlg.showModal();
    });
  });
  if (dlg) dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
    return;
  }

  // Scroll reveal
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
  document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });

  // Active nav link
  var links = {};
  document.querySelectorAll('#nav-links a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting && links[en.target.id]) {
        Object.values(links).forEach(function (a) { a.classList.remove('active'); });
        links[en.target.id].classList.add('active');
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });

  // Map tooltips
  var fig = document.querySelector('.map');
  var tip = fig && fig.querySelector('.map-tip');
  if (fig && tip) {
    var show = function (g) {
      var d = JSON.parse(g.dataset.tip);
      tip.innerHTML = '';
      var b = document.createElement('b'); b.textContent = d.t; tip.appendChild(b);
      d.r.forEach(function (r) { var s = document.createElement('div'); s.textContent = r; tip.appendChild(s); });
      tip.hidden = false;
      var fr = fig.getBoundingClientRect(), gr = g.querySelector('.map-dot').getBoundingClientRect();
      var x = gr.left - fr.left + gr.width / 2, y = gr.top - fr.top;
      var w = tip.offsetWidth;
      tip.style.left = Math.max(8, Math.min(fr.width - w - 8, x - w / 2)) + 'px';
      tip.style.top = Math.max(8, y - tip.offsetHeight - 12) + 'px';
    };
    var hide = function () { tip.hidden = true; };
    fig.querySelectorAll('.map-pt').forEach(function (g) {
      g.addEventListener('mouseenter', function () { show(g); });
      g.addEventListener('focus', function () { show(g); });
      g.addEventListener('click', function () { show(g); });
      g.addEventListener('mouseleave', hide);
      g.addEventListener('blur', hide);
    });
  }
})();
