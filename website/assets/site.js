// Shared header/navigation and footer. Include with <script src="assets/site.js" defer></script>
// and put <header class="site-header" id="siteHeader"></header> at the top of <body>.
(function () {
  'use strict';
  var NAV = [
    { href: 'index.html', label: 'Map' },
    { href: 'county.html', label: 'Your county' },
    { href: 'bill.html', label: 'Draft bill' },
    { href: 'deaths.html', label: 'Contested deaths' },
    { href: 'laws.html', label: 'Old laws tracker' },
    { href: 'history.html', label: 'History' },
    { href: 'learn.html', label: 'Learn' },
    { href: 'flashcards.html', label: 'Flash cards' },
    { href: 'stories.html', label: 'Stories' },
    { href: 'data.html', label: 'Data' },
    { href: 'volunteer.html', label: 'Volunteer' },
    { href: 'act.html', label: 'Take action', cta: true }
  ];
  var page = (location.pathname.split('/').pop() || 'index.html');

  var header = document.getElementById('siteHeader');
  if (header) {
    var main = document.querySelector('main');
    if (main) {
      if (!main.id) main.id = 'main';
      if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1');
      var skip = document.createElement('a'); skip.className = 'skip-link'; skip.href = '#' + main.id; skip.textContent = 'Skip to main content';
      document.body.insertBefore(skip, document.body.firstChild);
    }
    header.className = 'site-header';
    var links = NAV.map(function (n) {
      var current = (n.href === page || (page === 'module.html' && n.href === 'learn.html')) ? ' aria-current="page"' : '';
      return '<a href="' + n.href + '"' + current + (n.cta ? ' class="cta"' : '') + '>' + n.label + '</a>';
    }).join('');
    header.innerHTML =
      '<div class="bar">' +
      '<a class="site-brand" href="index.html" aria-label="Federal CAREN Act home"><span class="mark" aria-hidden="true">CA</span><span>Federal CAREN Act</span></a>' +
      '<a class="site-search" href="search.html" aria-label="Search the site" title="Search"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg></a>' +
      '<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="siteNav">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>Menu</button>' +
      '<nav class="site-nav" id="siteNav" aria-label="Main">' + links + '</nav></div>';
    var toggle = header.querySelector('.nav-toggle');
    var nav = header.querySelector('.site-nav');
    function setOpen(open) {
      nav.classList.toggle('open', open);
      document.body.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.lastChild.textContent = open ? 'Close' : 'Menu';
    }
    toggle.addEventListener('click', function () { setOpen(!nav.classList.contains('open')); });
    // Collapse to the menu button whenever the links don't fit (e.g. longer translated labels).
    var bar = header.querySelector('.bar');
    window.CarenFitHeader = function () {
      header.classList.remove('compact');
      if (bar.scrollWidth > bar.clientWidth + 1) header.classList.add('compact');
    };
    window.addEventListener('resize', window.CarenFitHeader);
    setTimeout(window.CarenFitHeader, 0);
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); toggle.focus(); } });
  }

  // "63% people of color (Asian 35%, Hispanic 16%)": list groups largest first, and stop once the groups
  // shown add up to at least half of all people of color, or once both Black and Hispanic have been shown.
  function pct(v) { return (v >= 9.95 || v === 0 ? Math.round(v) : Math.round(v * 10) / 10) + '%'; }
  window.CarenRace = {
    pct: pct,
    // groups: { Black: 4.7, Hispanic: 16.2, Asian: 34.9, ... } as percentages of the whole population
    describe: function (minority, groups) {
      var list = Object.keys(groups).map(function (k) { return [k, Number(groups[k]) || 0]; })
        .filter(function (g) { return g[1] > 0; }).sort(function (a, b) { return b[1] - a[1]; });
      var shown = [], sum = 0, sawB = false, sawH = false;
      for (var i = 0; i < list.length; i++) {
        shown.push(list[i][0] + ' ' + pct(list[i][1]));
        sum += list[i][1];
        if (list[i][0] === 'Black') sawB = true;
        if (list[i][0] === 'Hispanic') sawH = true;
        if (sum >= minority / 2 || (sawB && sawH)) break;
      }
      return pct(minority) + ' people of color' + (shown.length ? ' (' + shown.join(', ') + ')' : '');
    },
    // counties.json row -> groups
    fromCounty: function (r) { return { Black: r[7], Hispanic: r[8], Asian: r[15], 'Native American': r[16], 'Pacific Islander': r[17], 'Other or multiracial': r[18] }; },
    // districts.json entry -> groups
    fromDistrict: function (d) { return { Black: d[2], Hispanic: d[3], Asian: d[4], 'Native American': d[5], 'Pacific Islander': d[6], 'Other or multiracial': d[7] }; }
  };

  var footer = document.getElementById('siteFooter');
  if (footer) {
    footer.className = 'site-footer';
    footer.innerHTML =
      '<div class="foot-feedback"><button type="button" class="btn secondary" data-feedback>Feedback and suggestions</button> <span>Spotted an error, have a source, or want a topic covered? Tell us, no account needed.</span></div>' +
      '<div><a href="https://github.com/ProDataMan/CAREN-Act">GitHub</a>·<a href="../docs/SF-CAREN-Act.pdf" download>Original SF ordinance (PDF)</a>·<a href="data.html">Data &amp; methodology</a>·<a href="brief.html">Brief for lawmakers</a>·<a href="press.html">Press</a>·<a href="privacy.html">Privacy</a></div>' +
      '<div style="margin-top:6px">Public data from EJI, Mapping Police Violence, FBI, CDC, U.S. Census Bureau and Mapping Inequality. Verify with primary sources.</div>';
  }
})();

