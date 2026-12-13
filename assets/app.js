(function () {
  'use strict';
  var Z = window.ZAARAB;
  if (!Z) { return; }
  var doc = document;
  var KEY = 'zaarab-ember-cart-v1';
  var page = doc.body.getAttribute('data-page');

  /* ---------- helpers ---------- */
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function el(tag, attrs, kids) {
    var e = doc.createElement(tag), k, v;
    if (attrs) {
      for (k in attrs) {
        if (!Object.prototype.hasOwnProperty.call(attrs, k)) { continue; }
        v = attrs[k];
        if (v === false || v == null) { continue; }
        if (k === 'class') { e.className = v; }
        else if (k === 'text') { e.textContent = v; }
        else { e.setAttribute(k, v === true ? '' : v); }
      }
    }
    (kids || []).forEach(function (c) {
      if (c == null) { return; }
      e.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c);
    });
    return e;
  }
  var nf = null;
  try { nf = new Intl.NumberFormat('ar-EG'); } catch (e) { nf = null; }
  function fmt(n) { return nf ? nf.format(n) : String(n); }
  function money(n) { return fmt(n) + ' ج'; }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  var bySlug = {};
  Z.items.forEach(function (it) { bySlug[it.slug] = it; });
  function sizeKeys(it) {
    return Z.sizeOrder.filter(function (k) { return Object.prototype.hasOwnProperty.call(it.prices, k); });
  }
  function minPrice(it) {
    return Math.min.apply(null, sizeKeys(it).map(function (k) { return it.prices[k]; }));
  }

  /* ---------- cart ---------- */
  var mem = null;
  function readCart() {
    var raw = [], list = [];
    try {
      var s = localStorage.getItem(KEY);
      raw = s ? JSON.parse(s) : [];
    } catch (e) { raw = mem || []; }
    if (!Array.isArray(raw)) { raw = []; }
    raw.forEach(function (l) {
      if (!l) { return; }
      var it = bySlug[l.slug];
      if (!it || !Object.prototype.hasOwnProperty.call(it.prices, l.size)) { return; }
      var q = parseInt(l.qty, 10);
      if (!(q > 0)) { return; }
      q = Math.min(q, 99);
      var f = list.filter(function (x) { return x.slug === l.slug && x.size === l.size; })[0];
      if (f) { f.qty = Math.min(99, f.qty + q); } else { list.push({ slug: l.slug, size: l.size, qty: q }); }
    });
    return list;
  }
  function writeCart(list) {
    mem = list;
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* storage unavailable */ }
    refreshCart();
  }
  function totals(list) {
    var c = 0, t = 0;
    list.forEach(function (l) { c += l.qty; t += l.qty * bySlug[l.slug].prices[l.size]; });
    return { count: c, total: t };
  }
  function addToCart(slug, size, qty) {
    var list = readCart();
    var f = list.filter(function (x) { return x.slug === slug && x.size === size; })[0];
    if (f) { f.qty = Math.min(99, f.qty + qty); } else { list.push({ slug: slug, size: size, qty: qty }); }
    writeCart(list);
  }
  function ensureInCart(slug, size) {
    var list = readCart();
    var f = list.filter(function (x) { return x.slug === slug && x.size === size; })[0];
    if (!f) { list.push({ slug: slug, size: size, qty: 1 }); writeCart(list); }
  }
  var listeners = [];
  function refreshCart() {
    var list = readCart(), t = totals(list);
    $$('[data-cart-count]').forEach(function (b) {
      b.textContent = fmt(t.count);
      b.hidden = t.count === 0;
    });
    var bar = $('#cartbar');
    if (bar) {
      bar.classList.toggle('on', t.count > 0);
      $('#barCount').textContent = fmt(t.count) + (t.count === 1 ? ' صنف' : ' أصناف');
      $('#barTotal').textContent = money(t.total);
    }
    listeners.forEach(function (fn) { fn(list, t); });
  }
  window.addEventListener('storage', function (e) { if (e.key === KEY) { refreshCart(); } });

  /* ---------- toast ---------- */
  var toastEl = null, toastTimer = 0;
  function toast(msg) {
    if (!toastEl) {
      toastEl = el('div', { class: 'toast', role: 'status', 'aria-live': 'polite' });
      doc.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, 2200);
  }

  /* ---------- reveal ---------- */
  function initReveal() {
    var els = $$('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------- HOME: menu list ---------- */
  function renderMenu() {
    var ul = $('#menuList');
    if (!ul) { return; }
    Z.items.forEach(function (it) {
      var li = el('li', null, [
        el('a', { class: 'menu-row', href: 'items.html#' + it.slug }, [
          el('span', { class: 'n', text: it.name }),
          el('span', { class: 'dots', 'aria-hidden': 'true' }),
          el('span', { class: 'pr' }, [
            el('span', { class: 'from', text: 'من' }),
            fmt(minPrice(it)),
            el('small', { text: 'ج' })
          ])
        ])
      ]);
      ul.appendChild(li);
    });
  }

  /* ---------- HOME: hero film ---------- */
  function initHero() {
    var track = $('.hero-track');
    if (!track) { return; }
    var rig = $('.rig'), tray = $('.tray'), cheese = $('.cheese'), burst = $('.burst'),
        glow = $('.glow'), shadow = $('.shadow'), copy = $('.hero-copy'), hint = $('.scroll-hint'),
        strands = $$('.strands path'), parts = $('.parts');

    /* seeded particles */
    var seed = 20260;
    function rnd() { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }
    var types = ['pis', 'shr', 'chz'], P = [], i, a, d, t, s;
    for (i = 0; i < 46; i++) {
      a = rnd() * Math.PI * 2; d = 0.3 + rnd() * 0.7; t = types[Math.floor(rnd() * 3)];
      s = el('span', { class: 'pt ' + t + ' b' + Math.floor(rnd() * 3) });
      parts.appendChild(s);
      P.push({
        el: s, x: Math.cos(a) * d, y: Math.sin(a) * d * 0.85,
        base: t === 'shr' ? a * 180 / Math.PI + 90 : rnd() * 360,
        spin: (rnd() - 0.5) * 300, sc: 0.7 + rnd() * 1.1
      });
    }
    strands.forEach(function (p, n) { p.style.strokeWidth = String(5 + (n % 3) * 2); });

    function easeIO(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    function easeOut(x) { return 1 - Math.pow(1 - x, 3); }

    var unit = 300;
    function measureUnit() { unit = Math.min(window.innerWidth, window.innerHeight) * 0.62; }

    function render(p) {
      var trayS, cheeseS, cheeseO, cx, cy, rigS, rigY = 0, rigO = 1, glowS, glowO, shO, shS,
          burstS = 0.4, burstO = 0, rb = 0, es = 0, e, q, m, em;
      if (p <= 0.45) {
        e = easeIO(p / 0.45);
        trayS = lerp(2.6, 1, e);
        cheeseS = lerp(3.4, 1.05, e); cheeseO = (1 - e) * 0.75;
        cx = lerp(-6, 0, e); cy = lerp(-5, 0, e);
        rigS = lerp(1, 0.94, e);
        glowS = lerp(0.5, 0.58, e); glowO = lerp(0.3, 0.42, e);
        shO = 0; shS = 0.6;
      } else if (p <= 0.72) {
        q = (p - 0.45) / 0.27;
        trayS = 1; cheeseS = 1.05; cheeseO = 0; cx = 0; cy = 0;
        rigS = lerp(0.94, 0.88, q); rigY = -4 * q;
        glowS = lerp(0.58, 1.1, q); glowO = lerp(0.42, 0.85, q);
        shO = q * 0.75; shS = lerp(0.6, 1.1, q);
      } else {
        trayS = 1; cheeseS = 1.05; cheeseO = 0; cx = 0; cy = 0;
        m = clamp((p - 0.72) / 0.22, 0, 1);
        em = easeOut(m);
        es = easeOut(clamp((p - 0.94) / 0.06, 0, 1));
        rigS = p < 0.94 ? lerp(0.88, 0.55, em) : lerp(0.55, 1, es);
        rigO = p < 0.94 ? lerp(1, 0.3, em) : lerp(0.3, 1, es);
        rigY = lerp(-4, 0, m);
        rb = clamp((p - 0.72) / 0.28, 0, 1);
        burstS = lerp(0.4, 1.9, easeIO(rb));
        burstO = clamp(rb * 3, 0, 1) * (1 - es);
        glowS = lerp(1.1, 1.45, em) - 0.2 * es; glowO = lerp(0.85, 1, em) - 0.3 * es;
        shO = lerp(0.75, 0.15, em) + 0.5 * es; shS = lerp(1.1, 0.8, em) + 0.3 * es;
      }
      tray.style.transform = 'scale(' + trayS.toFixed(4) + ')';
      cheese.style.transform = 'scale(' + cheeseS.toFixed(4) + ') translate(' + cx.toFixed(2) + '%,' + cy.toFixed(2) + '%)';
      cheese.style.opacity = cheeseO.toFixed(3);
      rig.style.transform = 'translate3d(0,' + rigY.toFixed(3) + '%,0) scale(' + rigS.toFixed(4) + ')';
      rig.style.opacity = rigO.toFixed(3);
      glow.style.transform = 'scale(' + glowS.toFixed(3) + ')';
      glow.style.opacity = clamp(glowO, 0, 1).toFixed(3);
      shadow.style.opacity = clamp(shO, 0, 1).toFixed(3);
      shadow.style.transform = 'scaleX(' + shS.toFixed(3) + ')';
      burst.style.opacity = burstO.toFixed(3);
      burst.style.transform = 'scale(' + burstS.toFixed(3) + ')';
      if (burstO > 0.001 || rb > 0) {
        var k = easeOut(rb), off = 1 - clamp(rb * 1.5, 0, 1);
        strands.forEach(function (sp) { sp.style.strokeDashoffset = off.toFixed(3); });
        P.forEach(function (o) {
          o.el.style.transform = 'translate3d(' + (o.x * unit * k).toFixed(1) + 'px,' + (o.y * unit * k).toFixed(1) +
            'px,0) rotate(' + (o.base + o.spin * k).toFixed(1) + 'deg) scale(' + (o.sc * (0.5 + 0.7 * k)).toFixed(3) + ')';
        });
      }
      var co = Math.max(1 - clamp((p - 0.08) / 0.2, 0, 1), es);
      copy.style.opacity = co.toFixed(3);
      copy.style.transform = 'translate3d(0,' + ((1 - co) * 24).toFixed(1) + 'px,0)';
      hint.style.opacity = (1 - clamp(p / 0.07, 0, 1)).toFixed(3);
    }

    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      tray.style.transform = 'none';
      cheese.style.opacity = '0';
      rig.style.transform = 'scale(.96)';
      glow.style.transform = 'scale(.9)'; glow.style.opacity = '.6';
      shadow.style.opacity = '.6'; shadow.style.transform = 'scaleX(1)';
      burst.style.opacity = '0';
      copy.style.opacity = '1';
      return;
    }

    var cur = 0, target = 0, raf = 0, last = 0;
    function measure() {
      var r = track.getBoundingClientRect();
      var total = track.offsetHeight - window.innerHeight;
      target = total > 0 ? clamp(-r.top / total, 0, 1) : 0;
    }
    function tick(now) {
      raf = 0;
      var dt = last ? Math.min(64, now - last) : 16;
      last = now;
      cur += (target - cur) * (1 - Math.exp(-dt / 110));
      if (Math.abs(target - cur) < 0.0004) { cur = target; }
      render(cur);
      if (cur !== target) { raf = requestAnimationFrame(tick); } else { last = 0; }
    }
    function kick() {
      measure();
      if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
    }
    measureUnit(); measure(); cur = target; render(cur);
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', function () { measureUnit(); kick(); });
    window.addEventListener('load', kick);
  }

  /* ---------- ITEMS page ---------- */
  function initItems() {
    var list = $('#itemList'), chips = $('#filters'), status = $('#filterStatus');
    if (!list) { return; }
    var cat = 'all';
    Z.categories.forEach(function (c) {
      var b = el('button', { type: 'button', class: 'chip', 'data-cat': c.id, 'aria-pressed': c.id === 'all' ? 'true' : 'false', text: c.label });
      b.addEventListener('click', function () { setCat(c.id); });
      chips.appendChild(b);
    });
    function setCat(c) {
      cat = c;
      $$('.chip', chips).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-cat') === c ? 'true' : 'false'); });
      var n = 0;
      $$('.item', list).forEach(function (a) {
        var show = c === 'all' || a.getAttribute('data-cat') === c;
        a.hidden = !show;
        if (show) { n++; a.classList.add('in'); }
      });
      status.textContent = n + (n === 1 ? ' صنف' : ' أصناف');
    }

    Z.items.forEach(function (it) {
      var keys = sizeKeys(it), sel = keys[0];
      var group = el('div', { class: 'sizes', role: 'group', 'aria-label': 'اختار الحجم لـ ' + it.name });
      keys.forEach(function (k) {
        var b = el('button', { type: 'button', class: 'size', 'data-size': k, 'aria-pressed': k === sel ? 'true' : 'false' }, [
          el('span', { class: 'sl', text: Z.sizes[k].label }),
          el('b', { class: 'sp', text: money(it.prices[k]) })
        ]);
        b.addEventListener('click', function () {
          sel = k;
          $$('.size', group).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        });
        group.appendChild(b);
      });
      var addBtn = el('button', { type: 'button', class: 'btn primary', text: 'أضف للطلب' });
      addBtn.addEventListener('click', function () {
        addToCart(it.slug, sel, 1);
        toast('اتضافت: ' + it.name + ' (' + Z.sizes[sel].label + ')');
      });
      var go = el('a', { class: 'btn', href: 'order.html', text: 'اطلب' });
      go.addEventListener('click', function () { ensureInCart(it.slug, sel); });

      var art = el('article', { class: 'item reveal', id: 'item-' + it.slug, 'data-cat': it.cat }, [
        el('div', { class: 'ph' }, [el('img', { src: it.img, alt: it.alt, loading: 'lazy', decoding: 'async' })]),
        el('div', { class: 'body' }, [
          el('h2', { text: it.name }),
          el('p', { class: 'desc', text: it.desc }),
          group,
          el('div', { class: 'acts' }, [addBtn, go])
        ])
      ]);
      list.appendChild(art);
    });
    setCat('all');
    initReveal();

    function focusHash() {
      var h = '';
      try { h = decodeURIComponent(location.hash.slice(1)); } catch (e) { h = ''; }
      if (!h || !bySlug[h]) { return; }
      var t = $('#item-' + h);
      if (!t) { return; }
      if (t.hidden) { setCat('all'); }
      t.classList.add('in');
      setTimeout(function () {
        t.scrollIntoView({ behavior: 'smooth', block: 'start' });
        t.classList.add('flash');
        setTimeout(function () { t.classList.remove('flash'); }, 2600);
      }, 120);
    }
    focusHash();
    window.addEventListener('hashchange', focusHash);
  }

  /* ---------- ORDER page ---------- */
  function initOrder() {
    var linesEl = $('#lines'), emptyEl = $('#empty'), form = $('#orderForm'), grid = $('#orderGrid'),
        sumRow = $('#sumRow'), totalEl = $('#total'), total2 = $('#total2');
    if (!linesEl) { return; }

    var branchSel = $('#f-branch');
    Z.branches.forEach(function (b) {
      branchSel.appendChild(el('option', { value: b.name, text: 'فرع ' + b.name + ' — ' + b.address }));
    });

    function drawCart(list, t) {
      linesEl.textContent = '';
      var has = list.length > 0;
      emptyEl.hidden = has; form.hidden = !has; sumRow.hidden = !has; linesEl.hidden = !has;
      grid.classList.toggle('is-empty', !has);
      list.forEach(function (l) {
        var it = bySlug[l.slug], unit = it.prices[l.size];
        var minus = el('button', { type: 'button', 'aria-label': 'نقّص كمية ' + it.name, text: '−' });
        var plus = el('button', { type: 'button', 'aria-label': 'زوّد كمية ' + it.name, text: '+' });
        var out = el('output', { 'aria-live': 'polite', text: fmt(l.qty) });
        var rm = el('button', { type: 'button', class: 'rm', 'aria-label': 'شيل ' + it.name + ' من الطلب', text: 'شيل' });
        function setQty(n) {
          var c = readCart();
          var f = c.filter(function (x) { return x.slug === l.slug && x.size === l.size; })[0];
          if (!f) { return; }
          f.qty = clamp(n, 0, 99);
          writeCart(c.filter(function (x) { return x.qty > 0; }));
        }
        minus.addEventListener('click', function () { setQty(l.qty - 1); });
        plus.addEventListener('click', function () { setQty(l.qty + 1); });
        rm.addEventListener('click', function () { setQty(0); });
        linesEl.appendChild(el('div', { class: 'line' }, [
          el('div', null, [
            el('div', { class: 't', text: it.name }),
            el('div', { class: 's', text: Z.sizes[l.size].label + ' · ' + money(unit) })
          ]),
          el('div', { class: 'lt', text: money(unit * l.qty) }),
          el('div', { class: 'ctl' }, [el('div', { class: 'stepper' }, [minus, out, plus]), rm])
        ]));
      });
      totalEl.textContent = money(t.total);
      total2.textContent = money(t.total);
    }
    listeners.push(drawCart);

    /* mode toggle */
    var addrField = $('#addrField'), addr = $('#f-address');
    function mode() { return $('input[name="mode"]:checked').value; }
    function syncMode() {
      var del = mode() === 'delivery';
      addrField.hidden = !del;
      addr.required = del;
      if (!del) { clearErr(addr); }
    }
    $$('input[name="mode"]').forEach(function (r) { r.addEventListener('change', syncMode); });
    syncMode();

    var fName = $('#f-name'), fPhone = $('#f-phone'), fNotes = $('#f-notes');
    function setErr(input, msg) {
      input.setAttribute('aria-invalid', 'true');
      $('#' + input.getAttribute('data-err')).textContent = msg;
    }
    function clearErr(input) {
      input.removeAttribute('aria-invalid');
      var e = $('#' + input.getAttribute('data-err'));
      if (e) { e.textContent = ''; }
    }
    [fName, fPhone, branchSel, addr].forEach(function (i) { i.addEventListener('input', function () { clearErr(i); }); });

    function latinDigits(s) {
      return s.replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
              .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
    }

    function validate() {
      var first = null, ok = true;
      function bad(i, m) { setErr(i, m); ok = false; if (!first) { first = i; } }
      [fName, fPhone, branchSel, addr].forEach(clearErr);
      if (!fName.value.trim()) { bad(fName, 'اكتب اسمك'); }
      var ph = latinDigits(fPhone.value).replace(/[\s\-()]/g, '');
      if (!ph) { bad(fPhone, 'اكتب رقم الموبايل'); }
      else if (!/^(?:\+?20|0)1[0125]\d{8}$/.test(ph)) { bad(fPhone, 'رقم الموبايل مش مظبوط، مثال: 01012345678'); }
      if (!branchSel.value) { bad(branchSel, 'اختار الفرع'); }
      if (mode() === 'delivery' && !addr.value.trim()) { bad(addr, 'اكتب العنوان علشان التوصيل'); }
      if (first) { first.focus(); }
      return ok ? ph : null;
    }

    function buildMessage(ph) {
      var list = readCart(), t = totals(list), out = [];
      out.push('طلب جديد من موقع ' + Z.brand + ' ' + Z.brandSub);
      out.push('');
      out.push('الطلب:');
      list.forEach(function (l) {
        var it = bySlug[l.slug], u = it.prices[l.size];
        out.push('- ' + it.name + ' (' + Z.sizes[l.size].label + ') × ' + l.qty + ' = ' + (u * l.qty) + ' ج');
      });
      out.push('');
      out.push('الإجمالي: ' + t.total + ' ج');
      out.push('الدفع: كاش عند الاستلام');
      out.push('');
      out.push('نوع الطلب: ' + (mode() === 'delivery' ? 'توصيل' : 'استلام من الفرع'));
      out.push('الاسم: ' + fName.value.trim());
      out.push('الموبايل: ' + ph);
      out.push('الفرع: ' + branchSel.value);
      if (mode() === 'delivery') { out.push('العنوان: ' + addr.value.trim()); }
      if (fNotes.value.trim()) { out.push('ملاحظات: ' + fNotes.value.trim()); }
      return out.join('\n');
    }

    var fb = $('#fallback'), fbLink = $('#fallbackLink');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!readCart().length) { return; }
      var ph = validate();
      if (!ph) { return; }
      var url = 'https://wa.me/' + Z.phoneIntl + '?text=' + encodeURIComponent(buildMessage(ph));
      var a = el('a', { href: url, target: '_blank', rel: 'noopener noreferrer' });
      a.style.display = 'none';
      doc.body.appendChild(a);
      a.click();
      doc.body.removeChild(a);
      fbLink.setAttribute('href', url);
      fb.hidden = false;
    });

    refreshCart();
  }

  /* ---------- boot ---------- */
  function boot() {
    $$('[data-phone]').forEach(function (a) {
      a.setAttribute('href', 'tel:+' + Z.phoneIntl);
    });
    $$('[data-wa]').forEach(function (a) {
      a.setAttribute('href', 'https://wa.me/' + Z.phoneIntl);
    });
    if (page === 'home') { renderMenu(); initHero(); initReveal(); }
    if (page === 'items') { initItems(); }
    if (page === 'order') { initOrder(); }
    refreshCart();
  }
  if (doc.readyState === 'loading') { doc.addEventListener('DOMContentLoaded', boot); } else { boot(); }
})();
