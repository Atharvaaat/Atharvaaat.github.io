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
    '</ul>';

  const work = A.PLATES.map(p =>
    '<article class="pv-item">' +
      '<h3>' + esc(p.title) + '</h3>' +
      '<p class="pv-tech">' + p.tech.map(esc).join(' \u00B7 ') + '</p>' +
      '<p>' + esc(p.desc) + '</p>' +
      '<ul>' + p.points.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' +
    '</article>').join('');

  const projects = A.PROJECTS.map(p => {
    const url = 'https://github.com/' + p.repo;
    if (p.wip) return '<article class="pv-item pv-wip"><h3><a href="' + url + '" target="_blank" rel="noopener">' + esc(p.name) + '</a></h3><p>' + esc(p.why) + '</p></article>';
    return '<article class="pv-item">' +
      '<h3><a href="' + url + '" target="_blank" rel="noopener">' + esc(p.name) + ' <span aria-hidden="true">\u2197</span></a></h3>' +
      '<p class="pv-tech">' + p.stack.map(esc).join(' \u00B7 ') + '</p>' +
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
        '<p class="pv-role">' + esc(P.role) + ' \u00B7 ' + P.focus.map(esc).join(' \u00B7 ') + '</p>' +
        '<p class="pv-loc">' + esc(P.location) + '</p>' +
        contact +
      '</header>' +
      '<section class="pv-sec"><h2>Summary</h2><div class="pv-body">' + P.summary.map(t => '<p>' + esc(t) + '</p>').join('') + '</div></section>' +
      '<section class="pv-sec"><h2>Selected work</h2><div class="pv-body">' + work + '</div></section>' +
      '<section class="pv-sec"><h2>Projects</h2><div class="pv-body">' + projects + '</div></section>' +
      '<section class="pv-sec"><h2>Skills</h2><div class="pv-body pv-skills">' + skills + '</div></section>' +
      '<section class="pv-sec"><h2>Interests</h2><div class="pv-body"><p>' + P.interests.map(esc).join(' \u00B7 ') + '</p></div></section>' +
      '<footer class="pv-foot"><p>Atharva Takle \u00B7 ' + esc(C.email) + ' \u00B7 ' + esc(C.phone) + '</p>' +
        '<button class="pv-back" type="button" data-pro-off>Switch to the full experience</button></footer>' +
    '</div>';

  /* ---------- toggle ---------- */
  const tg = $('#proTg');
  function render() {
    const on = root.classList.contains('pro');
    tg.setAttribute('aria-pressed', on ? 'true' : 'false');
    $('#pro').hidden = !on;
    document.title = on ? 'Atharva Takle \u00B7 AI Engineer' : 'Atharva Takle';
  }
  function set(on) {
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
