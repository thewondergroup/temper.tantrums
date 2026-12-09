/* Temper Tantrums — shared behaviour */
(function(){
  // Analytics events: pushed to the dataLayer (no personal data), picked up by Google Tag Manager
  window.dataLayer = window.dataLayer || [];
  function track(name, params){ var o = { event: name }; for (var k in (params || {})) o[k] = params[k]; window.dataLayer.push(o); }

  // Click tracking (bookings, phone, email, directions, Instagram)
  function spot(a){
    return a.closest('.drawer') ? 'menu' : a.closest('.nav') ? 'nav' : a.closest('footer') ? 'footer' : a.closest('.sticky-enquire') ? 'sticky' : 'page';
  }
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var h = a.getAttribute('href') || '', txt = (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);
    var base = { link_url: h, link_text: txt, page_path: location.pathname, link_location: spot(a) };
    if (/opentable\.(com|co\.uk)/i.test(h)) track('book_now_click', base);
    else if (/^tel:/i.test(h)) track('phone_click', base);
    else if (/^mailto:/i.test(h)) track('email_click', base);
    else if (/maps\.google\.|google\.[a-z.]+\/maps|maps\.app\.goo\.gl/i.test(h)) track('directions_click', base);
    else if (/instagram\.com\/temper\.tantrums/i.test(h)) track('instagram_click', base);
  }, true);

  // Cookie consent: banner + choices (Google Consent Mode v2 defaults are set inline in <head> before GTM)
  (function(){
    var KEY = 'tt_consent', box = document.getElementById('cc'); if (!box) return;
    var main = box.querySelector('.cc-main'), pref = box.querySelector('.cc-pref'), ca = document.getElementById('cc-a'), cm = document.getElementById('cc-m');
    function get(){ try { var c = JSON.parse(localStorage.getItem(KEY) || 'null'); if (c && c.v === 1 && Date.now() - c.t < 15552000000) return c; } catch (e) {} return null; }
    function gt(){ window.dataLayer.push(arguments); }
    function clear(re){
      document.cookie.split(';').forEach(function(k){
        var n = k.split('=')[0].trim(); if (!re.test(n)) return;
        var d = location.hostname.split('.'), gone = '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/';
        document.cookie = n + gone;
        while (d.length > 1) { document.cookie = n + gone + ';domain=.' + d.join('.'); d.shift(); }
      });
    }
    function apply(a, m){
      var first = !get();
      gt('consent', 'update', { analytics_storage: a ? 'granted' : 'denied', ad_storage: m ? 'granted' : 'denied', ad_user_data: m ? 'granted' : 'denied', ad_personalization: m ? 'granted' : 'denied' });
      try { localStorage.setItem(KEY, JSON.stringify({ v: 1, t: Date.now(), a: a, m: m })); } catch (e) {}
      if (!a) clear(/^(_ga|_gid|_gat)/);
      if (!m) clear(/^(_fbp|_fbc)/);
      track('consent_update', { consent_analytics: a, consent_marketing: m, consent_first: first });
      if (m) track('marketing_consent'); else if (window.fbq) window.fbq('consent', 'revoke');
      box.hidden = true;
    }
    function open(){ var c = get(); ca.checked = !!(c && c.a); cm.checked = !!(c && c.m); main.hidden = false; pref.hidden = true; box.hidden = false; var b = box.querySelector('.cc-go'); if (b) b.focus(); }
    box.addEventListener('click', function(e){
      var b = e.target.closest('[data-cc]'); if (!b) return; var k = b.getAttribute('data-cc');
      if (k === 'accept') apply(true, true); else if (k === 'reject') apply(false, false);
      else if (k === 'choose') { main.hidden = true; pref.hidden = false; } else if (k === 'back') { pref.hidden = true; main.hidden = false; }
      else if (k === 'save') apply(ca.checked, cm.checked);
    });
    document.addEventListener('click', function(e){ var o = e.target.closest('[data-cc-open]'); if (o) { e.preventDefault(); open(); } });
    var saved = get();
    if (saved && saved.m) track('marketing_consent');   // returning visitor who allowed marketing: Meta starts (GTM tag fires only on this event)
    if (!saved) box.hidden = false;
  })();

  var SIGNUP_URL = 'https://script.google.com/macros/s/AKfycbz17u-_AUbBmUHk-gPUCZVjfEha7hW1yWQpVycbq3SHwE0-WaVh9nqv0k6e4cxn3LRt/exec';
  window.TT_SIGNUP_URL = SIGNUP_URL;

  // Sticky nav state
  var nav = document.querySelector('.nav');
  function onScroll(){ if (nav) nav.classList.toggle('scrolled', window.scrollY > 30); }
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();

  // Full-screen menu
  var burger = document.querySelector('.burger');
  function setMenu(open){
    document.body.classList.toggle('menu-open', open);
    if (burger) burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (burger) burger.addEventListener('click', function(){ setMenu(!document.body.classList.contains('menu-open')); });
  document.querySelectorAll('.drawer a').forEach(function(a){ a.addEventListener('click', function(){ setMenu(false); }); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') setMenu(false); });

  // Reveal on scroll
  var targets = document.querySelectorAll('[data-reveal], .flourish, .flourish-top');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
    }, {rootMargin:'0px 0px -8% 0px'});
    targets.forEach(function(el){ if (!el.closest('.drawer')) { el.classList.add('reveal'); io.observe(el); } });
  }

  // Gentle parallax on full-bleed photos
  var px = document.querySelectorAll('[data-parallax]');
  if (px.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var ticking = false;
    function para(){
      px.forEach(function(img){
        var r = img.parentElement.getBoundingClientRect();
        var p = Math.max(-1, Math.min(1, (r.top + r.height/2 - innerHeight/2) / innerHeight));
        img.style.transform = 'translate3d(0,' + (p * -5).toFixed(2) + '%,0)';
      });
      ticking = false;
    }
    window.addEventListener('scroll', function(){ if (!ticking){ requestAnimationFrame(para); ticking = true; } }, {passive:true});
    para();
  }

  // Drag-to-scroll photo strips (desktop)
  document.querySelectorAll('.strip').forEach(function(s){
    var down = false, x0 = 0, l0 = 0;
    s.addEventListener('mousedown', function(e){ down = true; x0 = e.pageX; l0 = s.scrollLeft; s.style.cursor = 'grabbing'; s.style.scrollSnapType = 'none'; });
    window.addEventListener('mouseup', function(){ if (!down) return; down = false; s.style.cursor = ''; s.style.scrollSnapType = ''; });
    s.addEventListener('mousemove', function(e){ if (!down) return; e.preventDefault(); s.scrollLeft = l0 - (e.pageX - x0); });
  });

  // Newsletter sign-up (footer, every page)
  document.querySelectorAll('form[data-signup]').forEach(function(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var input = form.querySelector('input[type=email]'), btn = form.querySelector('button');
      if (!input.checkValidity()) { input.reportValidity(); return; }
      if (form.website && form.website.value) return;
      btn.disabled = true; btn.textContent = 'One moment…';
      track('newsletter_signup', { form_page: location.pathname });
      var body = new URLSearchParams({ email: input.value.trim(), source: location.hostname + ' ' + (form.getAttribute('data-signup') || 'footer') });
      fetch(SIGNUP_URL, { method:'POST', mode:'no-cors', body: body }).catch(function(){}).finally(function(){
        var box = form.closest('.f-signup'); if (box) box.classList.add('done');
      });
    });
  });

  // Enquiry forms (private hire + Christmas)
  document.querySelectorAll('form.ev-form').forEach(function(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var btn = form.querySelector('button[type=submit]');
      if (!form.checkValidity()) { form.reportValidity(); return; }
      if (form.website.value) return;
      btn.disabled = true; btn.textContent = 'One moment…';
      track('enquiry_submit', { form_page: location.pathname, enquiry_type: /christmas/i.test(form.getAttribute('data-source') || '') ? 'christmas' : 'private_hire' });
      var prefix = form.getAttribute('data-date-prefix') || '';
      var body = new URLSearchParams({ type:'event', name:form.name.value.trim(), email:form.email.value.trim(), phone:form.phone.value.trim(), date:prefix + form.date.value.trim(), guests:form.guests.value.trim(), message:form.message.value.trim(), source:location.hostname + ' ' + (form.getAttribute('data-source') || 'events page') });
      fetch(SIGNUP_URL, { method:'POST', mode:'no-cors', body: body }).catch(function(){}).finally(function(){
        form.closest('.ev-wrap').classList.add('done');
      });
    });
  });

  // Festive hours notices disappear once normal hours resume (2 Jan 2027)
  // New Year's Eve promotion disappears once the night is over (1am on 1 Jan 2027)
  if (new Date() >= new Date(2027, 0, 1, 1)) document.querySelectorAll('[data-nye]').forEach(function(el){ el.remove(); });
  if (new Date() >= new Date(2027, 0, 2)) document.querySelectorAll('[data-festive]').forEach(function(el){ el.remove(); });

  var y = document.getElementById('year'); if (y) y.textContent = new Date().getFullYear();
})();
