/* Professional view: a still, one-page version with only what a recruiter or hiring manager reads. The choice is remembered per visitor; #professional opens it directly. */
(function () {
  'use strict';
  const A = window.ATHARVA, P = A.PROFILE, C = A.CONTACT;
  const root = document.documentElement;
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const KEY = 'atharva.view';

  /* ---------- render ---------- */
  const contact =
    '<ul class="pv-contact">' +
      '<li><a href="mailto:' + esc(C.email) + '">' + esc(C.email) + '</a><button class="copy" type="button" data-copy="' + esc(C.email) + '">Copy</button></li>' +
      '<li><a href="tel:' + esc(C.phoneHref) + '">' + esc(C.phone) + '</a><button class="copy" type="button" data-copy="' + esc(C.phone) + '">Copy</button></li>' +
      '<li><a href="' + esc(C.linkedin) + '" target="_blank" rel="noopener">' + esc(C.linkedinLabel) + '</a></li>' +
      '<li><a href="' + esc(C.github) + '" target="_blank" rel="noopener">' + esc(C.githubLabel) + '</a></li>' +
      '<li><a class="pv-cv" href="' + esc(A.RESUME || 'resume.pdf') + '" target="_blank" rel="noopener">Download r\u00E9sum\u00E9 (PDF)</a></li>' +
    '</ul>';

  const exp = (A.EXPERIENCE || []).map(e =>
    '<article class="pv-item pv-row"><p class="pv-when">' + esc(e.from) + ' \u2013 ' + esc(e.to) + '</p><div><h3>' + esc(e.role) + '</h3><p>' + esc(e.org) + ', ' + esc(e.place) + '. ' + esc(e.kind) + '.</p></div></article>').join('');
  const edu = (A.EDUCATION || []).map(e =>
    '<article class="pv-item pv-row"><p class="pv-when">' + esc(e.from) + ' \u2013 ' + esc(e.to) + '</p><div><h3>' + esc(e.degree) + '</h3><p>' + esc(e.school) + '</p></div></article>').join('');
  const certs = '<ul class="pv-certs">' + (A.CERTS || []).map(c => '<li><b>' + esc(c.name) + '</b>, ' + esc(c.issuer) + ', ' + esc(c.date) + (c.note ? ' (' + esc(c.note.toLowerCase()) + ')' : '') + '</li>').join('') + '</ul>';

  const work = A.PLATES.map(p =>
    '<article class="pv-item">' +
      '<h3>' + esc(p.title) + '</h3>' +
      '<p class="pv-tech">' + p.tech.map(esc).join(', ') + '</p>' +
      '<p>' + esc(p.desc) + '</p>' +
      '<ul>' + p.points.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' +
    '</article>').join('');

  const projects = A.PROJECTS.map(p => {
    const url = 'https://github.com/' + p.repo;
    if (p.wip) return '<article class="pv-item pv-wip"><h3><a href="' + url + '" target="_blank" rel="noopener">' + esc(p.name) + '</a></h3><p>' + esc(p.why) + '</p></article>';
    return '<article class="pv-item">' +
      '<h3><a href="' + url + '" target="_blank" rel="noopener">' + esc(p.name) + '</a></h3>' +
      '<p class="pv-tech">' + p.stack.map(esc).join(', ') + '</p>' +
      '<p class="pv-tag">' + esc(p.tagline) + '</p>' +
      '<p>' + esc(p.why) + '</p>' +
      '<p>' + esc(p.how) + '</p>' +
      '<ul>' + p.points.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' +
    '</article>';
  }).join('');

  const skills = P.skills.map(g => '<div class="pv-skill"><h3>' + esc(g.h) + '</h3><p>' + g.items.map(esc).join(', ') + '</p></div>').join('');

  $('#pro').innerHTML =
    '<div class="pv">' +
      '<header class="pv-head">' +
        '<h1>' + esc(P.name) + '</h1>' +
        '<p class="pv-role">' + esc(P.role) + ' working on ' + P.focus.slice(0, -1).map(esc).join(', ') + ' and ' + esc(P.focus[P.focus.length - 1]) + '</p>' +
        '<p class="pv-loc">' + esc(P.location) + '</p>' +
        contact +
      '</header>' +
      '<section class="pv-sec"><h2>Summary</h2><div class="pv-body">' + P.summary.map(t => '<p>' + esc(t) + '</p>').join('') + '</div></section>' +
      '<section class="pv-sec"><h2>Experience</h2><div class="pv-body">' + exp + '</div></section>' +
      '<section class="pv-sec"><h2>Selected work</h2><div class="pv-body">' + work + '</div></section>' +
      '<section class="pv-sec"><h2>Projects</h2><div class="pv-body">' + projects + '</div></section>' +
      '<section class="pv-sec"><h2>Skills</h2><div class="pv-body pv-skills">' + skills + '</div></section>' +
      '<section class="pv-sec"><h2>Education</h2><div class="pv-body">' + edu + '</div></section>' +
      '<section class="pv-sec"><h2>Certifications</h2><div class="pv-body">' + certs + '</div></section>' +
      '<section class="pv-sec"><h2>Interests</h2><div class="pv-body"><p>' + P.interests.map(esc).join(', ') + '</p></div></section>' +
      '<footer class="pv-foot"><p>' + esc(C.email) + '<br>' + esc(C.phone) + '</p>' +
        '<button class="pv-back" type="button" data-pro-off>Switch to the full experience</button></footer>' +
    '</div>';

  /* ---------- toggle ---------- */
  const tg = $('#proTg');
  function render() {
    const on = root.classList.contains('pro');
    tg.setAttribute('aria-pressed', on ? 'true' : 'false');
    $('#pro').hidden = !on;
    document.title = on ? 'Atharva Takle, AI engineer' : 'Atharva Takle';
  }
  /* A ruled sheet wipes across the screen, the view swaps under it, and it carries on off the other edge. */
  const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let busy = false;
  function set(on) {
    if (on === root.classList.contains('pro') || busy) return;
    if (RM || !document.body.animate) { swap(on); return; }
    busy = true;
    const vt = document.createElement('div');
    vt.className = 'vt' + (on ? ' to-pro' : ' to-full');
    vt.setAttribute('aria-hidden', 'true');
    vt.innerHTML = '<div class="vt-in"><p class="vt-k">' + (on ? 'Switching to' : 'Returning to') + '</p><p class="vt-t">' + (on ? 'Professional view' : 'The full experience') + '</p><i class="vt-line"></i></div>';
    document.body.appendChild(vt);
    const from = on ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)';
    const out = on ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)';
    const E = 'cubic-bezier(.7,0,.25,1)';
    vt.animate([{ clipPath: from }, { clipPath: 'inset(0 0 0 0)' }], { duration: 620, easing: E, fill: 'forwards' }).finished.then(() => {
      swap(on);
      return new Promise(r => setTimeout(r, 380));
    }).then(() => vt.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: out }], { duration: 620, easing: E, fill: 'forwards' }).finished)
      .then(() => { vt.remove(); busy = false; })
      .catch(() => { vt.remove(); busy = false; swap(on); });
  }
  function swap(on) {
    if (on === root.classList.contains('pro')) return;
    try { localStorage.setItem(KEY, on ? 'pro' : 'full'); } catch (e) {}
    if (on) {
      if (document.body.classList.contains('night') && window.UNIVERSE) { try { window.UNIVERSE.exit(); } catch (e) {} }
      if (window.INTRO) window.INTRO.skip();
      if (window.SOUND) window.SOUND.stop();
      root.classList.add('pro');
      root.classList.remove('locked');
    } else {
      root.classList.remove('pro');
      if (location.hash === '#professional') history.replaceState(null, '', location.pathname + location.search);
    }
    render();
    window.scrollTo(0, 0);
  }
  tg.addEventListener('click', () => set(!root.classList.contains('pro')));
  document.addEventListener('click', e => {
    if (e.target.closest('[data-pro-off]')) { set(false); return; }
    const c = e.target.closest('[data-copy]');
    if (!c) return;
    const v = c.getAttribute('data-copy');
    const done = ok => { c.textContent = ok ? 'Copied' : 'Select'; setTimeout(() => { c.textContent = 'Copy'; }, 1600); };
    const fallback = () => {
      const t = c.previousElementSibling;
      if (t) { const r = document.createRange(); r.selectNodeContents(t); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
      done(false);
    };
    try { navigator.clipboard.writeText(v).then(() => done(true), fallback); } catch (err) { fallback(); }
  });
  window.addEventListener('hashchange', () => { if (location.hash === '#professional') set(true); });
  render();
})();
