// Màu và ảnh của từng bài. Có poster thì mọi thứ lấy từ poster; chưa có thì vẽ sọc màu theo độ to nhỏ của bài.
const Art = (() => {
  const LAC = { cham: [212, 46], son: [10, 58], bac: [215, 8], luc: [160, 34], canhgian: [32, 52], tim: [330, 38] }, NAMES = Object.keys(LAC);
  const hash = s => { let h = 9; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 387420489); return h >>> 0; };
  const hsl = (h, s, l) => `hsl(${Math.round(h)} ${Math.round(s)}% ${Math.round(l)}%)`, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const tone = s => s.hue != null ? [s.hue, s.sat] : LAC[s.lac] || LAC[NAMES[hash(s.id) % 6]];
  const make = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const jpeg = (c, q = .88) => new Promise(ok => c.toBlob(ok, 'image/jpeg', q));

  function pal(song) {
    const [h, s] = tone(song), k = clamp(s * .5, 0, 26);
    return { bg: hsl(h, k, 8), panel: hsl(h, k, 13), line: hsl(h, k, 25), soft: hsl(h, clamp(s * .3, 0, 14), 73), ink: hsl(h, clamp(s * .3, 0, 14), 96), accent: hsl(h, clamp(s * 1.1, 0, 72), 80) };
  }
  function stripes(song, n) {
    const [h, s] = tone(song), c = make(n, n), x = c.getContext('2d'), N = 32, k = song.env.length / N;
    for (let i = 0; i < N; i++) { let e = 0; for (let j = 0; j < k; j++) e += song.env[Math.floor(i * k + j)] || 0; e = clamp(e / k, 0, 1); x.fillStyle = hsl(h + (e - .5) * 34, clamp(s * 1.15, 0, 70), 12 + e ** 1.5 * 66); x.fillRect(Math.round(i * n / N), 0, Math.ceil(n / N) + 1, n); }
    return c;
  }
  async function square(blob, n) { const b = await createImageBitmap(blob), m = Math.min(b.width, b.height), c = make(Math.min(n, m), Math.min(n, m)); c.getContext('2d').drawImage(b, (b.width - m) / 2, (b.height - m) / 2, m, m, 0, 0, c.width, c.height); b.close?.(); return c; }
  // Ảnh vuông cỡ vừa, dùng cho danh sách để nghìn bài vẫn nhẹ
  const tile = async s => jpeg(s.pic ? await square(s.pic, 480) : stripes(s, 960));
  async function hueOf(blob) {
    const x = (await square(blob, 1e4)).getContext('2d'), t = make(24, 24).getContext('2d'); t.imageSmoothingQuality = 'high'; t.drawImage(x.canvas, 0, 0, 24, 24); const d = t.getImageData(0, 0, 24, 24).data, bins = Array(24).fill(0); let sat = 0;
    for (let i = 0; i < d.length; i += 4) { const [r, g, l] = [d[i], d[i + 1], d[i + 2]], M = Math.max(r, g, l), m = Math.min(r, g, l), q = M - m; if (!q) continue; const h = (M === r ? (g - l) / q + 6 : M === g ? (l - r) / q + 2 : (r - g) / q + 4) % 6; bins[h * 4 | 0] += q; sat += q / M; }
    const i = bins.indexOf(Math.max(...bins)); return { hue: i * 15 + 7, sat: Math.round(clamp(sat / 576 * 100, 0, 68)) };
  }
  // Kéo mép poster thành vệt màu: lấy một hàng (hoặc cột) điểm ảnh sát mép, CSS kéo dài ra
  function pull(img, side) {
    const w = img.naturalWidth, h = img.naturalHeight, down = side === 'bottom', e = Math.max(1, Math.round((down ? h : w) * .02)), c = down ? make(Math.min(w, 960), 1) : make(1, Math.min(h, 960)), x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    if (down) x.drawImage(img, 0, h - e, w, e, 0, 0, c.width, 1); else x.drawImage(img, side === 'left' ? 0 : w - e, 0, e, h, 0, 0, 1, c.height);
    return c;
  }
  return { pal, tile, square, jpeg, hueOf, pull, make };
})();
