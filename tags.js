// Đọc tên bài, ca sĩ, album, ảnh bìa trong file MP3, M4A, FLAC.
const readTags = async file => {
  const out = {}, u8 = async (a, b) => new Uint8Array(await file.slice(a, b).arrayBuffer());
  const str = (b, i, n) => String.fromCharCode(...b.subarray(i, i + n)), be = (b, i) => ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0;
  const utf = b => new TextDecoder().decode(b);
  const MAX = 24e6, h = await u8(0, 12);
  if (str(h, 0, 3) === 'ID3') {
    const v = h[3], syn = i => (d[i] << 21) | (d[i + 1] << 14) | (d[i + 2] << 7) | d[i + 3], size = (h[6] << 21) | (h[7] << 14) | (h[8] << 7) | h[9];
    const d = await u8(10, 10 + Math.min(size, MAX)), old = v < 3, H = old ? 6 : 10; let p = h[5] & 64 && !old ? (v === 4 ? syn(0) : be(d, 0) + 4) : 0;
    const text = b => (b[0] === 0 ? new TextDecoder('windows-1252').decode(b.subarray(1)) : b[0] === 3 ? utf(b.subarray(1)) : new TextDecoder(b[0] === 2 || (b[1] === 0xFE && b[2] === 0xFF) ? 'utf-16be' : 'utf-16le').decode(b.subarray(1))).replace(/^\uFEFF/, '').split('\0')[0].trim();
    while (p + H < d.length && d[p]) {
      const id = str(d, p, old ? 3 : 4), n = old ? (d[p + 3] << 16) | (d[p + 4] << 8) | d[p + 5] : v === 4 ? syn(p + 4) : be(d, p + 4), b = d.subarray(p + H, p + H + n); if (n <= 0) break;
      const key = { TIT2: 'title', TT2: 'title', TPE1: 'artist', TP1: 'artist', TALB: 'album', TAL: 'album' }[id]; if (key) out[key] = text(b);
      if ((id === 'APIC' || id === 'PIC') && !out.pic) { let i = 1, mime = 'image/jpeg'; if (old) i = 4; else { const e = b.indexOf(0, 1); mime = str(b, 1, e - 1); i = e + 1; } i++; if (b[0] === 1 || b[0] === 2) { while (i < b.length && (b[i] || b[i + 1])) i += 2; i += 2; } else i = b.indexOf(0, i) + 1; out.pic = new Blob([b.slice(i)], { type: mime.includes('/') ? mime : 'image/jpeg' }); }
      p += H + n;
    }
  } else if (str(h, 0, 4) === 'fLaC') {
    let p = 4, last = false;
    while (!last && p < file.size) {
      const q = await u8(p, p + 4), t = q[0] & 127, n = (q[1] << 16) | (q[2] << 8) | q[3]; last = q[0] > 127; if (q.length < 4) break;
      if (t === 4) { const b = await u8(p + 4, p + 4 + n), le = i => b[i] | (b[i + 1] << 8) | (b[i + 2] << 16) | (b[i + 3] << 24); let i = 4 + le(0), c = le(i); i += 4; while (c-- > 0) { const L = le(i), s = utf(b.subarray(i + 4, i + 4 + L)), k = s.indexOf('='), key = { TITLE: 'title', ARTIST: 'artist', ALBUM: 'album' }[s.slice(0, k).toUpperCase()]; if (key) out[key] ||= s.slice(k + 1); i += 4 + L; } }
      if (t === 6 && !out.pic) { const b = await u8(p + 4, p + 4 + n); let i = 4; const m = be(b, i), mime = str(b, i + 4, m); i += 4 + m; i += 4 + be(b, i) + 16; out.pic = new Blob([b.slice(i + 4, i + 4 + be(b, i))], { type: mime }); }
      p += 4 + n;
    }
  } else if (str(h, 4, 4) === 'ftyp') {
    let p = 0;
    while (p + 8 < file.size) {
      const q = await u8(p, p + 16); let n = be(q, 0); if (n === 1) n = be(q, 8) * 2 ** 32 + be(q, 12); if (n < 8) break;
      if (str(q, 4, 4) === 'moov') {
        const d = await u8(p + 8, p + Math.min(n, MAX));
        const walk = (a, b, inList) => { while (a + 8 <= b) { const L = be(d, a), t = str(d, a + 4, 4); if (L < 8) break;
          if (inList) { const v = d.subarray(a + 24, a + L), key = { '©nam': 'title', '©ART': 'artist', '©alb': 'album' }[t]; if (key) out[key] = utf(v); if (t === 'covr') out.pic = new Blob([v.slice(0, be(d, a + 8) - 16)], { type: v[0] === 0x89 ? 'image/png' : 'image/jpeg' }); }
          else if (t === 'udta' || t === 'ilst') walk(a + 8, a + L, t === 'ilst'); else if (t === 'meta') walk(a + 12, a + L);
          a += L; } };
        walk(0, d.length); break;
      }
      p += n;
    }
  }
  return out;
};
