// Vẽ tranh sơn mài từ âm thanh của bài hát.
// song.env: 96 mức to nhỏ (0..1) theo thời gian, dùng làm đường núi.
const Art = (() => {
  const LAC = { // sắc độ và độ đậm của từng loại sơn
    cham: [208, 62], son: [9, 72], bac: [218, 12], luc: [166, 52], canhgian: [25, 68], tim: [322, 44]
  };
  const NAMES = Object.keys(LAC), MOTIFS = ['nui', 'pho', 'song', 'tre', 'doi', 'sen'];
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = s => { let h = 9; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 387420489); return h >>> 0; };
  const hsl = (h, s, l, a = 1) => `hsl(${h} ${s}% ${l}% / ${a})`;

  function pal(song) {
    const [h, s] = song.hue != null ? [song.hue, song.sat] : LAC[song.lac] || LAC[NAMES[hash(song.id) % 6]];
    const silver = s < 20 || (h > 180 && h < 300);
    return {
      h, s,
      sky: [hsl(h, s, 11), hsl(h + 6, s, 27), hsl(h + 16, s * .95, 47)],
      far: hsl(h + 6, s * .9, 30), near: hsl(h, s * .85, 6),
      leaf: silver ? [205, 22, 82] : [41, 74, 66],
      ink: hsl(h, 30, 96), accent: silver ? hsl(200, 34, 84) : hsl(42, 82, 71),
      bg: hsl(h, s * .75, 8), panel: hsl(h, s * .6, 14), line: hsl(h, s * .5, 26), soft: hsl(h, Math.min(s, 26), 76)
    };
  }
  const motif = s => s.motif || MOTIFS[(hash(s.id) >> 5) % 6];

  // Mức to nhỏ tại x, làm mượt theo độ rộng r
  function level(env, x, r) {
    let a = 0, w = 0; const c = x * (env.length - 1), n = Math.ceil(r * 2);
    for (let i = Math.floor(c) - n; i <= c + n; i++) { const g = Math.exp(-(((i - c) / r) ** 2)); a += g * env[Math.min(env.length - 1, Math.max(0, i))]; w += g; }
    return a / w;
  }

  function back(c, w, h, s, hz = .6) {
    const p = pal(s), r = rng(hash(s.id)), g = c.createLinearGradient(0, 0, 0, h * hz * 1.05);
    p.sky.forEach((k, i) => g.addColorStop([0, .5, 1][i], k)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    // vệt sơn mài mòn
    for (let i = 0; i < 26; i++) { c.fillStyle = hsl(p.h + r() * 30 - 8, p.s, 20 + r() * 45, .035); c.beginPath(); c.ellipse(r() * w, r() * h * hz, w * (.15 + r() * .4), h * (.008 + r() * .05), 0, 0, 7); c.fill(); }
    // mây dát vàng, bạc
    const [lh, ls, ll] = p.leaf, u = Math.sqrt(w * h);
    for (let k = 0; k < 4; k++) {
      const cx = r() * w, cy = h * hz * (.1 + r() * .72), sx = w * (.12 + r() * .2), sy = h * .012 + r() * h * .028, n = 190;
      for (let i = 0; i < n; i++) {
        const a = (r() + r() + r() - 1.5) * 1.5, b = (r() + r() - 1) * 1.3, z = u * (.0016 + r() ** 3 * .013) * (1.2 - Math.abs(a) * .6);
        c.fillStyle = hsl(lh + r() * 8 - 4, ls, ll - 16 + r() * 26, .2 + r() * .65);
        const x = cx + a * sx, y = cy + b * sy + a * a * sy; c.beginPath();
        const m = 4 + (r() * 3 | 0), t0 = r() * 6; for (let j = 0; j < m; j++) { const t = t0 + j / m * 6.283, q = z * (.55 + r() * .6); c.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q); } c.fill();
      }
    }
  }

  // Mặt trăng (hoặc mặt trời) khảm vỏ trứng
  function moon(c, d, s) {
    const r = rng(hash(s.id) + 5), p = pal(s), sun = motif(s) === 'doi', R = d / 2, q = d * .33;
    const g = c.createRadialGradient(R, R, q * .8, R, R, R); g.addColorStop(0, sun ? 'hsl(38 90% 68% / .5)' : 'hsl(44 60% 88% / .34)'); g.addColorStop(1, 'hsl(44 60% 88% / 0)');
    c.fillStyle = g; c.fillRect(0, 0, d, d); c.save(); c.beginPath(); c.arc(R, R, q, 0, 7); c.clip();
    c.fillStyle = sun ? 'hsl(28 70% 34%)' : hsl(p.h, 22, 44); c.fillRect(0, 0, d, d);
    const n = 13, z = 2 * q / n, pt = []; for (let y = 0; y <= n + 1; y++) for (let x = 0; x <= n + 1; x++) pt.push([R - q + (x - .5 + (r() - .5) * .8) * z, R - q + (y - .5 + (r() - .5) * .8) * z]);
    const W = n + 2;
    for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) {
      const v = [pt[y * W + x], pt[y * W + x + 1], pt[(y + 1) * W + x + 1], pt[(y + 1) * W + x]], mx = v.reduce((a, b) => a + b[0], 0) / 4, my = v.reduce((a, b) => a + b[1], 0) / 4;
      const shade = ((mx - R) + (my - R)) / q * 7, tri = r() < .5 ? [[v[0], v[1], v[2]], [v[0], v[2], v[3]]] : [[v[0], v[1], v[3]], [v[1], v[2], v[3]]];
      for (const t of tri) {
        const ax = (t[0][0] + t[1][0] + t[2][0]) / 3, ay = (t[0][1] + t[1][1] + t[2][1]) / 3;
        c.fillStyle = sun ? hsl(40 + r() * 8, 88, 68 + r() * 16 - shade) : hsl(42, 38 + r() * 20, 88 + r() * 8 - shade);
        c.beginPath(); for (const [X, Y] of t) c.lineTo(ax + (X - ax) * .9, ay + (Y - ay) * .9); c.fill();
      }
    }
    c.restore();
  }

  function front(c, w, h, s, lit, hz = .6) {
    const p = pal(s), [lh, ls, ll] = p.leaf, m = motif(s), r = rng(hash(s.id) + 11), env = s.env, u = Math.min(w, h * 1.4);
    const gold = (a, d = 0) => hsl(lh, ls, ll + d, a), step = Math.max(2, w / 420), A = Math.min(h * .36, w * .5);
    const N = 4, tones = [[30, .9], [21, .9], [13, .85], [6, .8]];
    const Y = [];
    for (let k = 0; k < N; k++) {
      const base = h * (hz + .02 + k * .075), sm = [5, 2.6, 1.5, 3.4][k], ph = r() * 9, amp = A * [.95, .8, .52, .26][k], off = [.0, .0, .06, -.05][k];
      const f = x => { const e = level(env, Math.min(1, Math.max(0, x / w + off)), sm), z = x / u; return base - amp * (e - .25) - A * .05 * (Math.sin(z * 9 + ph) + .5 * Math.sin(z * 23 + ph * 2)) * (k < 3 ? 1 : .5); };
      Y.push(f);
      const [l, sa] = tones[k], g = c.createLinearGradient(0, base - amp, 0, base + h * .16);
      g.addColorStop(0, hsl(p.h + 10 - k * 3, p.s * sa, l + (lit ? 15 - k * 2 : 0))); g.addColorStop(1, hsl(p.h, p.s * sa, Math.max(4, l - 9 + (lit ? 5 - k : 0))));
      const path = dy => { c.beginPath(); for (let x = -step; x <= w + step; x += step) c.lineTo(x, f(x) + dy); };
      path(0); c.lineTo(w, h); c.lineTo(0, h); c.fillStyle = g; c.fill();
      // khắc nét viền
      const lines = m === 'doi' ? 11 : 6;
      for (let j = 0; j < lines; j++) { path(j * j * u * .0022 + j * u * .007); c.lineWidth = Math.max(.6, u * (j ? .0012 : .0028)); c.strokeStyle = gold((lit ? .92 : .26) * (1 - j / lines) ** (j ? 1.7 : 0) * (j ? .6 : 1)); c.stroke(); }
      if (k === 2) motifs[m]?.(c, w, h, { p, f, r, u, lit, gold, env, hz });
    }
    const g = c.createLinearGradient(0, h * (hz + .2), 0, h); g.addColorStop(0, hsl(p.h, p.s * .75, 6, 0)); g.addColorStop(1, hsl(p.h, p.s * .75, 6, 1)); c.fillStyle = g; c.fillRect(0, h * (hz + .2), w, h);
  }

  const motifs = {
    nui(c, w, h, { f, u, gold, lit, r }) { // đàn chim
      for (let i = 0; i < 7; i++) { const x = w * .62 + (i % 2 ? 1 : -1) * i * u * .028, y = f(x) - u * (.2 - i * .009), z = u * .014; c.strokeStyle = gold(lit ? .95 : .5); c.lineWidth = u * .003; c.beginPath(); c.moveTo(x - z, y - z * .4); c.quadraticCurveTo(x - z * .4, y - z * .7, x, y); c.quadraticCurveTo(x + z * .4, y - z * .7, x + z, y - z * .4); c.stroke(); }
    },
    pho(c, w, h, { p, f, r, u, lit, gold, env }) { // dãy nhà mái ngói, cửa sổ sáng đèn
      for (let x = -u * .03; x < w;) {
        const bw = u * (.075 + r() * .05), e = level(env, Math.min(1, Math.max(0, x / w)), 1), bh = u * (.05 + e * .16), y = f(x + bw / 2) + u * .05, top = y - bh;
        c.fillStyle = hsl(p.h, p.s * .8, lit ? 15 : 9); c.fillRect(x, top, bw, h - top);
        c.fillStyle = hsl(p.h - 4, p.s, lit ? 27 : 13); c.beginPath(); c.moveTo(x - bw * .13, top + u * .004); c.quadraticCurveTo(x + bw * .16, top - u * .006, x + bw * .24, top - u * .034); c.lineTo(x + bw * .76, top - u * .034); c.quadraticCurveTo(x + bw * .84, top - u * .006, x + bw * 1.13, top + u * .004); c.fill();
        c.strokeStyle = gold(lit ? .9 : .3); c.lineWidth = u * .002; c.stroke();
        const cols = bw > u * .1 ? 3 : 2, cw = bw / (cols * 2 + 1);
        for (let yy = top + u * .02, k = 0; yy < y + u * .03; yy += u * .036, k++) for (let i = 0; i < cols; i++) { const on = r() < .62; c.fillStyle = on ? (lit ? hsl(42, 92, 70) : hsl(36, 50, 34)) : hsl(p.h, p.s * .5, lit ? 9 : 6); c.beginPath(); c.roundRect(x + cw * (1 + i * 2), yy, cw, u * .021, [cw * .5, cw * .5, 0, 0]); c.fill(); }
        x += bw * (1.06 + r() * .12);
      }
    },
    song(c, w, h, { p, f, u, lit, gold }) { // sóng vảy cá
      const R = u * .062;
      for (let row = 0; row < 7; row++) for (let x = (row % 2 ? 0 : R) - R; x < w + R; x += R * 2) {
        const y = f(x) + R * (.75 + row * .52);
        for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(x, y, R * (1 - k * .24), Math.PI, 0); if (!k) { c.fillStyle = hsl(p.h, p.s * .9, (lit ? 24 : 13) - row * 1.6); c.fill(); } c.strokeStyle = gold((lit ? .85 : .25) * (1 - row * .12) * (k ? .55 : 1)); c.lineWidth = u * (k ? .0014 : .0026); c.stroke(); }
      }
    },
    tre(c, w, h, { p, r, u, lit, gold, env, hz }) { // khóm tre
      const n = Math.round(w / u * 11);
      for (let i = 0; i < n; i++) {
        const x = (i + .2 + r() * .6) / n * w, e = level(env, x / w, 1.2), z = u * (.009 + r() * .011), top = h * hz - u * (.1 + e * .5) + r() * u * .08, lean = (r() - .5) * u * .05;
        const L = (lit ? 34 : 15) + r() * 8; let y = h, X = x; const seg = u * (.075 + r() * .03);
        while (y > top) { const y2 = y - seg, X2 = X + lean * seg / (u * .5); c.fillStyle = hsl(p.h - 14, p.s, L); c.beginPath(); c.moveTo(X - z / 2, y); c.lineTo(X2 - z / 2, y2 + z * .3); c.lineTo(X2 + z / 2, y2 + z * .3); c.lineTo(X + z / 2, y); c.fill(); c.strokeStyle = gold(lit ? .9 : .25); c.lineWidth = u * .0024; c.beginPath(); c.moveTo(X2 - z * .7, y2 + z * .2); c.lineTo(X2 + z * .7, y2 + z * .2); c.stroke();
          if (y2 < h * hz && r() < .75) for (let k = 0; k < 4; k++) { const a = (r() < .5 ? 0 : Math.PI) + (r() - .3) * .9, q = u * (.05 + r() * .045); c.save(); c.translate(X2, y2); c.rotate(a); c.fillStyle = r() < .28 ? gold(lit ? .95 : .3) : hsl(p.h - 20, p.s, L + 6 + r() * 12); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(q * .35, -q * .13, q, q * .06); c.quadraticCurveTo(q * .4, q * .11, 0, 0); c.fill(); c.restore(); }
          y = y2; X = X2; }
      }
    },
    sen(c, w, h, { p, f, r, u, lit, gold, env }) { // đầm sen
      const n = Math.round(w / u * 7), it = []; for (let i = 0; i < n; i++) it.push([(i + .15 + r() * .7) / n * w, r()]);
      for (const [x, q] of it) { const y = f(x) + u * (.05 + q * .06), z = u * (.05 + q * .035); c.fillStyle = hsl(168, 34, lit ? 25 : 12); c.beginPath(); c.ellipse(x + z, y + z * .3, z * 1.2, z * .34, -.05, .25, 6.1); c.lineTo(x + z, y + z * .3); c.fill(); c.strokeStyle = gold(lit ? .7 : .22); c.lineWidth = u * .0016; c.stroke(); }
      for (const [x, q] of it) {
        const e = level(env, x / w, 1.2), y = f(x) - u * (.015 + e * .13), z = u * (.035 + q * .024 + e * .016);
        c.strokeStyle = hsl(168, 34, lit ? 32 : 15); c.lineWidth = u * .005; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + z * .3, y + u * .1, x, f(x) + u * .1); c.stroke();
        for (const a of [-1.15, 1.15, -.78, .78, -.4, .4, 0]) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = hsl(338 + Math.abs(a) * 8, lit ? 68 : 34, (lit ? 80 : 32) - Math.abs(a) * (lit ? 15 : 6)); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-z * .6, -z * .5, -z * .32, -z * 1.2, 0, -z * 1.55); c.bezierCurveTo(z * .32, -z * 1.2, z * .6, -z * .5, 0, 0); c.fill(); c.strokeStyle = gold(lit ? .75 : .2, 8); c.lineWidth = u * .0014; c.stroke(); c.restore(); }
      }
    }
  };

  const make = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  // Vị trí trăng theo tiến độ 0..1, tính theo phần của khung
  const arc = (t, hz = .6) => [.17 + .66 * t, hz * (.62 - .27 * Math.sin(Math.PI * (.08 + .84 * t)))];

  function cover(song, w, h, at = .66) {
    const c = make(w, h), x = c.getContext('2d'), d = Math.min(w * .86, h * .66), mx = at, my = .3;
    back(x, w, h, song, .62); const m = make(d, d); moon(m.getContext('2d'), d, song); x.drawImage(m, mx * w - d / 2, my * h - d / 2); front(x, w, h, song, true, .62); return c;
  }
  return { pal, back, moon, front, cover, arc, make, NAMES, MOTIFS };
})();