// ---------------------------------------------------------------- Languages (hub and spoke)
// English text in the pages is the hub. Each other language is a spoke file, i18n/<lang>.json, that maps
// English strings to translations ("strings"), plus regex "patterns" for text with numbers. Anything missing
// stays in English. The language comes from ?lang=, then the visitor's saved choice, then the browser locale.
(function () {
  'use strict';
  var LANGS = { en: 'English', es: 'Español' };
  var KEY = 'caren-lang';
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(l) { try { localStorage.setItem(KEY, l); } catch (e) { /* ignore */ } }
  var q = /[?&]lang=([a-z]{2})/.exec(location.search);
  var lang = q && LANGS[q[1]] ? q[1] : saved();
  if (q && LANGS[q[1]]) save(q[1]);
  if (!lang || !LANGS[lang]) {
    var nav = (navigator.languages && navigator.languages[0]) || navigator.language || 'en';
    lang = /^es\b/i.test(nav) ? 'es' : 'en';
  }
  document.documentElement.lang = lang;
  var api = window.CarenI18n = { lang: lang, langs: LANGS, t: function (s) { return s; }, ready: Promise.resolve(), set: function (l) { save(l); var u = new URL(location.href); u.searchParams.delete('lang'); location.href = u.toString(); } };

  // Language selector in the header (every page that has the shared header).
  var bar = document.querySelector('#siteHeader .bar');
  if (bar) {
    var sel = document.createElement('select');
    sel.className = 'lang-select'; sel.setAttribute('aria-label', lang === 'es' ? 'Idioma' : 'Language'); sel.setAttribute('translate', 'no');
    Object.keys(LANGS).forEach(function (k) { var o = document.createElement('option'); o.value = k; o.textContent = LANGS[k]; if (k === lang) o.selected = true; sel.appendChild(o); });
    sel.addEventListener('change', function () { api.set(sel.value); });
    var toggle = bar.querySelector('.nav-toggle');
    bar.insertBefore(sel, toggle);
    if (window.CarenFitHeader) window.CarenFitHeader();
  }
  if (lang === 'en') return;

  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, CODE: 1, PRE: 1, NOSCRIPT: 1 };
  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  var dict = {}, patterns = [];
  var norm = function (s) { return s.replace(/\s+/g, ' ').trim(); };
  function tr(s) {
    var k = norm(s);
    if (!k) return null;
    if (Object.prototype.hasOwnProperty.call(dict, k)) return dict[k];
    for (var i = 0; i < patterns.length; i++) if (patterns[i][0].test(k)) return k.replace(patterns[i][0], patterns[i][1]);
    return null;
  }
  api.t = function (s) { var r = tr(String(s)); return r == null ? s : r; };
  function skip(el) {
    for (var e = el; e && e.nodeType === 1; e = e.parentNode) {
      if (SKIP[e.tagName] || e.getAttribute('translate') === 'no' || e.classList.contains('notranslate')) return true;
    }
    return false;
  }
  function doText(n) {
    if (!n.nodeValue || !/[A-Za-z]/.test(n.nodeValue) || skip(n.parentNode)) return;
    var r = tr(n.nodeValue);
    // Only write when the text changes: writing fires the observer again, and an unchanged write would loop forever.
    if (r != null && r !== norm(n.nodeValue)) { var m = /^(\s*)[\s\S]*?(\s*)$/.exec(n.nodeValue); n.nodeValue = m[1] + r + m[2]; }
  }
  function doEl(el) {
    if (el.nodeType !== 1 || skip(el)) return;
    ATTRS.forEach(function (a) { var v = el.getAttribute(a); if (v) { var r = tr(v); if (r != null && r !== v) el.setAttribute(a, r); } });
    if (el.tagName === 'INPUT' && /^(button|submit)$/i.test(el.type) && el.value) { var r = tr(el.value); if (r != null) el.value = r; }
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    var n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) doText(n);
      else if (n !== el) ATTRS.forEach(function (a) { var v = n.getAttribute(a); if (v && !skip(n)) { var r = tr(v); if (r != null && r !== v) n.setAttribute(a, r); } });
    }
  }
  function run() {
    var t = tr(document.title); if (t != null) document.title = t;
    var md = document.querySelector('meta[name="description"]'); if (md) { var d = tr(md.content); if (d != null) md.content = d; }
    doEl(document.body);
    if (window.CarenFitHeader) window.CarenFitHeader();
    new MutationObserver(function (list) {
      list.forEach(function (m) {
        if (m.type === 'characterData') doText(m.target);
        else m.addedNodes.forEach(function (n) { if (n.nodeType === 3) doText(n); else doEl(n); });
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  document.documentElement.classList.add('i18n-pending');
  var reveal = function () { document.documentElement.classList.remove('i18n-pending'); };
  setTimeout(reveal, 1500);
  api.ready = fetch('i18n/' + lang + '.json').then(function (r) { return r.json(); }).then(function (j) {
    dict = j.strings || {};
    patterns = (j.patterns || []).map(function (p) { return [new RegExp(p[0]), p[1]]; });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
  }).catch(function (e) { console.warn('[i18n]', e); }).then(reveal);
})();

// ---------------------------------------------------------------- Usage counts (privacy-respecting)
// Sends the page name (and, for milestones, an event name like "read:rights") to the campaign server, which
// keeps only daily totals: no cookies, IP addresses, device IDs or user IDs. Skipped entirely when the
// browser sends Do Not Track or Global Privacy Control. See privacy.html.
(function () {
  'use strict';
  var off = navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl === true;
  var local = /^localhost$|^127\./.test(location.hostname);
  var base = /azurecontainerapps\.io$/.test(location.hostname) ? '' : 'https://caren-act-server.calmpebble-c668572f.centralus.azurecontainerapps.io';
  function send(o) {
    if (off || local) return;
    o.lang = (window.CarenI18n && window.CarenI18n.lang) || 'en';
    var body = JSON.stringify(o);
    try {
      if (navigator.sendBeacon) navigator.sendBeacon(base + '/api/hit', new Blob([body], { type: 'text/plain' }));
      else fetch(base + '/api/hit', { method: 'POST', body: body, keepalive: true, mode: 'no-cors' });
    } catch (e) { /* ignore */ }
  }
  window.CarenStats = { event: function (name) { if (/^[a-z]+:[a-z0-9-]{1,40}$/.test(name)) send({ event: name }); } };
  var page = location.pathname.split('/').pop() || 'index.html';
  var ref = '';
  try { if (document.referrer) { var h = new URL(document.referrer).hostname; if (h && h !== location.hostname) ref = h.toLowerCase(); } } catch (e) { /* ignore */ }
  var mod = /[?&]m=([a-z0-9-]+)/.exec(location.search);
  send({ page: page, module: mod ? mod[1] : undefined, ref: ref || undefined });
})();

// ---------------------------------------------------------------- Offline support (see sw.js)
(function () {
  'use strict';
  var head = document.head;
  if (!document.querySelector('link[rel="manifest"]')) { var l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.webmanifest'; head.appendChild(l); }
  if (!document.querySelector('meta[name="theme-color"]')) { var t = document.createElement('meta'); t.name = 'theme-color'; t.content = '#0e2a47'; head.appendChild(t); }
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { /* ignore */ }); });
  }
  var bar = null;
  function status() {
    if (navigator.onLine) { if (bar) { bar.remove(); bar = null; } if (window.CarenLearn) window.CarenLearn.sync(); return; }
    if (bar) return;
    bar = document.createElement('div'); bar.className = 'offline-bar'; bar.setAttribute('role', 'status');
    bar.innerHTML = 'You’re offline. Saved lessons still work, and your progress will sync when you reconnect. <a href="offline.html">Saved lessons</a>';
    document.body.insertBefore(bar, document.body.firstChild.nextSibling);
  }
  window.addEventListener('online', status); window.addEventListener('offline', status);
  if (!navigator.onLine) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', status); else status(); }
})();

