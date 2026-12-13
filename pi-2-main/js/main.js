(function () {
  // Mobile navigation
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hero image rotation
  var slides = document.querySelectorAll('.hero-slides img');
  if (slides.length > 1 && !reduce) {
    var i = 0;
    setInterval(function () {
      slides[i].classList.remove('active');
      i = (i + 1) % slides.length;
      slides[i].classList.add('active');
    }, 5500);
  }

  // Reveal on scroll
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  // Product grids: category filters, plus an optional row limit with a "See more" button
  // (<div class="product-browser" data-rows="3">). Without data-rows every item shows.
  document.querySelectorAll('.product-browser').forEach(function (box) {
    var bar = box.querySelector('.filters');
    var grid = box.querySelector('.grid');
    var items = Array.prototype.slice.call(grid.querySelectorAll('[data-cat]'));
    var rows = parseInt(box.dataset.rows, 10) || 0;
    var filter = 'all', expanded = false, more = null;

    bar.querySelectorAll('button').forEach(function (btn) {
      var f = btn.dataset.filter;
      var c = btn.querySelector('.count');
      if (c) c.textContent = items.filter(function (it) { return f === 'all' || it.dataset.cat === f; }).length;
    });

    if (rows) {
      more = document.createElement('div');
      more.className = 'see-more';
      more.innerHTML = '<button type="button" class="btn btn-outline" aria-expanded="false"></button>';
      grid.after(more);
      more.firstChild.addEventListener('click', function () {
        expanded = !expanded;
        render();
        if (!expanded) box.scrollIntoView({ block: 'start' });
      });
    }

    function columns() {
      return getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length || 1;
    }

    function render() {
      var shown = items.filter(function (it) { return filter === 'all' || it.dataset.cat === filter; });
      var limit = rows && !expanded ? rows * columns() : Infinity;
      items.forEach(function (it) { it.hidden = shown.indexOf(it) === -1 || shown.indexOf(it) >= limit; });
      if (more) {
        var extra = shown.length - limit;
        more.hidden = shown.length <= rows * columns();
        var b = more.firstChild;
        b.setAttribute('aria-expanded', String(expanded));
        b.textContent = expanded ? 'Show less' : 'See more (' + extra + ')';
      }
    }

    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn) return;
      bar.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      filter = btn.dataset.filter;
      expanded = false;
      render();
    });

    var lastCols = columns();
    window.addEventListener('resize', function () {
      var c = columns();
      if (c !== lastCols) { lastCols = c; render(); }
    });

    var hash = location.hash.replace('#', '');
    var pre = hash && bar.querySelector('[data-filter="' + hash + '"]');
    if (pre) pre.click(); else render();
  });

  // Logo fallback: show the company name if the image fails
  document.querySelectorAll('img[data-fallback]').forEach(function (img) {
    function fail() {
      var s = document.createElement('span');
      s.className = 'fallback';
      s.textContent = img.dataset.fallback;
      img.replaceWith(s);
    }
    if (img.complete && img.naturalWidth === 0) fail(); else img.addEventListener('error', fail);
  });

  // Quote form: validate, then open the visitor's email app with the message filled in
  var form = document.getElementById('quote-form');
  if (form) {
    function check(field) {
      var input = field.querySelector('input, textarea, select');
      var ok = input.checkValidity();
      field.classList.toggle('invalid', !ok);
      return ok;
    }
    form.querySelectorAll('.field').forEach(function (field) {
      var input = field.querySelector('input, textarea, select');
      if (!input || !input.required && input.type !== 'email') return;
      input.addEventListener('blur', function () { check(field); });
      input.addEventListener('input', function () { if (field.classList.contains('invalid')) check(field); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true, first = null;
      form.querySelectorAll('.field').forEach(function (field) {
        var input = field.querySelector('input, textarea, select');
        if (input && (input.required || input.value)) {
          if (!check(field)) { ok = false; first = first || input; }
        }
      });
      if (!ok) { first.focus(); return; }
      var d = new FormData(form);
      var subject = 'Quote request: ' + (d.get('interest') || 'General') + ' — ' + d.get('name');
      var body = [
        'Name: ' + d.get('name'),
        'Company: ' + (d.get('company') || '-'),
        'Email: ' + d.get('email'),
        'Phone: ' + (d.get('phone') || '-'),
        'Interested in: ' + (d.get('interest') || '-'),
        '',
        d.get('message')
      ].join('\n');
      window.location.href = 'mailto:liakot@pimacbd.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      var note = document.getElementById('form-status');
      if (note) note.textContent = 'Your email app should open with the message ready to send. If it doesn’t, email liakot@pimacbd.com directly.';
    });
  }

  // Gallery lightbox
  // Tiles whose photo is missing become placeholders that can't be opened.
  var allItems = Array.prototype.slice.call(document.querySelectorAll('.g-item'));
  allItems.forEach(function (it) {
    var img = it.querySelector('img');
    function empty() {
      it.classList.add('is-empty');
      it.setAttribute('aria-disabled', 'true');
      it.tabIndex = -1;
      img.remove();
      var ph = document.createElement('span');
      ph.className = 'g-placeholder';
      ph.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-8 8"/></svg>Photo coming soon';
      it.prepend(ph);
    }
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) empty(); else img.addEventListener('error', empty);
  });

  var lb = document.getElementById('lightbox');
  if (lb && allItems.length && typeof lb.showModal === 'function') {
    var lbImg = lb.querySelector('img'), lbCap = lb.querySelector('figcaption'), cur = 0, opener = null, gItems = [];
    function show(n) {
      cur = (n + gItems.length) % gItems.length;
      var src = gItems[cur].querySelector('img');
      lbImg.src = src.src; lbImg.alt = src.alt;
      lbCap.textContent = gItems[cur].dataset.caption + '  ·  ' + (cur + 1) + ' / ' + gItems.length;
    }
    allItems.forEach(function (it) {
      it.addEventListener('click', function () {
        if (it.classList.contains('is-empty')) return;
        // Browse only the photos in the same gallery that actually loaded.
        gItems = Array.prototype.slice.call(it.closest('.gallery').querySelectorAll('.g-item:not(.is-empty)'));
        opener = it; show(gItems.indexOf(it)); lb.showModal(); lb.querySelector('.lb-close').focus();
      });
    });
    lb.querySelector('.lb-close').addEventListener('click', function () { lb.close(); });
    lb.querySelector('.lb-prev').addEventListener('click', function () { show(cur - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { show(cur + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
    lb.addEventListener('close', function () { if (opener) opener.focus(); });
  }

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
