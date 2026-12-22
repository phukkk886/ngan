// Tìm poster gốc của bài hát trên iTunes. Chỉ gửi tên bài và tên ca sĩ.
const Poster = (() => {
  const plain = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const clean = s => String(s || '').replace(/\([^)]*\)|\[[^\]]*\]/g, ' ').replace(/\b(official|mv|m\/v|lyrics?|lyric video|audio|video|music|hd|4k|320kbps|visualizer)\b/gi, ' ').replace(/\s(ft|feat)\.?\s.*$/i, '').replace(/\s+/g, ' ').trim();
  const key = s => plain(clean(s)).replace(/[^\p{L}\p{N}]/gu, '');
  async function search(term) {
    const r = await fetch('https://itunes.apple.com/search?' + new URLSearchParams({ term, entity: 'song', limit: 12, country: 'VN' })); if (!r.ok) throw Error('Kho poster đang bận, thử lại sau ít phút');
    return (await r.json()).results.filter(x => x.artworkUrl100).map(x => ({ title: x.trackName, artist: x.artistName, url: x.artworkUrl100.replace(/\d+x\d+bb/, '1000x1000bb') }));
  }
  // Chỉ tự nhận khi khớp cả tên bài lẫn ca sĩ, để không gắn nhầm poster
  async function match(s) {
    const t = key(s.title), a = key(s.artist.split(/,|&|\bx\b|\bft\b|\bfeat\b/i)[0]); if (!t || !a) return null;
    const hit = (await search(`${clean(s.artist)} ${clean(s.title)}`)).filter(x => key(x.title) === t && (key(x.artist).includes(a) || (key(x.artist).length > 1 && a.includes(key(x.artist)))));
    return (hit.find(x => plain(x.title).trim() === plain(clean(s.title))) || hit[0])?.url || null;
  }
  return { search, match, term: s => `${clean(s.artist)} ${clean(s.title)}`.trim() };
})();
