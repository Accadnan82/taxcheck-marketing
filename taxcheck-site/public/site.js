/* TaxCheck marketing site — motion + widgets (anime.js v4 UMD global `anime`) */
(function () {
  'use strict';
  var A = window.anime;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var rtl = document.documentElement.dir === 'rtl';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fmt = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format;
  var on = function (el, ev, fn) { if (el) el.addEventListener(ev, fn); };

  // Marketing intent only. Never send text, addresses, query strings or tax records.
  function intent(action, plan) {
    try {
      if (Array.isArray(window.dataLayer)) window.dataLayer.push({
        event: 'taxcheck_intent', action: action, language: rtl ? 'ar' : 'en',
        page_type: document.body.dataset.route, plan: plan || ''
      });
    } catch (ignored) { /* Tracking must never block the visitor. */ }
  }
  on(document, 'click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var u = new URL(a.href, location.href);
    if (u.hostname === 'app.taxcheck.ae' && u.searchParams.get('auth') === 'signup') intent('signup_click');
    else if (u.hostname === 'wa.me') intent('whatsapp_click');
    else if (u.origin === location.origin && /^\/(ar\/)?demo$/.test(u.pathname)) intent('demo_click');
    else if (u.origin === location.origin && /^\/(ar\/)?contact$/.test(u.pathname)) {
      var plan = u.searchParams.get('plan');
      if (['Basic','Professional','Firm'].includes(plan)) intent('subscription_click', plan);
    }
  });

  // Academy. Only the selected MP4 is attached to the player.
  var academy = $('[data-academy]');
  if (academy) (function () {
    var lessons = $$('[data-lesson]', academy);
    var player = $('video', academy);
    var heading = $('#ac-title', academy);
    var previous = $('[data-prev]', academy);
    var next = $('[data-next]', academy);
    var search = $('input[type=search]', academy);
    var current = 0;
    var normalize = function (s) {
      return s.toLowerCase().replace(/[\u064B-\u065F]/g, '').replace(/[إأآ]/g, 'ا').trim();
    };
    function choose(index, manual) {
      if (index < 0 || index >= lessons.length) return;
      var link = lessons[index];
      lessons[current].removeAttribute('aria-current');
      current = index;
      link.setAttribute('aria-current', 'true');
      if (player.getAttribute('src') !== link.getAttribute('href')) {
        player.pause();
        player.src = link.getAttribute('href');
      }
      heading.textContent = link.children[1].textContent;
      $('[data-number]', academy).textContent = link.children[0].textContent;
      $('#ac-steps', academy).replaceChildren(link.nextElementSibling.content.cloneNode(true));
      previous.disabled = index === 0;
      next.disabled = index === lessons.length - 1;
      if (location.protocol !== 'file:') {
        var url = new URL(location.href);
        url.searchParams.set('lesson', link.dataset.lesson);
        if (manual) history.replaceState(null, '', url.href);
        $$('.acts .pill, .mnav-acts .pill').forEach(function (toggle) {
          var other = new URL(toggle.href);
          other.searchParams.set('lesson', link.dataset.lesson);
          toggle.href = other.href;
        });
      }
      if (manual) {
        heading.focus({ preventScroll: true });
        $('#lesson', academy).scrollIntoView({block:'start', behavior: 'instant'});
        if (!link.parentElement.hidden) {
          var list = link.parentElement.parentElement;
          list.scrollTop += link.getBoundingClientRect().top - list.getBoundingClientRect().top - list.clientHeight / 3;
        }
      }
    }
    lessons.forEach(function (link, i) {
      on(link, 'click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        choose(i, true);
      });
    });
    on(previous, 'click', function () { choose(current - 1, true); });
    on(next, 'click', function () { choose(current + 1, true); });
    on(search, 'input', function () {
      var query = normalize(search.value);
      var matches = 0;
      lessons.forEach(function (link) {
        var show = normalize(link.textContent + ' ' + link.nextElementSibling.content.textContent).includes(query);
        link.parentElement.hidden = !show;
        if (show) matches++;
      });
      $('[role=status]', academy).hidden = matches > 0;
    });
    var requested = new URLSearchParams(location.search).get('lesson');
    choose(Math.max(0, lessons.findIndex(function (link) { return link.dataset.lesson === requested; })), false);
    $('.ac-actions', academy).hidden = search.hidden = false;
    on(player, 'ended', function () { intent('academy_lesson_finished'); });
    on($('[data-ac-sample]', academy), 'click', function () { intent('academy_sample_click'); });
  })();

  // ---------- header ----------
  var hdr = $('#hdr');
  var onScrollHdr = function () { if (hdr) hdr.classList.toggle('scrolled', window.scrollY > 24); };
  window.addEventListener('scroll', onScrollHdr, { passive: true }); onScrollHdr();
  var menuBtn = $('#menuBtn'), mnav = $('#mnav');
  on(menuBtn, 'click', function () {
    var open = mnav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  $$('#mnav a').forEach(function (a) { on(a, 'click', function () { mnav.classList.remove('open'); }); });

  // ---------- count-up ----------
  function countUp(span, delay) {
    if (span.__done) return; span.__done = true;
    var to = parseFloat(span.getAttribute('data-count')), pre = span.getAttribute('data-prefix') || '', suf = span.getAttribute('data-suffix') || '';
    if (reduced || !A) { span.textContent = pre + fmt(to) + suf; return; }
    var o = { v: 0 }, last;
    function draw(value) {
      var n = Math.round(value);
      if (last !== n) span.textContent = pre + fmt(n) + suf;
      last = n;
    }
    A.animate(o, { v: to, duration: 650, delay: delay || 0, ease: 'outExpo',
      onUpdate: function () { draw(o.v); }, onComplete: function () { draw(to); } });
  }
  function growBars(root, delay) {
    $$('[data-w]', root).forEach(function (b, i) {
      b.style.width = b.getAttribute('data-w') + '%';
      if (reduced || !b.animate) return;
      b.style.transformOrigin = rtl ? 'right' : 'left';
      b.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
        { duration: 480, delay: (delay || 0) + Math.min(i, 4) * 40, easing: 'ease-out', fill: 'backwards' });
    });
  }

  // Keep the content visible by default. Never overwrite card hover transforms.
  function enter(el, i) {
    if (reduced || !el.animate) return;
    el.animate([{ opacity: 0.65, translate: '0 8px' }, { opacity: 1, translate: '0 0' }],
      { duration: 320, delay: Math.min(i, 3) * 35, easing: 'ease-out', fill: 'backwards' });
  }
  $$('[data-hero]').forEach(enter);
  function revealed(el, i) {
    enter(el, i);
    $$('[data-count]', el).forEach(function (s, j) { countUp(s, Math.min(j, 4) * 35); });
    if (el.hasAttribute('data-count')) countUp(el, 0);
    growBars(el, 0);
  }
  var rvs = $$('[data-rv]');
  if (!reduced && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      var i = 0;
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        revealed(en.target, i++);
      });
    }, { rootMargin: '120px 0px' });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(revealed);
  }

  if (!reduced && window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('.spot').forEach(function (card) {
      var frame, x, y;
      card.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        x = e.clientX; y = e.clientY;
        if (frame) return;
        frame = requestAnimationFrame(function () {
          frame = null;
          var r = card.getBoundingClientRect();
          card.style.setProperty('--mx', (x - r.left) + 'px');
          card.style.setProperty('--my', (y - r.top) + 'px');
        });
      });
    });
  }

  // ---------- FAQ ----------
  $$('.faq .q button').forEach(function (btn) {
    on(btn, 'click', function () {
      var q = btn.parentElement, open = q.classList.contains('open');
      $$('.faq .q').forEach(function (x) { x.classList.remove('open'); $('button', x).setAttribute('aria-expanded', 'false'); });
      if (!open) { q.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  });

  // ---------- tabs ----------
  $$('.tabs').forEach(function (tabs) {
    var scope = tabs.parentElement;
    $$('button[data-tab]', tabs).forEach(function (b) {
      on(b, 'click', function () {
        $$('button[data-tab]', tabs).forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-selected', 'false'); });
        b.classList.add('on'); b.setAttribute('aria-selected', 'true');
        $$('.tabpane', scope).forEach(function (p) {
          var show = p.getAttribute('data-pane') === b.getAttribute('data-tab');
          p.hidden = !show;
          if (show && !reduced && A) A.animate(p, { opacity: [0, 1], translateY: [10, 0], duration: 400, ease: 'outCubic' });
        });
      });
    });
  });

  // ---------- modal ----------
  $$('[data-open]').forEach(function (b) {
    on(b, 'click', function () {
      var m = document.getElementById(b.getAttribute('data-open'));
      if (!m) return; m.hidden = false; m.classList.add('open');
      if (!reduced && A) A.animate($('.box', m), { opacity: [0, 1], scale: [0.94, 1], duration: 380, ease: 'outCubic' });
      var x = $('[data-close]', m); if (x) x.focus();
    });
  });
  $$('.modal').forEach(function (m) {
    var close = function () { m.classList.remove('open'); m.hidden = true; };
    $$('[data-close]', m).forEach(function (x) { on(x, 'click', close); });
    on(m, 'click', function (e) { if (e.target === m) close(); });
    on(document, 'keydown', function (e) { if (e.key === 'Escape') close(); });
  });

  // ---------- risk wizard ----------
  var wiz = $('#wiz');
  if (wiz) {
    var steps = $$('.step', wiz), total = steps.length, max = +wiz.getAttribute('data-max') || 1;
    var cur = 0, answers = [], pending = false;
    var back = $('.prev-step', wiz);
    on(back, 'click', function () {
      if (!pending && cur > 0) showStep(--cur);
    });
    var curEl = $('.cur', wiz), pctEl = $('.pct', wiz), barEl = $('.bar b', wiz);
    function setProg(i) {
      curEl.textContent = Math.min(i + 1, total);
      var pct = Math.round((i / total) * 100);
      pctEl.textContent = pct + '%'; barEl.style.width = pct + '%';
    }
    function showStep(i) {
      steps.forEach(function (s, j) { s.hidden = j !== i; });
      if (!reduced && A) A.animate(steps[i], { opacity: [0, 1], translateX: [rtl ? -24 : 24, 0], duration: 420, ease: 'outCubic' });
      back.hidden = i === 0;
      setProg(i);
      var q = $('.q', steps[i]);
      q.tabIndex = -1;
      q.focus({ preventScroll: true });
    }
    function finish() {
      var score = Math.round((answers.reduce(function (s, a) { return s + a.p; }, 0) / max) * 100);
      var level = score <= 25 ? 'low' : score <= 55 ? 'med' : 'high';
      wiz.classList.add('done');
      barEl.style.width = '100%'; pctEl.textContent = '100%';
      $$('.lv', wiz).forEach(function (l) { l.hidden = l.getAttribute('data-level') !== level; });
      var areas = $('.areas', wiz); areas.innerHTML = '';
      var flagged = answers.filter(function (a) { return a.p > 0; });
      flagged.forEach(function (a) { var li = document.createElement('li'); li.textContent = a.q; areas.appendChild(li); });
      if (!flagged.length) { var li0 = document.createElement('li'); li0.textContent = wiz.getAttribute('data-none') || '—'; areas.appendChild(li0); }
      var arc = $('.arc', wiz), sc = $('.score', wiz);
      var off = 283 * (1 - score / 100);
      if (reduced || !A) { arc.style.strokeDashoffset = off; sc.textContent = score; }
      else {
        A.animate(arc, { strokeDashoffset: [283, off], duration: 1200, ease: 'outCubic', delay: 200 });
        var o = { v: 0 }; A.animate(o, { v: score, duration: 1200, delay: 200, ease: 'outCubic', onUpdate: function () { sc.textContent = Math.round(o.v); } });
        A.animate($('.result', wiz), { opacity: [0, 1], translateY: [16, 0], duration: 500, ease: 'outCubic' });
      }
      back.hidden = true;
      var rep = $('.report', wiz);
      var lvl = $('.lv[data-level="' + level + '"] .level', wiz).textContent;
      var body = [rep.getAttribute('data-subject'), lvl + ' — ' + score + '%',
        $('.lv[data-level="' + level + '"] .next', wiz).textContent,
        rtl ? 'نتيجة أولية للتوضيح فقط وليست استشارة ضريبية.' : 'Illustrative only. Not tax advice.',
        answers.map(function (a) { return a.q + ' — ' + a.l; }).join('\n')
      ].join('\n\n');
      rep.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent('\uFEFF' + body);
    }
    steps.forEach(function (s, i) {
      $$('.opt', s).forEach(function (opt) {
        on(opt, 'click', function () {
          if (pending) return;
          pending = true;
          $$('.opt', s).forEach(function (o) { o.classList.remove('on'); });
          opt.classList.add('on');
          answers[i] = { p: +opt.getAttribute('data-p'), q: $('.q', s).textContent, l: $('span', opt).textContent };
          setTimeout(function () { pending = false; if (i + 1 < total) { cur = i + 1; showStep(cur); } else finish(); }, 320);
        });
      });
    });
    on($('.restart', wiz), 'click', function () {
      answers = []; cur = 0; wiz.classList.remove('done');
      $$('.opt', wiz).forEach(function (o) { o.classList.remove('on'); });
      showStep(0);
    });
    setProg(0);
  }

  // ---------- AI assistant demo ----------
  var ask = $('#ask'), acard = $('#acard');
  if (ask && acard) {
    var input = $('#askInput'), rows = $$('.row', acard);
    function runAsk() {
      ask.classList.add('busy'); acard.classList.remove('show');
      rows.forEach(function (r) { r.classList.remove('in'); r.style.opacity = ''; });
      var conf = $('[data-w]', acard); if (conf) conf.style.width = '0';
      var cnt = $('[data-count]', acard); if (cnt) { cnt.__done = false; cnt.textContent = '0%'; }
      setTimeout(function () {
        ask.classList.remove('busy'); acard.classList.add('show');
        if (reduced || !A) { rows.forEach(function (r) { r.classList.add('in'); }); growBars(acard, 0); if (cnt) countUp(cnt, 0); return; }
        A.animate(acard, { opacity: [0, 1], translateY: [16, 0], duration: 500, ease: 'outCubic' });
        rows.forEach(function (r, i) { setTimeout(function () { r.classList.add('in'); A.animate(r, { opacity: [0, 1], translateY: [10, 0], duration: 420, ease: 'outCubic' }); if (i === 3) { growBars(acard, 100); if (cnt) countUp(cnt, 100); } }, 200 + i * 180); });
      }, reduced ? 50 : 1400);
    }
    on($('#askBtn'), 'click', runAsk);
    on(input, 'keydown', function (e) { if (e.key === 'Enter') runAsk(); });
    $$('.chip', ask).forEach(function (c) { on(c, 'click', function () { input.value = c.getAttribute('data-q'); runAsk(); }); });
    setTimeout(runAsk, 900);
  }

  // ---------- accountants table ----------
  var tpTable = $('#tpTable');
  if (tpTable) {
    var search = $('#tpSearch'), filter = $('#tpFilter'), selEl = $('#tpSel b'), assign = $('#tpAssign'), exp = $('#tpExport'), toast = $('#tpToast'), empty = $('#tpEmpty');
    var trs = $$('tbody tr', tpTable);
    var reviewer = $('#tpReviewer'), high = $('#tpHigh'), timerId;
    var exportLabel = toast.textContent;
    function reportStatus(label) {
      clearTimeout(timerId);
      toast.textContent = label;
      toast.classList.add('show');
      timerId = setTimeout(function () { toast.classList.remove('show'); }, 3200);
    }
    function applyFilter() {
      var q = (search.value || '').toLowerCase().trim(), f = filter.value;
      var shown = 0;
      trs.forEach(function (r) {
        var ok = (!q || r.getAttribute('data-name').indexOf(q) >= 0 || r.textContent.toLowerCase().indexOf(q) >= 0) && (!f || r.getAttribute('data-risk') === f);
        r.hidden = !ok;
        if (ok) shown++;
        else $('input', r).checked = false;
      });
      empty.hidden = shown > 0;
      high.setAttribute('aria-pressed', String(f === 'high'));
      updateSel();
    }
    function updateSel() {
      var n = 0;
      trs.forEach(function (r) { var c = $('input', r); r.classList.toggle('sel', c.checked); if (c.checked) n++; });
      selEl.textContent = n; exp.disabled = n === 0;
      assign.disabled = n === 0 || !reviewer.value;
    }
    on(search, 'input', applyFilter); on(filter, 'change', applyFilter);
    trs.forEach(function (r) { on($('input', r), 'change', updateSel); });
    on(high, 'click', function () {
      filter.value = filter.value === 'high' ? '' : 'high';
      applyFilter();
    });
    on(reviewer, 'change', updateSel);
    function selectedRows() {
      return trs.filter(function (r) { return !r.hidden && $('input', r).checked; });
    }
    on(assign, 'click', function () {
      if (!reviewer.value) return;
      selectedRows().forEach(function (r) { r.children[6].textContent = reviewer.value; });
      reportStatus((rtl ? 'المراجع الآن: ' : 'Reviewer updated: ') + reviewer.value);
      applyFilter();
    });
    on(exp, 'click', function () {
      var rows = selectedRows();
      if (!rows.length) return;
      var csv = [tpTable.tHead.rows[0]].concat(rows).map(function (row) {
        return Array.from(row.cells).slice(1).map(function (cell) {
          var v = cell.textContent.trim();
          if (/^[=+@-]/.test(v)) v = "'" + v;
          return '"' + v.replace(/"/g, '""') + '"';
        }).join(',');
      }).join('\r\n');
      var blob = new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' });
      var link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = 'TaxCheck-sample-' + (rtl ? 'ar' : 'en') + '.csv';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(function () { URL.revokeObjectURL(link.href); }, 10000);
      reportStatus(exportLabel);
      intent('sample_export');
    });
    applyFilter();
  }

  // ---------- e-invoicing readiness ----------
  var einv = $('#einvCheck'), score = $('#einvScore');
  if (einv && score) {
    var boxes = $$('input', einv), arcE = $('.arc', score), pctE = $('.pct', score), msg = $('.msg', score);
    var last = 0;
    function updateScore() {
      var n = boxes.filter(function (b) { return b.checked; }).length;
      var pct = Math.round((n / boxes.length) * 100);
      var off = 327 * (1 - pct / 100);
      if (reduced || !A) { arcE.style.strokeDashoffset = off; pctE.textContent = pct; }
      else {
        A.animate(arcE, { strokeDashoffset: off, duration: 700, ease: 'outCubic' });
        var o = { v: last }; A.animate(o, { v: pct, duration: 700, ease: 'outCubic', onUpdate: function () { pctE.textContent = Math.round(o.v); } });
      }
      last = pct;
      msg.textContent = score.getAttribute(pct < 34 ? 'data-low' : pct < 84 ? 'data-mid' : 'data-high');
    }
    boxes.forEach(function (b) { on(b, 'change', updateScore); });
  }

  // ---------- forms ----------
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  $$('form[data-kind]').forEach(function (form) {
    var kind = form.getAttribute('data-kind');
    var box = form.nextElementSibling;
    var direct = kind === 'demo' || kind === 'contact';
    var plan = form.querySelector('[name="plan"]');
    var summary = $('.plan-review', form);
    function updatePlan() {
      if (!plan) return;
      var label = form.querySelector('label[for="f-message"]');
      if (!label.dataset.orig) label.dataset.orig = label.textContent;
      label.textContent = label.dataset.orig + (plan.value ? (rtl ? ' (اختياري)' : ' (optional)') : '');
      if (!summary) return;
      var subscribing = Boolean(plan.value);
      summary.hidden = !subscribing;
      $$('[data-summary]', summary).forEach(function (row) { row.hidden = row.dataset.summary !== plan.value; });
      $('[data-company]', form).hidden = !subscribing;
      var send = $('[data-send]', form);
      send.textContent = subscribing ? (rtl ? 'أرسل طلب الاشتراك' : 'Send subscription request') : send.dataset.default;
      $$('.pill[lang]').forEach(function (link) {
        var url = new URL(link.href);
        if (subscribing) url.searchParams.set('plan', plan.value);
        else url.searchParams.delete('plan');
        url.hash = 'contactForm';
        link.href = url.href;
      });
      var current = new URL(location.href);
      if (subscribing) current.searchParams.set('plan', plan.value);
      else current.searchParams.delete('plan');
      if (current.href !== location.href && location.protocol !== 'file:') history.replaceState(history.state, '', current.href);
      var wrap = label.closest('.field');
      if (wrap && subscribing) wrap.classList.remove('bad');
    }
    if (plan) {
      var selected = new URLSearchParams(location.search).get('plan');
      if (['Basic','Professional','Firm'].includes(selected)) plan.value = selected;
      on(plan, 'change', updatePlan);
      updatePlan();
    }
    var required = { demo: ['name', 'email'], career: ['role', 'name', 'email'], contact: ['name', 'email', 'message'] }[kind] || [];
    function val(name) { var el = form.querySelector('[name="' + name + '"]'); return el ? el.value.trim() : ''; }
    function labelOf(name) { var f = form.querySelector('[data-field="' + name + '"] label, [name="' + name + '"]'); var fld = form.querySelector('[name="' + name + '"]'); var wrap = fld && fld.closest('.field'); var l = wrap && wrap.querySelector('label'); return l ? l.textContent.trim() : name; }
    on(form, 'submit', async function (e) {
      e.preventDefault();
      if (form.getAttribute('aria-busy') === 'true') return;
      var state = $('.form-state', form);
      if (state) state.textContent = '';
      var ok = true;
      required.forEach(function (n) {
        if (n === 'message' && val('plan')) return;
        var v = val(n), bad = !v || (n === 'email' && !emailRe.test(v));
        var wrap = form.querySelector('[data-field="' + n + '"]') || (form.querySelector('[name="' + n + '"]') || {}).closest && form.querySelector('[name="' + n + '"]').closest('.field');
        if (wrap) wrap.classList.toggle('bad', bad);
        if (bad) ok = false;
      });
      if (!ok) { var first = $('.field.bad', form); if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      var lines = [];
      $$('input[name], select[name], textarea[name]', form).forEach(function (el) { if (el.value.trim()) lines.push(labelOf(el.name) + ': ' + el.value.trim()); });
      var subject = form.getAttribute('data-subject') || document.title;
      var text = subject + '\n' + lines.join('\n');
      var wa = $('.wa', box), mail = $('.mail', box);
      if (wa) wa.href = 'https://wa.me/971505523307?text=' + encodeURIComponent(text);
      if (mail) mail.href = 'mailto:info@taxcheck.ae?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
      var echo = $('.echo', box); if (echo) echo.textContent = val('email');
      var endpoint = form.getAttribute('data-endpoint') || window.TC_FORM_ENDPOINT;
      if (direct) {
        var btn = form.querySelector('button[type=submit]');
        var controller = new AbortController();
        var timer = setTimeout(function () { controller.abort(); }, 20000);
        btn.disabled = true;
        if (plan) plan.disabled = true;
        form.setAttribute('aria-busy', 'true');
        state.textContent = rtl ? 'جارٍ إرسال الطلب…' : 'Sending request…';
        try {
          var payload = {
            name: val('name'), email: val('email'), lang: rtl ? 'ar' : 'en',
            kind: val('plan') ? 'subscription' : kind, plan: val('plan'), website: val('website'),
            company: val('plan') ? val('company') : '',
            message: kind === 'contact' ? val('message') : [subject, document.documentElement.lang, val('scope')].filter(Boolean).join(' · ')
          };
          var response = await fetch(endpoint, { method: 'POST', signal: controller.signal,
            headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
          var result = await response.json();
          if (!response.ok || result.success !== true) throw new Error('Unconfirmed');
          var confirmed = $('.plan-confirmed', box);
          if (confirmed) {
            confirmed.hidden = !payload.plan;
            if (payload.plan) $('strong', confirmed).textContent = $('[data-summary="' + payload.plan + '"] strong', summary).textContent;
          }
          var receipt = $('.receipt', box);
          if (receipt) receipt.textContent = result.confirmationSent
            ? (rtl ? 'أرسلنا رسالة تأكيد إلى بريدك.' : 'We sent a confirmation email.')
            : (rtl ? 'طلبك وصل. تعذّر تأكيد إرسال الإيميل، ولا داعي لإعادة الطلب.' : 'We received your request. Email confirmation is unavailable. No need to resubmit.');
          state.textContent = '';
          try { if (Array.isArray(window.dataLayer)) window.dataLayer.push({
            event: 'taxcheck_request_received', request_type: payload.kind, language: payload.lang, plan: payload.plan
          }); } catch (ignored) { /* Analytics must not change submission status. */ }
        } catch (error) {
          state.textContent = rtl ? 'تعذّر تأكيد الاستلام. تحقّق من اتصالك أو تواصل معنا عبر واتساب أو البريد.' :
            'Receipt could not be confirmed. Check your connection or contact us by WhatsApp or email.';
          return;
        } finally {
          clearTimeout(timer);
          btn.disabled = false;
          if (plan) plan.disabled = false;
          form.removeAttribute('aria-busy');
        }
      }
      form.classList.add('sent');
      if (direct) box.focus({ preventScroll: true });
      if (!reduced && A) A.animate(box, { opacity: [0, 1], translateY: [14, 0], duration: 500, ease: 'outCubic' });
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    $$('input, select, textarea', form).forEach(function (el) { on(el, 'input', function () { var w = el.closest('.field'); if (w) w.classList.remove('bad'); }); });
    on($('.again', box), 'click', function () { form.reset(); updatePlan(); form.classList.remove('sent');  form.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  });

  // ---------- careers: pick a role ----------
  $$('#roles .role').forEach(function (r) {
    on(r, 'click', function () {
      var sel = $('#f-role'); if (sel) { sel.value = r.getAttribute('data-role'); sel.closest('.field').classList.remove('bad'); }
      var apply = $('#apply'); if (apply) apply.scrollIntoView({ behavior: 'smooth', block: 'start' });
      var name = $('#f-name'); if (name) setTimeout(function () { name.focus(); }, 500);
    });
  });
})();