// ---------------------------------------------------------------- Feedback and suggestions (every page)
// A "Feedback" button (corner of every page, and in the footer) opens one short form. Submissions go to the
// campaign server (POST /api/feedback, stored in the database, reviewed on admin.html). If the server can't be
// reached, the visitor can post the same text on GitHub instead (public).
// Other scripts can open it with context: CarenFeedback.open({ kind: 'update', module: 'courts', section: 'Bail' }).
(function () {
  'use strict';
  if (!document.getElementById('siteHeader')) return; // embeds and bare pages
  var AZURE = 'https://caren-act-server.calmpebble-c668572f.centralus.azurecontainerapps.io';
  var base = /azurecontainerapps\.io$|^localhost$|^127\./.test(location.hostname) ? '' : AZURE;
  var KINDS = [
    ['correction', 'Something is wrong or needs a source'],
    ['topic', 'Suggest a new topic or lesson'],
    ['update', 'Add to or update a lesson'],
    ['map', 'Map data or a place we missed'],
    ['site', 'Something on the site isn’t working'],
    ['press', 'Press, partnership or speaking request'],
    ['privacy', 'Privacy or data deletion request'],
    ['other', 'Something else']
  ];
  var ctx = {}, dlg = null, opener = null;
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function build() {
    dlg = document.createElement('dialog');
    dlg.className = 'fb-dialog'; dlg.setAttribute('aria-labelledby', 'fbTitle');
    dlg.innerHTML =
      '<form id="fbForm" novalidate>' +
      '<div class="fb-head"><h2 id="fbTitle">Feedback and suggestions</h2><button type="button" class="fb-x" id="fbClose" aria-label="Close">×</button></div>' +
      '<p class="note">We read every message. Corrections with a source help most. No account needed.</p>' +
      '<label for="fbKind">What is it about?</label><select id="fbKind">' + KINDS.map(function (k) { return '<option value="' + k[0] + '">' + k[1] + '</option>'; }).join('') + '</select>' +
      '<p class="fb-about" id="fbAbout" hidden></p>' +
      '<label for="fbMsg">Your message</label><textarea id="fbMsg" rows="6" required></textarea>' +
      '<label for="fbSrc">A source or link <span class="note">(optional)</span></label><input id="fbSrc" type="url" inputmode="url" placeholder="https://">' +
      '<div class="fb-row"><div><label for="fbName">Name <span class="note">(optional)</span></label><input id="fbName" maxlength="80" autocomplete="name"></div>' +
      '<div><label for="fbEmail">Email <span class="note">(optional, for a reply)</span></label><input id="fbEmail" type="email" maxlength="320" autocomplete="email"></div></div>' +
      '<p class="note">Your email is never published or shared. See <a href="privacy.html">privacy</a>.</p>' +
      '<input id="fbWebsite" tabindex="-1" autocomplete="off" aria-hidden="true" class="fb-hp">' +
      '<p class="fb-msg" id="fbStatus" role="status" aria-live="polite"></p>' +
      '<div class="fb-actions"><button class="btn" type="submit" id="fbSend">Send</button><button class="btn secondary" type="button" id="fbCancel">Cancel</button></div>' +
      '</form>';
    document.body.appendChild(dlg);
    var $ = function (id) { return document.getElementById(id); };
    function close() { dlg.close(); }
    $('fbClose').addEventListener('click', close);
    $('fbCancel').addEventListener('click', close);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
    dlg.addEventListener('close', function () { if (opener && opener.focus) opener.focus(); });
    $('fbForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = $('fbMsg').value.trim(), st = $('fbStatus'), email = $('fbEmail').value.trim(), src = $('fbSrc').value.trim();
      st.className = 'fb-msg';
      if (msg.length < 5) { st.textContent = 'Please write a few words.'; st.className = 'fb-msg err'; $('fbMsg').focus(); return; }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { st.textContent = 'That email address doesn’t look right.'; st.className = 'fb-msg err'; $('fbEmail').focus(); return; }
      if (src && !/^https?:\/\//.test(src)) src = 'https://' + src;
      var body = { kind: $('fbKind').value, page: location.pathname.split('/').pop() + location.search, module: ctx.module || '', section: ctx.section || '',
        message: msg, source_url: src, name: $('fbName').value.trim(), contact_email: email, website: $('fbWebsite').value,
        lang: (window.CarenI18n && window.CarenI18n.lang) || 'en' };
      var btn = $('fbSend'); btn.disabled = true; st.textContent = 'Sending…';
      var headers = { 'Content-Type': 'application/json' };
      try { var t = localStorage.getItem('caren_token'); if (base && t) headers.Authorization = 'Bearer ' + t; } catch (err) { /* ignore */ }
      fetch(base + '/api/feedback', { method: 'POST', headers: headers, body: JSON.stringify(body), credentials: base ? 'omit' : 'same-origin' })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var x = new Error(j.error || ''); x.status = r.status; throw x; } return j; }); })
        .then(function () {
          $('fbForm').reset(); ctx = {};
          $('fbAbout').hidden = true;
          st.textContent = 'Thank you. Your message was sent.' + (email ? ' We’ll reply by email if we have questions.' : '');
          st.className = 'fb-msg ok';
          if (window.CarenStats) CarenStats.event('feedback:' + body.kind);
        })
        .catch(function (err) {
          if (err.status === 400) { st.textContent = err.message; st.className = 'fb-msg err'; return; }
          var title = '[Feedback] ' + (KINDS.filter(function (k) { return k[0] === body.kind; })[0] || ['', ''])[1];
          var text = msg + (src ? '\n\nSource: ' + src : '') + '\n\nPage: ' + body.page + (body.section ? ' (' + body.section + ')' : '');
          st.innerHTML = 'The campaign server couldn’t be reached. Please try again in a minute, or <a target="_blank" rel="noopener" href="https://github.com/ProDataMan/CAREN-Act/issues/new?title=' +
            encodeURIComponent(title) + '&body=' + encodeURIComponent(text.slice(0, 6000)) + '">post it on GitHub instead</a> (public; needs a free account).';
          st.className = 'fb-msg err';
        })
        .then(function () { btn.disabled = false; });
    });
  }
  function open(o) {
    o = o || {};
    if (!dlg) build();
    opener = document.activeElement;
    var page = window.CarenFeedbackContext || {};
    ctx = { module: o.module || page.module || '', section: o.section || '' };
    var about = o.about || [page.title, o.section].filter(Boolean).join(' › ');
    var ab = document.getElementById('fbAbout');
    ab.hidden = !about; ab.textContent = about ? 'About: ' + about : '';
    document.getElementById('fbKind').value = o.kind || (ctx.module ? 'update' : 'correction');
    if (o.message) document.getElementById('fbMsg').value = o.message;
    var st = document.getElementById('fbStatus'); st.textContent = ''; st.className = 'fb-msg';
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
    document.getElementById(o.kind ? 'fbMsg' : 'fbKind').focus();
  }
  window.CarenFeedback = { open: open };
  var tab = document.createElement('button');
  tab.type = 'button'; tab.className = 'fb-tab'; tab.setAttribute('data-feedback', '');
  tab.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg><span>Feedback</span>';
  document.body.appendChild(tab);
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-feedback]');
    if (!b) return;
    e.preventDefault();
    open({ kind: b.getAttribute('data-kind') || undefined, module: b.getAttribute('data-module') || undefined, section: b.getAttribute('data-section') || undefined });
  });
  if (/[?&#]feedback\b/.test(location.search + location.hash)) open({ kind: (/[?&]kind=([a-z]+)/.exec(location.search) || [])[1] });
})();

