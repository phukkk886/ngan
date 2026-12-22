// Lụa: độ to nhỏ của bài hát thành nếp lụa dệt từ hàng trăm sợi sáng.
{
  const hash = s => { let h = 9; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 387420489); return h >>> 0; };
  const hsl = (h, s, l, a = 1) => `hsl(${h} ${s}% ${l}% / ${a})`, base = Art.pal, make = Art.make;
  const pal = s => { const p = base(s), h = p.h; return { h, bg: hsl(h, 46, 8), panel: hsl(h + 8, 34, 15), ink: '#fff', accent: hsl(h + 34, 92, 78), line: hsl(h, 26, 32), soft: hsl(h + 10, 30, 80) }; };
  const lvl = (env, x, r) => { let a = 0, w = 0; const c = x * (env.length - 1), n = Math.ceil(r * 2); for (let i = Math.floor(c) - n; i <= c + n; i++) { const g = Math.exp(-(((i - c) / r) ** 2)); a += g * env[Math.min(env.length - 1, Math.max(0, i))]; w += g; } return a / w; };
  // mỗi dải: [vị trí giữa, bề rộng, lệch màu, pha]
  const bands = s => { const q = hash(s.id) % 100 / 16; return [[.34, .34, 46, q], [.56, .3, -26, q + 2.1], [.46, .2, 12, q + 4.4]]; };
  const mid = (s, b, x) => { const e = lvl(s.env, Math.min(1, Math.max(0, x)), 3.2); return b[0] + (e - .5) * -.26 + Math.sin(x * 3.1 + b[3]) * .12 + Math.sin(x * 6.7 + b[3] * 2) * .035; };
  function silk(c, w, h, s, lit, y0 = 0, H = h) {
    const p = pal(s), n = 150, st = Math.max(3, w / 170); c.globalCompositeOperation = 'lighter'; c.lineWidth = Math.max(.7, H / n * .33);
    for (const b of bands(s)) {
      const g = c.createLinearGradient(0, 0, w, 0); for (let i = 0; i <= 6; i++) g.addColorStop(i / 6, hsl(p.h + b[2] + Math.sin(i * 1.3 + b[3]) * 26, lit ? 88 : 50, lit ? 60 : 42)); c.strokeStyle = g;
      const M = []; for (let x = -st; x <= w + st; x += st) { const u = x / w, tw = Math.cos(u * 4.2 + b[3] * 1.7), e = lvl(s.env, Math.min(1, Math.max(0, u)), 2); M.push([x, mid(s, b, u), b[1] * (.55 + e * .7), tw, u]); }
      for (let i = 0; i < n; i++) { const v = i / (n - 1) - .5; c.globalAlpha = (lit ? .5 : .32) * (.12 + .88 * Math.abs(Math.sin(v * 9 + b[3])) ** 2.2) * (1 - (Math.abs(v) * 2) ** 6); c.beginPath(); for (const [x, m, t, tw, u] of M) c.lineTo(x, y0 + H * (m + t * (v * tw + (v * v - .08) * 1.1 * Math.sin(u * 4.2 + b[3] * 1.7) + .06 * Math.sin(v * 12 + u * 7 + b[3])))); c.stroke(); }
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  function ground(c, w, h, s) { const p = pal(s), g = c.createLinearGradient(0, 0, w * .4, h); g.addColorStop(0, hsl(p.h + 26, 54, 17)); g.addColorStop(.55, hsl(p.h, 52, 11)); g.addColorStop(1, p.bg); c.fillStyle = g; c.fillRect(0, 0, w, h); }
  Object.assign(Art, {
    pal,
    cover(s, w, h) { const c = make(w, h), x = c.getContext('2d'); ground(x, w, h, s); if (h > w * 1.2) { x.save(); x.translate(w * 1.12, -h * .04); x.rotate(Math.PI / 2); silk(x, h * 1.1, w * 1.25, s, true); x.restore(); } else silk(x, w, h, s, true); return c; },
    scene(el, w, h, s, k) {
      const mk = f => { const c = make(w * k, h * k); f(c.getContext('2d'), c.width, c.height); c.className = 'fit'; return c; }, full = el.id === 'fullScene', y0 = full ? .02 : -.04, H = full ? .72 : .92;
      const a = mk((c, W, Q) => { ground(c, W, Q, s); silk(c, W, Q, s, false, y0 * Q, H * Q); }), l = mk((c, W, Q) => { ground(c, W, Q, s); silk(c, W, Q, s, true, y0 * Q, H * Q); }), lit = document.createElement('div'), dot = document.createElement('i'); lit.className = 'lit'; lit.append(l); dot.className = 'bead';
      return { nodes: [a, lit, dot], move(p) { const x = .06 + p * .88, g = `linear-gradient(90deg,#000 ${(x * 100 - 14).toFixed(2)}%,#0000 ${(x * 100 + 1).toFixed(2)}%)`; lit.style.webkitMaskImage = g; lit.style.maskImage = g; dot.style.transform = `translate(${x * w}px,${(y0 + mid(s, bands(s)[2], x) * H) * h}px)`; return x; } };
    }
  });
}
