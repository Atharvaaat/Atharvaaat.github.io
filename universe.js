/* One continuous sky. The same 3D scene sits behind the page, opens up into the solar system, and carries you down to each planet. */
window.UNIVERSE = (function () {
  'use strict';
  const A = window.ATHARVA, WORLDS = window.ATHARVA_WORLDS, V = window.ATHARVA_VIZ, SND = window.SOUND;
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const root = document.documentElement;
  const RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = $('#sky'), uni = $('#uni'), lblLayer = $('#uniLabels'), dock = $('#dock');
  const dim = $('#dim'), dimBody = $('#dimBody'), dimScroll = $('#dimScroll'), rel = $('#rel');
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;
  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const byId = {};
  A.DIMS.forEach((d, i) => { byId[d.id] = d; d.index = i + 1; });
  const ORDER = A.DIMS.map(d => d.id);

  /* orbit radius per group, then the angle and height of each planet on it */
  const ORBIT = { agents: 12, knowledge: 19.5, infra: 27, trust: 35.5, foundation: 43 };
  const SPOT = {
    agentic: [0.75, 0.6], llm: [2.75, -0.4], a2a: [4.85, 0.8],
    rag: [1.75, -0.6], embed: [3.75, 0.9], vector: [5.75, -0.8],
    ray: [0.35, 0.7], k8s: [2.4, -0.9], distributed: [4.35, 1.1],
    gateway: [1.15, 0.4], apisix: [2.0, -1.0], auth: [3.15, 0.8], keycloak: [5.1, -0.6], fga: [6.05, 1.0],
    python: [4.0, -0.8]
  };
  const TOUR = ['agentic', 'llm', 'rag', 'gateway', 'fga', 'k8s'];

  /* ---------- visits, remembered in this browser ---------- */
  const KEY = 'atharva.visited';
  let visited = new Set();
  try { visited = new Set(JSON.parse(localStorage.getItem(KEY) || '[]').filter(x => byId[x])); } catch (e) {}
  function markVisited(id) {
    if (visited.has(id)) return;
    visited.add(id);
    try { localStorage.setItem(KEY, JSON.stringify([...visited])); } catch (e) {}
    progress();
  }
  function progress() {
    const n = visited.size;
    $('#uCount').textContent = n ? n + ' of ' + ORDER.length + ' planets visited' : ORDER.length + ' planets to explore';
    $$('#dock button').forEach(b => b.classList.toggle('seen', visited.has(b.dataset.id)));
  }

  /* ---------- scene ---------- */
  let GL = true, renderer, scene, camera, P, sun, starField, raycaster, ndc, W = 1, H = 1, portrait = false;
  const N = {}, EDGES = [], orbitLines = [], thumbs = {};
  const st = { mode: 'page', pose: 'hero', heroT: 0, on: false, busy: false, current: null, hover: null, tour: -1, scroll: 0, viz: null, returnFocus: null, lastInteract: 0, dim: 1 };
  const orbit = { th: 0, phi: 1.02, r: 70, gth: 0, gphi: 1.02, gr: 70 };
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  let cam, clock = 0, frames = 0;
  const small = () => W < 760;

  function init() {
    try {
      if (typeof THREE === 'undefined') throw new Error('no three');
      renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
    } catch (e) { GL = false; root.classList.add('nogl'); buildDock(); progress(); return; }
    renderer.setClearColor(0x05040f, 1);
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(42, 1, 0.05, 1000);
    raycaster = new THREE.Raycaster(); ndc = new THREE.Vector2();
    cam = { p: new THREE.Vector3(), t: new THREE.Vector3(), fov: 42, ox: 0, oy: 0 };
    P = window.PLANETS.make(THREE, renderer);
    const lo = Math.min(window.innerWidth, window.innerHeight) < 600;
    scene.add(P.sky(lo ? 1024 : 2048));
    starField = P.stars(lo ? 1800 : 3600); scene.add(starField);
    sun = P.sun(3.3); scene.add(sun.g);
    A.DIMS.forEach(d => {
      const w = P.planet(d.id, WORLDS[d.id].look, { w: 512 });
      const hit = new THREE.Mesh(new THREE.SphereGeometry(Math.max(2.3, w.R * 1.25), 12, 10), new THREE.MeshBasicMaterial({ visible: false }));
      hit.userData.id = d.id; w.g.add(hit);
      scene.add(w.g);
      const lbl = document.createElement('button');
      lbl.type = 'button'; lbl.className = 'lbl'; lbl.tabIndex = -1;
      lbl.style.setProperty('--c', A.CLUSTERS[d.cluster].color);
      lbl.innerHTML = '<span class="lbl-t">' + esc(d.short) + '</span><span class="lbl-k">' + esc(WORLDS[d.id].as) + '</span>';
      lbl.addEventListener('click', () => select(d.id));
      lbl.addEventListener('mouseenter', () => setHover(d.id)); lbl.addEventListener('mouseleave', () => setHover(null));
      lblLayer.appendChild(lbl);
      N[d.id] = Object.assign(w, { d, hit, lbl, L: new THREE.Vector3(1, 0, 0), em: 1 });
    });
    A.EDGES.forEach(([a, b, text]) => {
      const mat = new THREE.LineBasicMaterial({ color: new THREE.Color(A.CLUSTERS[byId[a].cluster].color), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
      const line = new THREE.Line(new THREE.BufferGeometry(), mat); line.frustumCulled = false; scene.add(line);
      EDGES.push({ a, b, text, mat, line, curve: null });
    });
    resize(true);
    bindPointer(); buildDock(); progress();
    window.addEventListener('resize', () => resize());
    window.addEventListener('pointermove', e => { mouse.x = e.clientX / W * 2 - 1; mouse.y = e.clientY / H * 2 - 1; }, { passive: true });
    const g = goalPose(); cam.p.copy(g.p); cam.t.copy(g.t); cam.fov = g.fov; cam.ox = g.ox; cam.oy = g.oy;
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); GL = false; root.classList.add('nogl'); });
    requestAnimationFrame(frame);
  }

  function layout() {
    /* on a tall phone the orbits are drawn taller than wide, so the whole system fits */
    const sx = portrait ? 0.5 : 1, sz = portrait ? 1.16 : 1;
    ORDER.forEach(id => {
      const [a, y] = SPOT[id], r = ORBIT[byId[id].cluster];
      N[id].g.position.set(Math.cos(a) * r * sx, y * 1.6, Math.sin(a) * r * sz);
    });
    orbitLines.splice(0).forEach(l => { scene.remove(l); l.geometry.dispose(); });
    Object.keys(ORBIT).forEach(k => {
      const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(P.circle([ORBIT[k] * sx, ORBIT[k] * sz])), new THREE.LineBasicMaterial({ color: new THREE.Color(A.CLUSTERS[k].color), transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false }));
      scene.add(l); orbitLines.push(l);
    });
    EDGES.forEach(e => {
      const a = N[e.a].g.position, b = N[e.b].g.position, m = a.clone().add(b).multiplyScalar(0.5); m.y += a.distanceTo(b) * 0.24 + 1.5;
      e.curve = new THREE.QuadraticBezierCurve3(a.clone(), m, b.clone());
      e.line.geometry.setFromPoints(e.curve.getPoints(60));
    });
  }
  function resize(force) {
    if (!GL) return;
    const w = window.innerWidth, h = window.innerHeight;
    if (!force && w === W && Math.abs(h - H) < 90 && small()) return; /* phone address bar */
    W = w; H = h;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small() ? 1.6 : 1.75));
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    const pt = W / H < 0.85;
    if (force || pt !== portrait) { portrait = pt; layout(); orbit.r = orbit.gr = overR(); orbit.phi = orbit.gphi = overPhi(); }
    starField.material.uniforms.uPx.value = renderer.getPixelRatio();
  }
  const overR = () => (portrait ? 107 : W / H < 1.4 ? 100 : 86);
  const overPhi = () => (portrait ? 0.68 : 1.17);

  /* ---------- camera poses ---------- */
  const v = (x, y, z) => new THREE.Vector3(x, y, z);
  function orbitPose() {
    const s = Math.sin(orbit.phi), t = v(0, portrait ? -3 : -1.5, 0);
    return { p: v(orbit.r * s * Math.sin(orbit.th), t.y + orbit.r * Math.cos(orbit.phi), orbit.r * s * Math.cos(orbit.th)), t, fov: portrait ? 50 : 40, ox: 0, oy: portrait ? -0.05   : -0.11, key: 0.72, lines: 1 };
  }
  /* standing off a planet with the sun behind it, so its edge catches fire */
  function dawnPose(id, d, side, lift, ox, oy, fov) {
    const n = N[id], c = n.g.position, s = c.clone().negate().normalize(), up = v(0, 1, 0), r = s.clone().cross(up).normalize();
    const p = c.clone().addScaledVector(s, -d * n.R).addScaledVector(r, side * n.R).addScaledVector(up, lift * n.R);
    return { p, t: c.clone(), fov, ox, oy, key: 0, lines: 0 };
  }
  function planetPose(id, s) {
    const n = N[id], c = n.g.position, out = c.clone().normalize(), up = v(0, 1, 0), r = out.clone().cross(up).normalize();
    const a = 2.5 - s * 1.25, k = smooth(0, 1, s);
    const dir = out.clone().multiplyScalar(Math.cos(a)).addScaledVector(r, Math.sin(a)).addScaledVector(up, mix(0.28, 0.1, k)).normalize();
    const wide = ['moons', 'twin', 'replicas', 'containers', 'crystals', 'gate'].includes(n.look.extra) || n.look.ring ? 1.16 : 1;
    const fit = small() ? 5.2 : 4.3;
    return { p: c.clone().addScaledVector(dir, n.R * mix(fit * wide, 2.15, k)), t: c.clone(), fov: 40, ox: small() ? 0 : mix(wide > 1 ? 0.245 : 0.21, 0.12, k), oy: small() ? mix(-0.2, 0.3, k) : mix(0.0, 0.42, k), key: mix(1, 0.3, k), lines: 0, sunset: k };
  }
  function goalPose() {
    if (st.mode === 'planet' || st.mode === 'land') return planetPose(st.current, st.mode === 'land' ? 0 : st.scroll);
    if (st.mode === 'system') return orbitPose();
    const m = small();
    if (st.pose === 'method') return dawnPose('gateway', m ? 5.2 : 6.6, m ? 0.4 : 2.9, 1.7, m ? 0.1 : 0.34, m ? 0.34 : -0.2, 40);
    if (st.pose === 'system') return Object.assign(orbitPose(), { ox: m ? 0 : 0.17, oy: m ? 0.3 : 0.23 });
    if (st.pose === 'contact') return dawnPose('rag', 3.0, -0.5, 0.35, m ? 0 : 0.2, m ? 0.38 : 0.36, 44);
    /* hero: sunrise over the planet of agents, its cities still lit. Scrolling lifts the sun. */
    const k = st.heroT;
    return m ? dawnPose('agentic', 2.7, 0.62, 0.66 + k * 0.5, 0.0, 0.5 - k * 0.1, 46)
      : dawnPose('agentic', 2.55 + k * 0.3, 0.86, 0.72 + k * 0.7, 0.235, 0.24 + k * 0.12, 44);
  }

  /* ---------- loop ---------- */
  let last = 0, flight = null, thumbQ = null;
  const camDir = () => cam.p.clone().sub(cam.t).normalize();
  let key = 0;
  function frame(now) {
    if (!GL) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    if (document.hidden || root.classList.contains('pro')) return;
    if (st.mode === 'page' && st.pose === null) return; /* covered by a solid section */
    if (!RM) clock += dt;
    if (st.mode === 'page') readScroll();

    if (st.mode === 'system' && !drag && now - st.lastInteract > 2600 && !st.hover && !RM) orbit.gth += dt * 0.035;
    if (st.mode === 'page' && st.pose === 'system' && !RM) orbit.gth += dt * 0.03;
    const ko = 1 - Math.pow(0.002, dt);
    orbit.th += (orbit.gth - orbit.th) * ko; orbit.phi += (orbit.gphi - orbit.phi) * ko; orbit.r += (orbit.gr - orbit.r) * ko;

    const g = goalPose();
    if (flight) {
      const t = clamp((now - flight.t0) / flight.dur, 0, 1), e = ease(t), b = Math.sin(Math.PI * t);
      const q = 1 - e;
      cam.p.set(0, 0, 0).addScaledVector(flight.p, q * q).addScaledVector(flight.via, 2 * q * e).addScaledVector(g.p, e * e);
      cam.t.lerpVectors(flight.t, g.t, smooth(0, 0.7, t));
      cam.fov = mix(flight.fov, g.fov, e) + b * flight.warp; cam.ox = mix(flight.ox, g.ox, e); cam.oy = mix(flight.oy, g.oy, e);
      key = mix(flight.key, g.key, e); starField.material.uniforms.uWarp.value = b * (flight.warp / 26);
      if (t >= 1) { const r = flight.done; flight = null; r(); }
    } else {
      const k = RM ? 1 : st.mode === 'system' ? 1 : 1 - Math.pow(st.mode === 'page' ? 0.02 : 0.008, dt);
      cam.p.lerp(g.p, k); cam.t.lerp(g.t, k); cam.fov = mix(cam.fov, g.fov, k); cam.ox = mix(cam.ox, g.ox, k); cam.oy = mix(cam.oy, g.oy, k); key = mix(key, g.key, k);
      starField.material.uniforms.uWarp.value *= 0.9;
    }
    mouse.sx += (mouse.x - mouse.sx) * 0.05; mouse.sy += (mouse.y - mouse.sy) * 0.05;

    camera.position.copy(cam.p); camera.lookAt(cam.t);
    if (!RM && !small()) { const dst = cam.p.distanceTo(cam.t) * 0.022; camera.translateX(mouse.sx * dst); camera.translateY(-mouse.sy * dst); camera.lookAt(cam.t); }
    camera.fov = cam.fov;
    camera.setViewOffset(W, H, -cam.ox * W, -cam.oy * H, W, H);
    camera.updateMatrixWorld();

    /* light: true sunlight for dawn shots, a film-style key light for portraits */
    const right = v(1, 0, 0).applyQuaternion(camera.quaternion), upv = v(0, 1, 0).applyQuaternion(camera.quaternion), back = v(0, 0, 1).applyQuaternion(camera.quaternion);
    const ss = g.sunset || 0;
    const focus = st.hover || (st.mode === 'land' || st.mode === 'planet' ? st.current : null);
    const near = focus && st.mode === 'system' ? neighbours(focus) : null;
    /* behind the page only the featured planet is shown, so nothing drifts behind the words */
    const solo = st.mode === 'page' && !flight ? { hero: 'agentic', method: 'gateway', contact: 'rag' }[st.pose] : null;
    ORDER.forEach(id => {
      const n = N[id], c = n.g.position;
      n.g.visible = !solo || solo === id; if (!n.g.visible) { n.em = 0; return; }
      n.ext.visible = !(solo && st.pose === 'hero');
      const here = st.current === id && (st.mode === 'planet' || st.mode === 'land');
      if (here && n.face === undefined) { const d = planetPose(id, 0).p.sub(c), f = Math.atan2(d.x, d.z); n.face = n.look.extra === 'gate' ? f + 0.26 + 1.166 : n.look.extra === 'twin' ? f + 0.68 - 1.68 : 0; }
      n.ext.rotation.y = here ? n.face : 0;
      if (st.mode === 'planet' && st.away && st.away.has(id)) { n.g.visible = false; return; }
      /* companions step aside as the camera comes in low */
      if (n.look.extra === 'gate' || n.look.extra === 'twin') n.ext.scale.setScalar(here ? Math.max(0.001, 1 - smooth(0.2, 0.42, st.scroll)) : 1);
      n.L.copy(c).negate().normalize();
      const kl = right.clone().multiplyScalar(-0.72).addScaledVector(upv, 0.42).addScaledVector(back, mix(0.72, -0.12, ss));
      n.L.lerp(kl.normalize(), key).normalize();
      const target = near ? (near.has(id) ? 1 : 0.3) : 1;
      n.em += (target - n.em) * Math.min(1, dt * 7);
      const sc = st.mode === 'system' && st.hover === id ? 1.18 : 1;
      n.g.scale.setScalar(n.g.scale.x + (sc - n.g.scale.x) * Math.min(1, dt * 9));
      n.update(clock, n.L, n.em);
    });
    const lo = g.lines;
    orbitLines.forEach(l => { l.material.opacity += (0.24 * lo - l.material.opacity) * 0.1; l.visible = l.material.opacity > 0.01; });
    EDGES.forEach(e => {
      const on = st.mode === 'system' && focus && (e.a === focus || e.b === focus) ? 0.85 : st.route === e ? 0.9 : 0;
      e.mat.opacity += (on - e.mat.opacity) * 0.14; e.line.visible = e.mat.opacity > 0.01;
    });
    sun.update(clock); starField.material.uniforms.uTime.value = clock;
    if (st.on) labels();
    renderer.render(scene, camera);
    frames++;
    if (frames > 20 && frames % 3 === 0) thumb();
    if (frames === 3) { root.classList.add('sky-on'); }
  }
  function neighbours(id) { const s = new Set([id]); EDGES.forEach(e => { if (e.a === id) s.add(e.b); if (e.b === id) s.add(e.a); }); return s; }

  function fly(dur, warp, lift) {
    return new Promise(done => {
      if (!GL) return done();
      const g = goalPose();
      if (RM) { cam.p.copy(g.p); cam.t.copy(g.t); return done(); }
      const via = cam.p.clone().add(g.p).multiplyScalar(0.5); via.y += lift || 0;
      if (via.length() < 14) via.setLength(16).y += 5;
      flight = { t0: performance.now(), dur, warp, p: cam.p.clone(), t: cam.t.clone(), via, fov: cam.fov, ox: cam.ox, oy: cam.oy, key, done };
    });
  }

  /* small portraits of every planet for the dock and the cards, drawn once in the background */
  function thumb() {
    if (thumbQ === null) thumbQ = ORDER.slice();
    if (!thumbQ.length || flight) return;
    const id = thumbQ.shift(), n = N[id], S = 176, rt = new THREE.WebGLRenderTarget(S, S), c2 = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    const wide = n.look.extra === 'twin' ? 7.4 : n.look.ring || n.look.extra ? 6.2 : 4.6;
    const L = v(-0.6, 0.5, 0.75).normalize(), pos = n.g.position;
    const vis = scene.children.map(c => c.visible); scene.children.forEach(c => { c.visible = c === n.g; });
    c2.position.set(pos.x + 0.1 * n.R, pos.y + n.R * 1.1, pos.z + n.R * wide); c2.lookAt(pos.x + (n.look.extra === 'twin' ? n.R * 0.6 : 0), pos.y + (n.look.extra === 'twin' ? n.R * 0.3 : 0), pos.z); c2.updateMatrixWorld();
    const s0 = n.g.scale.x; n.g.scale.setScalar(1); n.update(clock, L, 1);
    const buf = new Uint8Array(S * S * 4);
    renderer.setClearColor(0x000000, 0); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, c2);
    renderer.readRenderTargetPixels(rt, 0, 0, S, S, buf); renderer.setRenderTarget(null); renderer.setClearColor(0x05040f, 1);
    n.g.scale.setScalar(s0); scene.children.forEach((c, i) => { c.visible = vis[i]; }); rt.dispose();
    const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S);
    for (let y = 0; y < S; y++) for (let i = 0; i < S; i++) { const a = ((S - 1 - y) * S + i) * 4, b = (y * S + i) * 4; const r = buf[a], g = buf[a + 1], bl = buf[a + 2]; const al = Math.min(255, Math.max(r, g, bl) * 1.25 + (buf[a + 3] > 250 ? 120 : 0)); im.data[b] = r; im.data[b + 1] = g; im.data[b + 2] = bl; im.data[b + 3] = al; }
    x.putImageData(im, 0, 0);
    thumbs[id] = c.toDataURL('image/png');
    $$('[data-thumb="' + id + '"]').forEach(paintThumb);
  }
  function paintThumb(el) { const s = thumbs[el.dataset.thumb]; if (s) { el.style.backgroundImage = 'url(' + s + ')'; el.classList.add('ready'); } }
  const thumbHtml = id => { const k = WORLDS[id].look.c; return '<i class="th" data-thumb="' + id + '" style="--a:' + k[2] + ';--b:' + k[0] + '" aria-hidden="true"></i>'; };

  /* ---------- labels ---------- */
  function labels() {
    const show = st.mode === 'system' && !flight, boxes = [];
    const list = ORDER.map(id => { const n = N[id], p = n.g.position.clone().project(camera); return { n, id, x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * H, z: p.z, d: camera.position.distanceTo(n.g.position) }; }).sort((a, b) => (b.id === st.hover) - (a.id === st.hover) || a.d - b.d);
    list.forEach(o => {
      const l = o.n.lbl, px = o.n.R * H / (2 * Math.tan(camera.fov * Math.PI / 360) * o.d);
      const y = o.y + px * 1.25 + 6, w = (o.n.lw || (o.n.lw = l.offsetWidth || 90)), b = [o.x - w / 2 - 3, y, o.x + w / 2 + 3, y + 25];
      const hit = boxes.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]);
      const vis = show && o.z < 1 && (!hit || o.id === st.hover) && o.x > -20 && o.x < W + 20 && y < H - (small() ? 205 : 190);
      if (vis) boxes.push(b);
      l.style.transform = 'translate(' + clamp(o.x, w / 2 + 8, W - w / 2 - 8).toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,0)';
      l.style.opacity = vis ? (0.35 + 0.65 * o.n.em).toFixed(2) : 0; l.style.pointerEvents = vis ? 'auto' : 'none';
      l.classList.toggle('hov', st.hover === o.id);
    });
  }

  /* ---------- pointer ---------- */
  let drag = false, down = null;
  const pts = new Map();
  function pick(e) {
    ndc.set(e.clientX / W * 2 - 1, -(e.clientY / H) * 2 + 1); raycaster.setFromCamera(ndc, camera);
    const h = raycaster.intersectObjects(ORDER.map(id => N[id].hit), false)[0]; return h ? h.object.userData.id : null;
  }
  function setHover(id) {
    if (st.hover === id || (id && st.mode !== 'system')) return;
    st.hover = id; uni.classList.toggle('point', !!id);
    $$('#dock button').forEach(b => b.classList.toggle('hov', b.dataset.id === id));
    if (id) SND.tick();
  }
  function bindPointer() {
    const pad = $('#uniPad');
    pad.addEventListener('pointerdown', e => { pad.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); down = { moved: 0 }; drag = true; st.lastInteract = performance.now(); });
    pad.addEventListener('pointermove', e => {
      if (!pts.has(e.pointerId)) { if (st.mode === 'system' && !st.busy && e.pointerType === 'mouse') setHover(pick(e)); return; }
      const prev = pts.get(e.pointerId);
      if (st.mode !== 'system' || st.busy) return;
      if (pts.size === 2) {
        const o = [...pts.entries()].find(([k]) => k !== e.pointerId)[1], d0 = Math.hypot(prev.x - o.x, prev.y - o.y), d1 = Math.hypot(e.clientX - o.x, e.clientY - o.y);
        if (d0 > 0) orbit.gr = clamp(orbit.gr * d0 / d1, 30, 130); if (down) down.moved += 20;
      } else {
        const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
        orbit.gth -= dx * 0.005; orbit.gphi = clamp(orbit.gphi - dy * 0.004, 0.25, 1.48); if (down) down.moved += Math.abs(dx) + Math.abs(dy);
      }
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); st.lastInteract = performance.now();
    });
    const up = e => {
      pts.delete(e.pointerId); if (!pts.size) drag = false;
      if (down && down.moved < 8 && e.type === 'pointerup' && st.mode === 'system') { const id = pick(e); if (id) select(id); }
      if (!pts.size) down = null;
    };
    pad.addEventListener('pointerup', up); pad.addEventListener('pointercancel', up);
    pad.addEventListener('pointerleave', () => { if (!pts.size) setHover(null); });
    pad.addEventListener('wheel', e => { e.preventDefault(); orbit.gr = clamp(orbit.gr * (1 + e.deltaY * 0.0011), 30, 130); st.lastInteract = performance.now(); }, { passive: false });
  }

  /* ---------- dock ---------- */
  function buildDock() {
    dock.innerHTML = ORDER.map(id => '<li><button type="button" data-id="' + id + '" style="--c:' + A.CLUSTERS[byId[id].cluster].color + '">' + thumbHtml(id) + '<span>' + esc(byId[id].short) + '</span></button></li>').join('');
    dock.addEventListener('click', e => { const b = e.target.closest('button'); if (b) select(b.dataset.id); });
    if (window.matchMedia('(hover:hover)').matches) {
      dock.addEventListener('mouseover', e => { const b = e.target.closest('button'); if (b) setHover(b.dataset.id); });
      dock.addEventListener('mouseleave', () => setHover(null));
    }
    dock.addEventListener('focusin', e => { const b = e.target.closest('button'); if (b) setHover(b.dataset.id); });
    dock.addEventListener('focusout', () => setHover(null));
    $('#uBack').addEventListener('click', exit);
    $('#uTour').addEventListener('click', () => { st.tour = 0; select(TOUR[0]); });
    $('#dimClose').addEventListener('click', closeDim);
    dimScroll.addEventListener('scroll', () => { const m = dimScroll.scrollHeight - dimScroll.clientHeight; st.scroll = m > 0 ? clamp(dimScroll.scrollTop / m, 0, 1) : 0; dim.classList.toggle('moved', dimScroll.scrollTop > 40); }, { passive: true });
    document.addEventListener('keydown', e => { if (!st.on || e.key !== 'Escape' || st.busy) return; if (st.mode === 'planet') closeDim(); else if (st.mode === 'system') exit(); });
    if (window.matchMedia('(hover: none)').matches) $('#uHelp').textContent = 'Tap a planet';
  }

  /* ---------- planet pages ---------- */
  const PROJ = { gateway: ['aat-gateway'], llm: ['aat-gateway', 'autothesis'] };
  function renderDim(d) {
    const c = A.CLUSTERS[d.cluster], w = WORLDS[d.id];
    dim.style.setProperty('--acc', c.color); dim.style.setProperty('--acc-soft', c.soft); dim.style.setProperty('--panel', c.panel); dim.style.setProperty('--panel-2', c.panel2);
    const links = A.EDGES.filter(e => e[0] === d.id || e[1] === d.id).map(e => ({ id: e[0] === d.id ? e[1] : e[0], text: e[2] }));
    const next = st.tour >= 0 && TOUR[st.tour] === d.id ? TOUR[st.tour + 1] : null;
    const repos = (PROJ[d.id] || []).map(id => A.PROJECTS.find(p => p.id === id)).filter(Boolean);
    dimBody.innerHTML =
      '<header class="arr"><div class="arr-in">' +
        '<h2 class="dim-title" id="dimTitle" tabindex="-1">' + esc(d.title) + '</h2>' +
        '<p class="arr-as"><span>Think of it as</span> ' + esc(w.as.charAt(0).toLowerCase() + w.as.slice(1)) + '.</p>' +
        '<p class="arr-plain">' + esc(w.plain) + '</p>' +
        '<button class="down" type="button" id="dimDown">Explore the surface<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v13M4.5 10.5 10 16l5.5-5.5" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button>' +
      '</div></header>' +
      '<section class="pairs" id="dimPairs"><div class="pairs-h"><h3>On Earth</h3><h3>On this planet</h3></div>' +
        w.pairs.map(p => '<div class="pair"><p>' + esc(p[0]) + '</p><p>' + esc(p[1]) + '</p></div>').join('') + '</section>' +
      '<section class="run"><div class="run-h"><h3>See it run</h3><p>' + (d.viz.type === 'flow' ? 'Pick a situation and watch what happens. Every part of the drawing can be selected.' : 'This is a small working model. Change something and watch it react.') + '</p></div><div id="dimViz"></div></section>' +
      '<section class="turn" aria-labelledby="turnQ"><div class="turn-in"><h3 id="turnQ">' + esc(w.turn.q) + '</h3><div class="turn-o">' +
        w.turn.opts.map((o, i) => '<button type="button" data-i="' + i + '">' + esc(o[0]) + '</button>').join('') + '</div><p class="turn-a" id="turnA" aria-live="polite"></p></div></section>' +
      '<section class="deep"><div><h3>How it works</h3><ol>' + d.how.map(h => '<li>' + esc(h) + '</li>').join('') + '</ol></div>' +
        '<div><h3>Why it exists</h3><p>' + esc(d.why) + '</p><h3>In technical terms</h3><p>' + esc(d.what) + '</p></div></section>' +
      '<section class="mine"><h3>My work here</h3><p class="mine-l">' + esc(d.used) + '</p><p>' + esc(d.built || d.fits) + '</p>' +
        (repos.length ? '<ul>' + repos.map(p => '<li><a href="https://github.com/' + esc(p.repo) + '" target="_blank" rel="noopener"><b>' + esc(p.name) + '</b><span>' + esc(p.tagline) + '</span></a></li>').join('') + '</ul>' : '') + '</section>' +
      '<section class="refs"><h3>Read further</h3><ul>' + w.refs.map(r => '<li><a href="' + esc(r[2]) + '" target="_blank" rel="noopener"><b>' + esc(r[0]) + '</b><i>' + esc(r[1]) + '</i><span>' + esc(r[3]) + '</span></a></li>').join('') + '</ul></section>' +
      '<section class="onward"><h3>' + (next ? 'Next stop on the tour' : 'Nearby planets') + '</h3>' +
        (next ? '<button class="next" type="button" data-next="' + next + '">' + thumbHtml(next) + '<b>' + esc(byId[next].title) + '</b><span>' + esc(WORLDS[next].as) + '</span></button>' : '') +
        '<ul class="near">' + links.filter(l => l.id !== next).map(l => '<li><button type="button" data-go="' + l.id + '">' + thumbHtml(l.id) + '<b>' + esc(byId[l.id].short) + '</b><span>' + esc(l.text) + '</span></button></li>').join('') + '</ul></section>';
    dimBody.querySelectorAll('[data-thumb]').forEach(paintThumb);
    dimBody.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { st.tour = -1; travel(d.id, b.dataset.go); }));
    const nb = dimBody.querySelector('[data-next]'); if (nb) nb.addEventListener('click', () => { st.tour++; travel(d.id, nb.dataset.next); });
    $('#dimDown').addEventListener('click', () => $('#dimPairs').scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }));
    const turn = dimBody.querySelector('.turn');
    turn.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const o = w.turn.opts[+b.dataset.i];
      turn.querySelectorAll('button').forEach(x => x.classList.remove('yes', 'no')); b.classList.add(o[1] ? 'yes' : 'no');
      const a = $('#turnA'); a.classList.remove('in'); void a.offsetWidth; a.textContent = o[2]; a.classList.add('in'); turn.classList.toggle('solved', o[1]);
      if (o[1]) SND.chime(); else SND.tick();
    });
    if (st.viz) { st.viz.destroy(); st.viz = null; }
    const host = $('#dimViz');
    const mount = () => { if (!st.viz && host.isConnected) st.viz = V.mount(host, d); };
    if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); mount(); } }, { root: dimScroll, rootMargin: '0px 0px -12% 0px' }); io.observe(host); } else mount();
  }
  function showDim(id) {
    st.current = id; st.scroll = 0; st.mode = 'planet';
    /* neighbours that would sit behind the introduction wait out of sight */
    if (GL) st.away = new Set(ORDER.filter(k => k !== id && (small() || N[k].g.position.clone().project(camera).x < 0.12)));
    renderDim(byId[id]);
    dim.hidden = false; dimScroll.scrollTop = 0; uni.setAttribute('aria-hidden', 'true'); uni.classList.add('away');
    requestAnimationFrame(() => requestAnimationFrame(() => dim.classList.add('open')));
    SND.chime(); markVisited(id);
    setTimeout(() => { const t = $('#dimTitle'); if (t) t.focus({ preventScroll: true }); }, 80);
  }
  function hideDim() {
    return new Promise(res => { dim.classList.remove('open', 'moved'); setTimeout(() => { dim.hidden = true; if (st.viz) { st.viz.destroy(); st.viz = null; } res(); }, RM ? 0 : 380); });
  }
  function sharpen(id) {
    if (!GL) return;
    ORDER.forEach(k => { if (k !== id) N[k].dropHi(); });
    if (id) N[id].setHi(small() ? 1024 : 2048);
  }
  async function goTo(id, line, edge) {
    setHover(null); st.hover = null; uni.classList.add('away');
    st.mode = 'land'; st.current = id; st.route = edge || null;
    if (line) { $('#relPath').textContent = line[0]; $('#relText').textContent = line[1]; rel.classList.add('on'); }
    SND.whoosh(line ? 2.4 : 1.8);
    if (GL) setTimeout(() => { if (st.current === id) sharpen(id); }, RM ? 0 : 500);
    await fly(line ? 3000 : 2100, line ? 34 : 24, 7);
    if (line && !RM) await new Promise(r => setTimeout(r, 500));
    rel.classList.remove('on'); st.route = null; st.busy = false;
    showDim(id);
  }
  async function select(id) {
    if (!st.on || st.busy || !byId[id]) return;
    if (st.mode === 'planet') { if (id !== st.current) travel(st.current, id); return; }
    if (st.tour >= 0 && TOUR[st.tour] !== id) st.tour = -1;
    st.busy = true; await goTo(id);
  }
  async function travel(a, b) {
    if (st.busy) return;
    st.busy = true;
    const e = EDGES.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a));
    await hideDim();
    await goTo(b, [byId[a].short + ' to ' + byId[b].short, e ? e.text : WORLDS[b].as + '.'], e);
  }
  async function closeDim() {
    if (st.busy || st.mode !== 'planet') return;
    st.busy = true; st.tour = -1; await hideDim();
    const was = st.current;
    st.mode = 'system'; st.current = null; orbit.gr = orbit.r = overR(); orbit.gphi = orbit.phi = overPhi();
    if (GL) { const p = N[was].g.position; orbit.th = orbit.gth = Math.atan2(p.x, p.z) + 0.35; }
    SND.whoosh(1.4); await fly(1700, 14, 8);
    uni.classList.remove('away'); uni.setAttribute('aria-hidden', 'false'); st.busy = false; st.lastInteract = performance.now();
    const b = dock.querySelector('[data-id="' + was + '"]'); if (b) b.focus({ preventScroll: true }); st.hover = null;
  }

  /* ---------- enter and leave ---------- */
  async function enter(id) {
    if (st.on) { if (id) select(id); return; }
    st.on = true; st.busy = true; st.returnFocus = document.activeElement;
    root.classList.add('locked', 'space'); uni.classList.add('on'); uni.setAttribute('aria-hidden', 'false');
    orbit.gr = orbit.r = overR(); orbit.gphi = orbit.phi = overPhi();
    if (GL && !id) { orbit.th = orbit.gth = 0; }
    if (id) { if (GL && st.pose === null) { const g = orbitPose(); cam.p.copy(g.p); cam.t.copy(g.t); key = 0.7; } await goTo(id); return; }
    uni.classList.add('away');
    st.mode = 'system'; SND.whoosh(2.4);
    await fly(2600, 30, 10);
    uni.classList.remove('away'); st.busy = false; st.lastInteract = performance.now();
    $('#uTour').focus({ preventScroll: true });
  }
  async function exit() {
    if (st.busy) return;
    if (st.mode === 'planet') await hideDim();
    st.mode = 'page'; st.current = null; st.tour = -1; st.on = false; st.hover = null; flight = null;
    readScroll(); sharpen({ hero: 'agentic', method: 'gateway', contact: 'rag' }[st.pose] || null);
    uni.classList.remove('on', 'away'); uni.setAttribute('aria-hidden', 'true');
    root.classList.remove('locked', 'space');
    if (st.returnFocus && st.returnFocus.focus) st.returnFocus.focus({ preventScroll: true });
  }

  /* ---------- the page drives the sky ---------- */
  let poseEls = null;
  function readScroll() {
    if (!poseEls) poseEls = $$('[data-pose]');
    let best = null, area = 0;
    poseEls.forEach(el => { const r = el.getBoundingClientRect(), a = Math.min(r.bottom, H) - Math.max(r.top, 0); if (a > area) { area = a; best = el; } if (el.dataset.pose === 'hero') st.heroT = clamp(-r.top / Math.max(1, r.height), 0, 1); });
    const p = best ? best.dataset.pose : null;
    if (p !== st.pose) { const was = st.pose; st.pose = p; const near = { hero: 'agentic', method: 'gateway', contact: 'rag' }[p]; if (GL && near && frames > 5) sharpen(near); if (GL && p && was === null) { const g = goalPose(); cam.p.copy(g.p); cam.t.copy(g.t); cam.fov = g.fov; cam.ox = g.ox; cam.oy = g.oy; key = g.key; } }
  }
  window.addEventListener('scroll', () => { if (st.mode === 'page') readScroll(); }, { passive: true });

  init();
  if (GL) setTimeout(() => sharpen('agentic'), 60);
  return { enter, exit, select, thumbHtml, paint: paintThumb, debug: { st, orbit, N, get cam() { return cam; }, get key() { return key; } } };
})();
