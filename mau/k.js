// Khảm trai: mỗi bài là một bông cúc xà cừ trên sơn then. Cánh dài ngắn theo độ to nhỏ, sáng dần theo tiến độ.
{
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = s => { let h = 9; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 387420489); return h >>> 0; };
  const hsl = (h, s, l, a = 1) => `hsl(${h} ${s}% ${l}% / ${a})`, base = Art.pal, make = Art.make, T = Math.PI * 2;
  const pal = s => { const { h } = base(s); return { h, bg: '#050507', panel: hsl(h, 14, 9), ink: '#f6f4f8', accent: hsl(h + 30, 60, 84), line: hsl(h, 12, 22), soft: hsl(h, 12, 70) }; };
  // Ánh xà cừ: đổi màu theo góc nhìn
  const nacre = (h, a, r, lit) => { const w = Math.sin(a * 2 + r() * .9) * 62 + Math.sin(a * 5) * 26; return hsl(h + 24 + w, lit ? 46 + r() * 40 : 20, lit ? 66 + r() * 28 : 18 + r() * 9); };
  const lvl = (e, t, n) => { const c = t * e.length, k = Math.ceil(e.length / n / 2); let m = 0, q = 0; for (let i = -k; i <= k; i++) { m += e[(Math.floor(c) + i + e.length) % e.length]; q++; } return m / q; };
  function flower(c, d, s, lit) {
    const R = d / 2, h = pal(s).h, r = rng(hash(s.id)); c.save(); c.translate(R, R);
    for (const [n, r0, len, off, wide] of [[48, .5, .47, 0, .98], [36, .33, .33, .5, .98], [24, .2, .21, 0, .98]]) for (let i = 0; i < n; i++) {
      const t = ((i + off) / n) % 1, a = t * T, e = lvl(s.env, t, n), L = R * (len * (.38 + .62 * e)), q = R * r0, W = Math.PI * (q + L * .55) / n * wide;
      const P = new Path2D(); P.moveTo(0, -q); P.bezierCurveTo(W * .9, -q - L * .22, W * 1.25, -q - L * .74, W * .6, -q - L * .94); P.quadraticCurveTo(0, -q - L * 1.05, -W * .6, -q - L * .94); P.bezierCurveTo(-W * 1.25, -q - L * .74, -W * .9, -q - L * .22, 0, -q); c.save(); c.rotate(a); c.save(); c.clip(P);
      const cut = 5; for (let j = 0; j < cut; j++) { const y0 = -q - L * 1.04 * j / cut, y1 = -q - L * 1.04 * (j + 1) / cut, sk = (r() - .5) * L * .12; for (const m of [-1, 1]) { c.fillStyle = nacre(h, a + j * .23 + m * .12, r, lit); c.beginPath(); c.moveTo(0, y0); c.lineTo(m * W * 1.2, y0 + sk); c.lineTo(m * W * 1.2, y1 + sk); c.lineTo(0, y1); c.fill(); } }
      if (lit) { const g = c.createLinearGradient(-W, 0, W, 0); g.addColorStop(0, '#fff0'); g.addColorStop(.42, '#ffffff66'); g.addColorStop(.6, '#fff0'); c.fillStyle = g; c.fillRect(-W * 1.2, -q - L * 1.1, W * 2.4, L * 1.2); }
      c.restore(); c.lineWidth = Math.max(.5, R * .0022); c.strokeStyle = lit ? hsl(44, 60, 78, .75) : hsl(h, 14, 34, .8); c.stroke(P); c.restore();
    }
    // nhụy: vòng chỉ vàng và hạt
    c.strokeStyle = hsl(43, 62, lit ? 70 : 34); for (const [q, w] of [[.185, .006], [.17, .002]]) { c.lineWidth = R * w; c.beginPath(); c.arc(0, 0, R * q, 0, T); c.stroke(); }
    for (let i = 0; i < 90; i++) { const a = i * 2.39996, q = R * .15 * Math.sqrt(i / 90); c.fillStyle = i % 4 ? nacre(h, a, r, lit) : hsl(43, 70, lit ? 68 : 30); c.beginPath(); c.arc(Math.cos(a) * q, Math.sin(a) * q, R * .0082, 0, T); c.fill(); }
    c.restore();
  }
  function ground(c, w, h, s, cx, cy, R) {
    const p = pal(s), r = rng(hash(s.id) + 3); c.fillStyle = p.bg; c.fillRect(0, 0, w, h);
    const g = c.createRadialGradient(cx, cy, R * .3, cx, cy, R * 2.1); g.addColorStop(0, hsl(p.h, 44, 22, .95)); g.addColorStop(.5, hsl(p.h + 14, 40, 11, .8)); g.addColorStop(1, hsl(p.h, 30, 4, 0)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const u = Math.sqrt(w * h); for (let i = 0; i < 230; i++) { const a = r() * T, q = R * (1.02 + r() ** 2 * 1.5), z = u * (.0008 + r() ** 5 * .006); c.fillStyle = hsl(p.h + 24 + r() * 120 - 60, 50, 76, .16 + r() * .6); c.save(); c.translate(cx + Math.cos(a) * q, cy + Math.sin(a) * q); c.rotate(r() * 6); c.beginPath(); c.moveTo(-z, 0); c.lineTo(0, -z * .7); c.lineTo(z * 1.2, 0); c.lineTo(0, z); c.fill(); c.restore(); }
  }
  Object.assign(Art, {
    pal,
    cover(s, w, h) { const c = make(w, h), x = c.getContext('2d'), tall = h > w * 1.2, d = tall ? h * 1.02 : w * .93, cx = tall ? w * .92 : w / 2, cy = tall ? h * .36 : h / 2; ground(x, w, h, s, cx, cy, d / 2); const m = make(d, d); flower(m.getContext('2d'), d, s, true); x.drawImage(m, cx - d / 2, cy - d / 2); if (tall) { const g = x.createLinearGradient(0, h * .6, 0, h); g.addColorStop(0, '#05050700'); g.addColorStop(1, '#050507ee'); x.fillStyle = g; x.fillRect(0, 0, w, h); } return c; },
    scene(el, w, h, s, k) {
      const full = el.id === 'fullScene', wide = w > 700, d = full ? Math.min(w * (wide ? .6 : 1.04), h * .62) : wide ? h * 1.18 : w * 1.12, cx = !full && wide ? w - d * .43 : w / 2, cy = full ? h * (wide ? .4 : .35) : wide ? h * .5 : h * .36;
      const mk = (W, H, f) => { const c = make(W * k, H * k); f(c.getContext('2d'), c.width, c.height); c.style.width = W + 'px'; c.style.height = H + 'px'; return c; };
      const a = mk(w, h, (c, W, H) => ground(c, W, H, s, cx * k, cy * k, d * k / 2)), dim = mk(d, d, (c, W) => flower(c, W, s, false)), lit = mk(d, d, (c, W) => flower(c, W, s, true)), box = document.createElement('div');
      a.className = 'fit'; box.style.cssText = `position:absolute;left:${cx - d / 2}px;top:${cy - d / 2}px;width:${d}px;height:${d}px`; box.append(dim, lit);
      return { nodes: [a, box], move(p) { const g = `conic-gradient(#000 ${(p * 360).toFixed(1)}deg,#0000 ${(p * 360 + 5).toFixed(1)}deg)`; lit.style.webkitMaskImage = g; lit.style.maskImage = g; return .5; } };
    }
  });
}