// ---- Visitors in Canada: guessed from the device's time zone (or a -CA browser language), read in the browser and never
// sent anywhere. They get a banner pointing to the "Canada and the border" path, Canada cards first in the welcome card,
// and that path first on learn.html. ?region=ca or ?region=us overrides the guess and is remembered on this device.
(function () {
  var CA_ZONES = /^(America\/(St_Johns|Halifax|Glace_Bay|Moncton|Goose_Bay|Toronto|Montreal|Nipigon|Thunder_Bay|Iqaluit|Pangnirtung|Atikokan|Coral_Harbour|Winnipeg|Rainy_River|Resolute|Rankin_Inlet|Regina|Swift_Current|Edmonton|Cambridge_Bay|Yellowknife|Inuvik|Dawson_Creek|Creston|Fort_Nelson|Whitehorse|Dawson|Vancouver|Blanc-Sablon)|Canada\/.+)$/;
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } }
  var m = /[?&]region=(ca|us)\b/.exec(location.search);
  if (m) set('caren-region', m[1]);
  var region = get('caren-region'), guessed = false;
  if (region !== 'ca' && region !== 'us') {
    var tz = ''; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { /* old browser */ }
    var langs = navigator.languages || [navigator.language || ''];
    region = CA_ZONES.test(tz) || langs.some(function (l) { return /-CA$/i.test(l); }) ? 'ca' : 'us';
    guessed = true;
  }
  window.CarenRegion = { code: region, guessed: guessed, canada: region === 'ca', modules: ['canada', 'immigration-economy'] };
  if (region !== 'ca') return;
  var header = document.getElementById('siteHeader');
  var page = location.pathname.split('/').pop() || 'index.html';
  if (!header || /^(admin|embed|offline|brief|class)\.html$/.test(page) || get('caren-region-banner') === 'off') return;
  if (page === 'module.html' && /[?&](m=(canada|immigration-economy)|path=canada)\b/.test(location.search)) return;
  var fr = /^fr/i.test(navigator.language || '');
  var t = fr ? { lead: 'Vous êtes au Canada?', text: 'Commencez par le parcours « Le Canada et la frontière » : l’histoire des Noirs au Canada, et ce que l’immigration change vraiment (prix de l’essence, emplois, logement, criminalité). Leçons en anglais.', go: 'Commencer le parcours', not: 'Pas au Canada?', close: 'Fermer' }
    : { lead: 'Visiting from Canada?', text: 'Start with the Canada and the border path: Black history in Canada, and what immigration really does to gas prices, jobs, housing and crime.', go: 'Start the path', not: 'Not in Canada?', close: 'Close' };
  var bar = document.createElement('div');
  bar.className = 'region-bar'; bar.setAttribute('role', 'region'); bar.setAttribute('aria-label', fr ? 'Pour les visiteurs au Canada' : 'For visitors in Canada');
  if (fr) bar.lang = 'fr';
  bar.innerHTML = '<div class="in"><span class="leaf" aria-hidden="true">🍁</span><p><b>' + t.lead + '</b> ' + t.text + '</p>' +
    '<a class="btn" href="learn.html#path-canada">' + t.go + '</a>' +
    '<button type="button" class="region-not">' + t.not + '</button>' +
    '<button type="button" class="region-x" aria-label="' + t.close + '">×</button></div>';
  bar.addEventListener('click', function (e) {
    if (e.target.closest('.region-not')) { set('caren-region', 'us'); bar.remove(); }
    else if (e.target.closest('.region-x')) { set('caren-region-banner', 'off'); bar.remove(); }
  });
  header.parentNode.insertBefore(bar, header.nextSibling);
})();

