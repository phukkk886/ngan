// Khắc gỗ: tranh in mảng màu phẳng, nét đen đậm, mặt trời hoa văn trống đồng.
{
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = s => { let h = 9; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 387420489); return h >>> 0; }, make = Art.make, T = Math.PI * 2, K = '#17100c', MO = Art.MOTIFS;
  // nền, mặt trời, ba lớp núi
  const SET = { cham: ['#6db3e8', '#fff3d6', '#2f6fc0', '#1f4f9a', '#f2b632'], son: ['#f2643c', '#ffd34d', '#c93a22', '#8f2418', '#f7a823'], bac: ['#d6d0c4', '#ee5a36', '#8d9aa6', '#5b6b7b', '#f3efe6'], luc: ['#7cc79a', '#ffe9a8', '#2f9068', '#1d6a4d', '#f0b429'], canhgian: ['#f6bd34', '#ef4e2d', '#e08a1e', '#a9531a', '#fff0c9'], tim: ['#f49fb0', '#fff0d2', '#d6527c', '#93305c', '#2f9068'] }, N = Object.keys(SET);
  const near = s => { if (s.hue == null) return s.lac || N[hash(s.id) % 6]; if (s.sat < 14) return 'bac'; const h = s.hue; return h < 20 || h > 345 ? 'son' : h < 70 ? 'canhgian' : h < 175 ? 'luc' : h < 270 ? 'cham' : 'tim'; };
  const pal = s => { const c = SET[near(s)]; return { c, bg: c[0], panel: `color-mix(in oklab,${c[0]} 82%,#fff)`, ink: K, accent: K, line: K, soft: `color-mix(in oklab,${K} 84%,${c[0]})` }; };
  const lvl = (env, x, r) => { let a = 0, w = 0; const c = x * (env.length - 1), n = Math.ceil(r * 2); for (let i = Math.floor(c) - n; i <= c + n; i++) { const g = Math.exp(-(((i - c) / r) ** 2)); a += g * env[Math.min(env.length - 1, Math.max(0, i))]; w += g; } return a / w; };
  function drum(c, d, s) { // mặt trống đồng
    const R = d / 2, q = R * .96, C = SET[near(s)], lw = R * .028; c.save(); c.translate(R, R); c.lineWidth = lw; c.strokeStyle = K; c.lineJoin = 'round';
    const ring = (r, f) => { c.beginPath(); c.arc(0, 0, q * r, 0, T); if (f) { c.fillStyle = f; c.fill(); } c.stroke(); }; ring(1, C[1]); ring(.86); c.lineWidth = lw * .7; ring(.8); ring(.6); ring(.55);
    c.fillStyle = K; for (let i = 0; i < 60; i++) { c.save(); c.rotate(i / 60 * T); c.beginPath(); c.moveTo(-q * .03, -q * .87); c.lineTo(0, -q * .985); c.lineTo(q * .03, -q * .87); c.fill(); c.restore(); }
    for (let i = 0; i < 12; i++) { c.save(); c.rotate(i / 12 * T); c.translate(0, -q * .7); c.beginPath(); c.moveTo(-q * .14, q * .05); c.quadraticCurveTo(-q * .03, -q * .1, q * .06, -q * .02); c.lineTo(q * .17, -q * .035); c.lineTo(q * .06, q * .025); c.quadraticCurveTo(0, q * .08, -q * .14, q * .05); c.fill(); c.restore(); } // chim lạc
    c.fillStyle = C[2]; c.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * T - T / 4, r = i % 2 ? .16 : .5; c.lineTo(Math.cos(a) * q * r, Math.sin(a) * q * r); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = K; c.beginPath(); c.arc(0, 0, q * .055, 0, T); c.fill(); c.restore();
  }
  function sky(c, w, h, s) {
    const C = SET[near(s)], r = rng(hash(s.id)), u = Math.min(w, h * 1.3); c.fillStyle = C[0]; c.fillRect(0, 0, w, h); c.strokeStyle = K; c.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const x = w * [.8, .1, .56][i] + r() * w * .08, y = h * [.12, .24, .3][i], z = u * [.07, .055, .04][i]; c.lineWidth = u * .0085; c.fillStyle = C[4] === '#2f9068' ? '#fff' : i % 2 ? '#fff' : C[4]; c.beginPath(); c.moveTo(x - z * 1.2, y + z); c.arc(x - z * 1.2, y + z * .2, z * .8, 1.571, 5.2); c.arc(x, y - z * .2, z, 3.8, 5.9); c.arc(x + z * 1.3, y + z * .25, z * .8, 4.4, 7.854); c.closePath(); c.fill(); c.stroke(); for (const [a, b] of [[-1.2, .25], [0, -.15], [1.3, .3]]) { c.beginPath(); for (let t = 0; t < 8; t += .3) c.lineTo(x + a * z + Math.cos(t) * z * .06 * t, y + b * z + Math.sin(t) * z * .06 * t); c.stroke(); } }
  }
  function land(c, w, h, s, lit, hz) {
    const C = SET[near(s)], r = rng(hash(s.id) + 7), u = Math.min(w, h * 1.3), m = s.motif || MO[(hash(s.id) >> 5) % 6], lw = u * .0095; c.lineJoin = c.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      const f = x => h * (hz + .06 + k * .13) - h * [.3, .22, .12][k] * (lvl(s.env, Math.min(1, Math.max(0, x / w + [0, .07, -.05][k])), [4.5, 2.6, 3.5][k]) - .3), col = [C[4], C[2], C[3]][k];
      const path = dy => { c.beginPath(); for (let x = -9; x <= w + 9; x += 4) c.lineTo(x, f(x) + dy); };
      path(0); c.lineTo(w + 9, h + 9); c.lineTo(-9, h + 9); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = K; c.lineWidth = lw; path(0); c.stroke();
      // nét đục theo sườn núi
      c.lineWidth = lw * .55; for (let x = r() * 9; x < w; x += u * .021) { const y = f(x), L = u * (.03 + lvl(s.env, Math.min(1, x / w), .6) * .13) * (.6 + r() * .6); c.beginPath(); c.moveTo(x, y + u * .017); c.lineTo(x + (f(x + 8) - y) * .9, y + u * .017 + L); c.stroke(); }
      if (k === 1) add[m](c, w, h, f, u, r, C, lw);
    }
  }
  const add = {
    nui(c, w, h, f, u, r, C, lw) { c.lineWidth = lw * .9; for (let i = 0; i < 5; i++) { const x = w * (.5 + i * .075), y = h * (.17 + Math.abs(i - 2) * .025), z = u * .026; c.beginPath(); c.moveTo(x - z, y - z * .5); c.quadraticCurveTo(x - z * .3, y - z * .6, x, y); c.quadraticCurveTo(x + z * .3, y - z * .6, x + z, y - z * .5); c.stroke(); } },
    pho(c, w, h, f, u, r, C, lw) { for (let x = u * .02; x < w;) { const b = u * (.1 + r() * .06), y = f(x + b / 2) - u * (.06 + r() * .12); c.lineWidth = lw * .9; c.fillStyle = [C[1], '#fff3dc', C[4]][r() * 3 | 0]; c.beginPath(); c.rect(x, y, b, h - y); c.fill(); c.stroke(); c.fillStyle = C[3]; c.beginPath(); c.moveTo(x - b * .12, y); c.quadraticCurveTo(x + b * .1, y - u * .01, x + b * .2, y - u * .05); c.lineTo(x + b * .8, y - u * .05); c.quadraticCurveTo(x + b * .9, y - u * .01, x + b * 1.12, y); c.closePath(); c.fill(); c.stroke(); c.fillStyle = K; for (let j = 0; j < 3; j++) for (const q of [.2, .6]) c.fillRect(x + b * q, y + u * (.022 + j * .05), b * .2, u * .028); x += b * 1.12; } },
    song(c, w, h, f, u, r, C, lw) { const R = u * .06; c.lineWidth = lw * .75; for (let j = 0; j < 5; j++) for (let x = j % 2 ? 0 : R; x < w + R; x += R * 2) { const y = f(x) + R * (.8 + j * .62); for (const q of [1, .66, .33]) { c.beginPath(); c.arc(x, y, R * q, Math.PI, 0); c.fillStyle = q === 1 ? '#fff7e6' : q > .5 ? C[2] : C[1]; c.fill(); c.stroke(); } } },
    tre(c, w, h, f, u, r, C, lw) { for (let i = 0; i < w / u * 7; i++) { const x = (i + .3 + r() * .4) * u / 7, z = u * .02, top = f(x) - u * (.25 + r() * .3); c.lineWidth = lw * .8; for (let y = h; y > top; y -= u * .09) { c.fillStyle = C[2]; c.beginPath(); c.rect(x - z / 2, y - u * .09, z, u * .088); c.fill(); c.stroke(); if (y < f(x) && r() < .8) for (const a of [-.5, .35, 2.7]) { c.save(); c.translate(x, y); c.rotate(a + r() * .3); c.fillStyle = r() < .3 ? C[4] : C[3]; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(u * .04, -u * .022, u * .095, 0); c.quadraticCurveTo(u * .04, u * .02, 0, 0); c.fill(); c.stroke(); c.restore(); } } } },
    doi(c, w, h, f, u, r, C, lw) { this.nui(c, w, h, f, u, r, C, lw); },
    sen(c, w, h, f, u, r, C, lw) { for (let i = 0; i < w / u * 5; i++) { const x = (i + .3 + r() * .4) * u / 5, y = f(x) - u * (.02 + r() * .1), z = u * (.055 + r() * .02); c.lineWidth = lw * .8; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + u * .3); c.stroke(); for (const a of [-1.2, 1.2, -.65, .65, 0]) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = a ? '#ffd9df' : '#fff'; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-z * .7, -z * .5, -z * .4, -z * 1.2, 0, -z * 1.6); c.bezierCurveTo(z * .4, -z * 1.2, z * .7, -z * .5, 0, 0); c.fill(); c.stroke(); c.restore(); } } }
  };
  Object.assign(Art, {
    pal,
    cover(s, w, h) { const c = make(w, h), x = c.getContext('2d'), tall = h > w * 1.2, d = tall ? w * .8 : w * .62; sky(x, w, h, s); const m = make(d, d); drum(m.getContext('2d'), d, s); x.drawImage(m, w * .56 - d / 2, h * (tall ? .3 : .36) - d / 2); land(x, w, h, s, 1, tall ? .52 : .62); return c; },
    scene(el, w, h, s, k) {
      const full = el.id === 'fullScene', hz = full ? .3 : .56, d = Math.min(w * .62, h * .54), mk = (W, H, f) => { const c = make(W * k, H * k); f(c.getContext('2d'), c.width, c.height); c.style.width = W + 'px'; c.style.height = H + 'px'; return c; };
      const a = mk(w, h, (c, W, H) => sky(c, W, H, s)), sun = mk(d, d, (c, W) => drum(c, W, s)), f = mk(w, h, (c, W, H) => land(c, W, H, s, 1, hz));
      return { nodes: [a, sun, f], move(p) { const [x, y] = [.2 + .6 * p, full ? .27 - .07 * Math.sin(Math.PI * p) : hz * (.68 - .22 * Math.sin(Math.PI * (.1 + .8 * p)))]; sun.style.transform = `translate(${x * w - d / 2}px,${y * h - d / 2}px) rotate(${p * 180}deg)`; return x; } };
    }
  });
}
