/* A small thing to play with for each project. DEMOS[id](host) builds it; nothing here is a recording. */
window.DEMOS = (function () {
  'use strict';
  const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
  /* runs fn(dt, now) only while the host is on screen */
  function whileVisible(host, fn) {
    let on = false, raf = 0, last = 0;
    const f = now => { if (!on) return; raf = requestAnimationFrame(f); if (document.hidden) { last = 0; return; } const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now; fn(dt, now); };
    new IntersectionObserver(es => { const v = es[es.length - 1].isIntersecting; if (v && !on) { on = true; last = 0; raf = requestAnimationFrame(f); } else if (!v) { on = false; cancelAnimationFrame(raf); } }, { rootMargin: '80px' }).observe(host);
  }

  /* ---------- AAT Gateway: knock a provider out ---------- */
  function gateway(host) {
    const names = ['OpenAI', 'Anthropic', 'Gemini', 'Ollama'];
    host.appendChild(el('<div class="gw"><canvas aria-hidden="true"></canvas><div class="gw-app">Your app</div><div class="gw-gate">AAT Gateway</div><div class="gw-p">' + names.map((n, i) => '<button type="button" aria-pressed="true" data-i="' + i + '"><b>' + n + '</b><span>answering</span></button>').join('') + '</div></div>'));
    const say = el('<p class="demo-say" aria-live="polite">Select a provider to switch it off.</p>'); host.appendChild(say);
    const box = host.querySelector('.gw'), cv = box.querySelector('canvas'), x = cv.getContext('2d'), btns = [...box.querySelectorAll('button')];
    const up = [true, true, true, true], dots = []; let w = 0, h = 0, spawn = 0, rr = 0, A, G, Ps;
    function size() {
      const r = box.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); w = r.width; h = r.height; cv.width = w * d; cv.height = h * d; x.setTransform(d, 0, 0, d, 0, 0);
      const c = (e, side) => { const q = e.getBoundingClientRect(); return [side === 'r' ? q.right - r.left : side === 'l' ? q.left - r.left : q.left - r.left + q.width / 2, q.top - r.top + q.height / 2]; };
      A = c(box.querySelector('.gw-app'), 'r'); const g = box.querySelector('.gw-gate'); G = [c(g, 'l'), c(g, 'r')]; Ps = btns.map(b => c(b, 'l'));
    }
    const curve = (a, b, t) => { const m = (a[0] + b[0]) / 2, q = 1 - t; return [q * q * q * a[0] + 3 * q * q * t * m + 3 * q * t * t * m + t * t * t * b[0], q * q * q * a[1] + 3 * q * q * t * a[1] + 3 * q * t * t * b[1] + t * t * t * b[1]]; };
    const next = () => { for (let k = 0; k < 4; k++) { rr = (rr + 1) % 4; if (up[rr]) return rr; } return -1; };
    btns.forEach((b, i) => b.addEventListener('click', () => {
      up[i] = !up[i]; b.setAttribute('aria-pressed', String(up[i])); b.querySelector('span').textContent = up[i] ? 'answering' : 'switched off';
      const n = up.filter(Boolean).length;
      say.textContent = n === 0 ? 'Nobody left to ask, so the gateway tells the app plainly. Switch one back on.' : !up[i] ? names[i] + ' is down. Requests already on their way turn round and go to ' + names.filter((_, k) => up[k]).join(', ').replace(/, ([^,]*)$/, ' and $1') + '. The app sees no error.' : names[i] + ' is back and takes its share again.';
    }));
    function draw(dt) {
      if (!w || Math.abs(box.clientWidth - w) > 1 || Math.abs(box.clientHeight - h) > 1) size();
      spawn -= dt; if (spawn <= 0 && up.some(Boolean)) { spawn = 0.34; dots.push({ s: 0, t: 0, p: -1 }); }
      x.clearRect(0, 0, w, h); x.lineWidth = 2.5; x.strokeStyle = 'rgba(28,14,4,.28)';
      x.beginPath(); x.moveTo(...A); x.lineTo(...G[0]); x.stroke();
      Ps.forEach((p, i) => { x.globalAlpha = up[i] ? 1 : 0.25; x.setLineDash(up[i] ? [] : [4, 8]); x.beginPath(); for (let k = 0; k <= 24; k++) { const c = curve(G[1], p, k / 24); k ? x.lineTo(...c) : x.moveTo(...c); } x.stroke(); }); x.setLineDash([]); x.globalAlpha = 1;
      for (let i = dots.length - 1; i >= 0; i--) {
        const d = dots[i]; d.t += dt * (d.s === 0 ? 1.7 : 1.15) * (d.back ? -1.6 : 1); let c;
        if (d.s === 0) { c = [A[0] + (G[0][0] - A[0]) * Math.min(1, d.t), A[1] + (G[0][1] - A[1]) * Math.min(1, d.t)]; if (d.t >= 1) { d.p = next(); if (d.p < 0) { dots.splice(i, 1); continue; } d.s = 1; d.t = 0; } }
        else { if (!up[d.p] && !d.back) d.back = true; if (d.back && d.t <= 0) { const n = next(); if (n < 0) { dots.splice(i, 1); continue; } d.p = n; d.back = false; d.t = 0; d.hot = true; } c = curve(G[1], Ps[d.p], Math.max(0, Math.min(1, d.t))); if (d.t >= 1) { dots.splice(i, 1); continue; } }
        x.fillStyle = d.back ? '#B3261E' : d.hot ? '#5B1E3F' : '#1C0E04'; x.beginPath(); x.arc(c[0], c[1], 6, 0, 7); x.fill();
      }
    }
    if (RM) { requestAnimationFrame(() => { size(); draw(0); }); btns.forEach(b => b.addEventListener('click', () => draw(0))); } else whileVisible(box, draw);
  }

  /* ---------- WayBlur: drag the private window ---------- */
  function wayblur(host) {
    const wins = '<div class="wb-w wb-doc" style="left:6%;top:14%"><u>Quarterly plan</u><p></p><p></p><p style="width:70%"></p><div class="wb-ch"><i style="height:40%"></i><i style="height:64%"></i><i style="height:52%"></i><i style="height:88%"></i></div></div><div class="wb-w wb-pw" style="left:46%;top:36%"><u>Password manager</u><dl><dt>Bank</dt><dd>tiger-lamp-92</dd><dt>Email</dt><dd>blue!kettle7</dd><dt>Work</dt><dd>m0nsoon-rail</dd></dl></div>';
    host.appendChild(el('<div class="wb"><figure><figcaption>Your screen</figcaption><div class="wb-s" data-me>' + wins + '</div></figure><figure><figcaption>What the call sees</figcaption><div class="wb-s wb-out" aria-hidden="true">' + wins + '</div></figure></div>'));
    host.appendChild(el('<div class="demo-c" role="group" aria-label="How to hide the window"><button type="button" class="on" data-m="blur">Blur</button><button type="button" data-m="pix">Pixelate</button><button type="button" data-m="fill">Solid fill</button></div>'));
    host.appendChild(el('<p class="demo-say">Drag the password manager. The mask follows it in the outgoing video, and your own screen never changes.</p>'));
    const me = host.querySelector('[data-me]'), out = host.querySelector('.wb-out'), a = me.querySelector('.wb-pw'), b = out.querySelector('.wb-pw');
    a.tabIndex = 0; a.setAttribute('role', 'group'); a.setAttribute('aria-label', 'Password manager window. Drag it, or move it with the arrow keys.');
    out.dataset.m = 'blur';
    let px = 46, py = 36, d = null;
    const set = () => { px = Math.max(0, Math.min(54, px)); py = Math.max(0, Math.min(44, py)); [a, b].forEach(w => { w.style.left = px + '%'; w.style.top = py + '%'; }); };
    a.addEventListener('pointerdown', e => { a.setPointerCapture(e.pointerId); d = { x: e.clientX, y: e.clientY, px, py }; a.classList.add('grab'); });
    a.addEventListener('pointermove', e => { if (!d) return; const r = me.getBoundingClientRect(); px = d.px + (e.clientX - d.x) / r.width * 100; py = d.py + (e.clientY - d.y) / r.height * 100; set(); });
    ['pointerup', 'pointercancel'].forEach(k => a.addEventListener(k, () => { d = null; a.classList.remove('grab'); }));
    a.addEventListener('keydown', e => { const m = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key]; if (m) { e.preventDefault(); px += m[0]; py += m[1]; set(); } });
    host.querySelector('.demo-c').addEventListener('click', e => { const t = e.target.closest('button'); if (!t) return; host.querySelectorAll('.demo-c button').forEach(q => q.classList.toggle('on', q === t)); out.dataset.m = t.dataset.m; });
  }

  /* ---------- karanjiOS: the real thing ---------- */
  function karanjios(host) {
    host.appendChild(el('<a class="kos" href="https://atharvaaat.github.io/karanjiOS/" target="_blank" rel="noopener"><img src="img/karanjios.jpg" width="1360" height="850" loading="lazy" alt="karanjiOS running in a browser tab, with its terminal and file manager open"><span>Start karanjiOS</span></a>'));
    host.appendChild(el('<p class="demo-say">A real screenshot. The whole system is one web page, so it opens in a new tab.</p>'));
  }

  /* ---------- ProDoc: slide between languages ---------- */
  function prodoc(host) {
    const page = (l, t) => '<div class="pd-p" lang="' + l + '"><header><b>' + t[0] + '</b><span>' + t[1] + '</span></header><p>' + t[2] + '</p><table><tr><th>' + t[3] + '</th><th>' + t[4] + '</th></tr><tr><td>' + t[5] + '</td><td>₹ 48,000</td></tr><tr><td>' + t[6] + '</td><td>₹ 12,500</td></tr><tr class="pd-t"><td>' + t[7] + '</td><td>₹ 60,500</td></tr></table><footer>' + t[8] + ' <mark>' + t[9] + '</mark></footer></div>';
    host.appendChild(el('<div class="pd"><div class="pd-in">' +
      page('hi', ['चालान', 'दिनांक: 12 मई', 'डिज़ाइन और छपाई सेवाओं के लिए।', 'विवरण', 'राशि', 'डिज़ाइन', 'छपाई', 'कुल', 'खाता संख्या', '■■■■ ■■■■']) +
      '<div class="pd-top">' + page('en', ['Invoice', 'Date: 12 May', 'For design and printing services.', 'Description', 'Amount', 'Design', 'Printing', 'Total', 'Account number', '5021 8834']) + '</div>' +
      '<i class="pd-bar" aria-hidden="true"></i><input type="range" min="0" max="100" value="55" aria-label="Slide between the original page and the translated page"></div></div>'));
    host.appendChild(el('<p class="demo-say">Slide across the page. The words change language, the account number is redacted, and nothing on the page moves. This is an illustration of the result, not live output.</p>'));
    const box = host.querySelector('.pd-in'), r = box.querySelector('input'); const f = () => box.style.setProperty('--x', r.value + '%'); r.addEventListener('input', f); f();
  }

  /* ---------- AutoThesis: each section reads the ones before ---------- */
  function autothesis(host) {
    const S = ['Introduction', 'Key concepts', 'Real-world examples', 'Statistics', 'Challenges', 'Takeaways'];
    host.appendChild(el('<ol class="at">' + S.map((s, i) => '<li><b>' + s + '</b><div>' + [92, 78, 96, 64].map(w => '<i style="--w:' + (w - i * 3) + '%"></i>').join('') + '</div></li>').join('') + '</ol>'));
    const row = el('<div class="demo-c"><button type="button" class="on">Write it again</button></div>'), say = el('<p class="demo-say" aria-live="polite"></p>'); host.append(row, say);
    const li = [...host.querySelectorAll('.at li')]; let run = 0;
    async function go() {
      const me = ++run; li.forEach(l => { l.className = ''; });
      for (let i = 0; i < S.length; i++) {
        if (me !== run) return;
        li.forEach((l, k) => l.classList.toggle('ctx', k < i));
        say.textContent = i ? 'Reading the ' + (i === 1 ? 'section' : i + ' sections') + ' so far, then writing “' + S[i] + '”.' : 'Starting with “' + S[0] + '”.';
        await new Promise(r => setTimeout(r, RM ? 0 : i ? 650 : 200)); if (me !== run) return;
        li[i].classList.add('write'); await new Promise(r => setTimeout(r, RM ? 0 : 1300)); if (me !== run) return; li[i].classList.add('done');
      }
      li.forEach(l => l.classList.remove('ctx')); say.textContent = 'Finished. Every section knew what came before it, and nothing left the machine.';
    }
    row.querySelector('button').addEventListener('click', go);
    new IntersectionObserver((es, io) => { if (es.some(e => e.isIntersecting)) { io.disconnect(); go(); } }, { threshold: 0.35 }).observe(host);
  }
  return { 'aat-gateway': gateway, wayblur, karanjios, prodoc, autothesis };
})();