// ---- Welcome flash card: on the first page of each visit, a "Did you know?" card from data/flashcards_featured.json,
// with links to the lesson section, its intro podcast and the flash cards page. Off for this device with "Don't show these".
(function () {
  if (!document.getElementById('siteHeader')) return;
  var page = location.pathname.split('/').pop() || 'index.html';
  var force = /[?&]showcard\b/.test(location.search);
  if (!force && (/^(flashcards|admin|embed|offline|brief|class)\.html$/.test(page) || navigator.webdriver)) return;
  if ((window.CarenI18n && window.CarenI18n.lang) === 'es') return;  // card text is English only for now
  function get(k, ss) { try { return (ss ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } }
  function set(k, v, ss) { try { (ss ? sessionStorage : localStorage).setItem(k, v); } catch (e) { /* ignore */ } }
  if (!force && (get('caren-cards-pop') === 'off' || get('caren-card-shown', true))) return;
  set('caren-card-shown', '1', true);
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var cards, cats, box, cur, audio, intros;
  function pick() {
    var seen = []; try { seen = JSON.parse(get('caren-cards-seen') || '[]'); } catch (e) { seen = []; }
    var fresh = cards.filter(function (c) { return seen.indexOf(c.id) < 0; });
    if (!fresh.length) { seen = []; fresh = cards; }
    var R = window.CarenRegion;  // in Canada, the Canada cards come first until each has been seen
    var local = R && R.canada ? fresh.filter(function (c) { return R.modules.indexOf(c.m) >= 0; }) : [];
    if (local.length) fresh = local;
    var c = fresh[Math.floor(Math.random() * fresh.length)];
    seen.push(c.id); set('caren-cards-seen', JSON.stringify(seen.slice(-40)));
    return c;
  }
  function close() { if (audio) audio.pause(); if (box) box.remove(); box = null; }
  function draw(c) {
    cur = c;
    var cat = cats[c.cat] || { name: '', icon: '' };
    var href = 'module.html?m=' + encodeURIComponent(c.m) + (c.s ? '#s' + c.s : '');
    box.innerHTML = '<div class="fc-pop-head"><span>Did you know?</span><button type="button" class="fc-pop-x" aria-label="Close">×</button></div>' +
      '<div class="fc-pop-cat">' + cat.icon + ' ' + esc(cat.name) + '</div>' +
      '<p class="fc-pop-q">' + esc(c.front) + '</p>' +
      '<div class="fc-pop-a" hidden><p>' + esc(c.back) + '</p><p class="fc-pop-from">From lesson ' + c.num + ': ' + esc(c.lesson) + '</p></div>' +
      '<div class="fc-pop-actions"><button type="button" class="btn" data-a="reveal">Show the answer</button>' +
      '<a class="btn secondary" data-a="more" href="' + href + '" hidden>Read more</a>' +
      '<button type="button" class="btn secondary" data-a="listen" hidden>▶ Listen</button>' +
      '<button type="button" class="btn secondary" data-a="next">Next card</button>' +
      '<a class="btn secondary" href="flashcards.html?card=' + encodeURIComponent(c.id) + '&amp;deck=featured">All flash cards</a></div>' +
      '<label class="fc-pop-off"><input type="checkbox" data-a="off"> Don’t show these</label>';
  }
  function listen(btn) {
    var go = function () {
      var it = intros && intros.items && intros.items['lesson:' + cur.m];
      if (!it) { location.href = 'module.html?m=' + encodeURIComponent(cur.m) + '#narr'; return; }
      var v = get('caren-voice') || 'female';
      if (!audio) audio = new Audio();
      if (!audio.paused) { audio.pause(); btn.textContent = '▶ Listen'; return; }
      audio.src = it[v] || it.female || it.male; audio.play(); btn.textContent = '❚❚ Pause';
      audio.onended = function () { btn.textContent = '▶ Listen'; };
      if (window.CarenStats) CarenStats.event('cardpop:listen');
    };
    if (intros) go(); else fetch('audio/en/intros.json').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }).then(function (j) { intros = j; go(); });
  }
  function show() {
    box = document.createElement('aside');
    box.className = 'fc-pop'; box.setAttribute('aria-label', 'Did you know? A Black history flash card');
    draw(pick());
    box.addEventListener('click', function (e) {
      var t = e.target.closest('[data-a], .fc-pop-x'); if (!t) return;
      var a = t.getAttribute('data-a');
      if (t.classList.contains('fc-pop-x')) { close(); return; }
      if (a === 'reveal') {
        box.querySelector('.fc-pop-a').hidden = false; t.hidden = true;
        box.querySelector('[data-a="more"]').hidden = false; box.querySelector('[data-a="listen"]').hidden = false;
        box.querySelector('[data-a="more"]').focus();
        if (window.CarenStats) CarenStats.event('cardpop:reveal');
      } else if (a === 'next') { if (audio) audio.pause(); draw(pick()); box.querySelector('[data-a="reveal"]').focus(); }
      else if (a === 'listen') listen(t);
      else if (a === 'more' && window.CarenStats) CarenStats.event('cardpop:more');
    });
    box.addEventListener('change', function (e) { if (e.target.getAttribute('data-a') === 'off') { set('caren-cards-pop', e.target.checked ? 'off' : 'on'); if (e.target.checked) setTimeout(close, 400); } });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    document.body.appendChild(box);
    if (window.CarenStats) CarenStats.event('cardpop:view');
  }
  fetch('data/flashcards_featured.json').then(function (r) { return r.json(); }).then(function (d) {
    cards = d.cards; cats = d.categories;
    if (cards && cards.length) setTimeout(show, force ? 0 : 1200);
  }).catch(function () { /* no card if offline */ });
})();

// ---- Spoken introductions (audio/en/intros.json, made by scripts/intros.py): a "Listen to a 1-minute introduction"
// button under the page title (lesson pages use the lesson intro), plus any [data-intro="key"] button on the page.
(function () {
  if (!document.getElementById('siteHeader') || (window.CarenI18n && window.CarenI18n.lang) === 'es') return;
  var page = location.pathname.split('/').pop() || 'index.html';
  var m = /^module\.html$/.test(page) && new URLSearchParams(location.search).get('m');
  var key = m ? 'lesson:' + m : 'page:' + page;
  var data, audio, playing, btnOf = {};
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function fmt(s) { s = Math.round(s || 0); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function voice(it) { var v = 'female'; try { v = localStorage.getItem('caren-voice') || v; } catch (e) { /* ignore */ } return it[v] ? v : (it.female ? 'female' : 'male'); }
  function label(b, on) { b.textContent = on ? '❚❚ Pause introduction' : (b.getAttribute('data-label') || '▶ Intro'); }
  function play(k, b) {
    var it = data && data.items[k]; if (!it) return;
    if (!audio) { audio = new Audio(); audio.addEventListener('ended', function () { if (playing) label(playing, false); playing = null; }); }
    if (playing === b && !audio.paused) { audio.pause(); label(b, false); return; }
    if (playing && playing !== b) label(playing, false);
    var src = it[voice(it)];
    if (audio.src !== src) audio.src = src;
    audio.play(); playing = b; label(b, true);
    if (window.CarenStats) CarenStats.event('intro:' + k);
  }
  function mount() {
    var it = data.items[key], h1 = document.querySelector('main h1, .page h1, h1');
    if (it && h1 && !document.getElementById('introBox')) {
      var v = voice(it), box = document.createElement('div');
      box.className = 'intro-box'; box.id = 'introBox';
      box.innerHTML = '<button type="button" class="btn secondary intro-btn" data-intro="' + esc(key) + '" data-label="▶ Listen to an introduction (' + fmt(it.duration && it.duration[v]) + ')">▶ Listen to an introduction (' + fmt(it.duration && it.duration[v]) + ')</button>' +
        '<details class="intro-tr"><summary>Transcript</summary><p>' + esc(it.text) + '</p></details>';
      h1.insertAdjacentElement('afterend', box);
    }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-intro]'); if (!b) return;
    e.preventDefault();
    var k = b.getAttribute('data-intro');
    if (!b.getAttribute('data-label')) b.setAttribute('data-label', b.textContent);
    if (data) play(k, b);
  });
  fetch('audio/en/intros.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    if (!j || !j.items) return; data = j;
    if (!data.items[key]) return;
    var tries = 0, t = setInterval(function () { if (document.querySelector('h1') || ++tries > 30) { clearInterval(t); mount(); } }, 200);
  }).catch(function () { /* offline: no intro button */ });
  window.CarenIntros = { play: function (k, b) { if (data) play(k, b); } };
})();
