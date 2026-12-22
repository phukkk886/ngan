{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const mmss = t => { t = Math.max(0, Math.round(t || 0)); return `${t / 60 | 0}:${String(t % 60).padStart(2, '0')}`; };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const svg = (d, f) => `<svg viewBox="0 0 24 24"${f ? ' class="f"' : ''} aria-hidden="true"><path d="${d}"/></svg>`;
const I = {
  play: svg('M8 5v14l11-7z', 1), pause: svg('M7 5h4v14H7zM14 5h4v14h-4z', 1), prev: svg('M19 5v14L9 12zM5 5h2.5v14H5z', 1), next: svg('M5 5v14l10-7zM16.5 5H19v14h-2.5z', 1),
  shuffle: svg('M3 7h4l10 10h4m0 0-3-3m3 3-3 3M3 17h4l3-3m4-4 3-3h4m0 0-3-3m3 3-3 3'), repeat: svg('M4 11V9a3 3 0 0 1 3-3h13m0 0-3-3m3 3-3 3M20 13v2a3 3 0 0 1-3 3H4m0 0 3-3m-3 3 3 3'),
  heart: svg('M12 20S4 15 4 9.5A4.2 4.2 0 0 1 12 7.600a4.2 4.2 0 0 1 8 1.900C20 15 12 20 12 20z'), hearted: svg('M12 20S4 15 4 9.5A4.2 4.2 0 0 1 12 7.600a4.2 4.2 0 0 1 8 1.900C20 15 12 20 12 20z', 1),
  more: svg('M5 10.500a1.500 1.500 0 1 0 .01 0zM12 10.500a1.500 1.500 0 1 0 .01 0zM19 10.500a1.500 1.500 0 1 0 .01 0z', 1), check: svg('M5 12l5 5 9-10'), plus: svg('M12 5v14M5 12h14')
};

/* ---------- lưu trữ ---------- */
let db = null;
const openDB = () => new Promise(ok => { try { const r = indexedDB.open('ngan', 1); r.onupgradeneeded = () => { r.result.createObjectStore('songs', { keyPath: 'id' }); r.result.createObjectStore('files'); }; r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); } catch { ok(null); } });
const tx = (store, mode, fn) => new Promise((ok, no) => { if (!db) return ok(null); const t = db.transaction(store, mode), r = fn(t.objectStore(store)); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => no(t.error); });
const mem = new Map(); // dùng khi trình duyệt không cho lưu
const K = 'ngan.v1';
const st = { likes: [], lists: [], plays: {}, cur: null, pos: 0, shuffle: false, repeat: 'all', hinted: false, vol: 90 };
try { Object.assign(st, JSON.parse(localStorage.getItem(K) || '{}')); } catch {}
const save = () => { try { localStorage.setItem(K, JSON.stringify(st)); } catch {} };

let songs = [], queue = [], view = 'home', list = 'all';
const byId = id => songs.find(s => s.id === id);
const cur = () => byId(st.cur) || songs[0];

/* ---------- ảnh bìa ---------- */
const toBlob = (c, q = .86) => new Promise(ok => c.toBlob(ok, 'image/jpeg', q));
async function paint(s) { // bìa dọc 360x600, dùng lại ở mọi nơi
  if (!s.art) s.art = await toBlob(Art.cover(s, 360, 600));
  s.url = URL.createObjectURL(s.pic || s.art);
}
async function lockArt(s) { // ảnh vuông cho màn hình khóa
  if (s.lock) return s.lock;
  let c;
  if (s.pic) { const b = await createImageBitmap(s.pic), m = Math.min(b.width, b.height); c = Art.make(512, 512); c.getContext('2d').drawImage(b, (b.width - m) / 2, (b.height - m) / 2, m, m, 0, 0, 512, 512); }
  else c = Art.cover(s, 512, 512);
  return s.lock = c.toDataURL('image/jpeg', .85);
}

/* ---------- cảnh sơn mài: trăng đi theo bài hát ---------- */
class Scene {
  constructor(el, hz) { this.el = el; this.hz = hz; this.id = null; this.ro = new ResizeObserver(() => { clearTimeout(this.t); this.t = setTimeout(() => this.draw(true), 120); }); this.ro.observe(el); }
  set(song) { if (song && song.id !== this.id) { this.song = song; this.draw(); } }
  draw(force) {
    const w = this.el.clientWidth, h = this.el.clientHeight, s = this.song; if (!w || !h || !s || (!force && this.id === s.id)) return;
    if (force && this.id === s.id && this.w === w && this.h === h) return;
    this.id = s.id; this.w = w; this.h = h; const k = Math.min(devicePixelRatio || 1, 2, 2200 / w), hz = this.hz(w, h); this.z = hz;
    if (Art.scene) { this.lx = null; this.el.classList.remove('in'); const { nodes, move } = Art.scene(this.el, w, h, s, k); this.moon = null; this.go = move; this.el.replaceChildren(...nodes); void this.el.offsetWidth; this.el.classList.add('in'); return this.move(progress()); }
    const mk = (fn, W = w, H = h) => { const c = Art.make(W * k, H * k); fn(c.getContext('2d'), c.width, c.height); return c; };
    const d = this.d = Math.min(w * .62, h * .56, 400);
    const a = mk((c, W, H) => Art.back(c, W, H, s, hz)), m = mk((c, W) => Art.moon(c, W, s), d, d), f = mk((c, W, H) => Art.front(c, W, H, s, false, hz)), l = mk((c, W, H) => Art.front(c, W, H, s, true, hz));
    for (const c of [a, f, l]) c.className = 'fit'; m.style.width = m.style.height = d + 'px';
    this.moon = m; this.lit = document.createElement('div'); this.lit.className = 'lit'; this.lit.append(l);
    this.el.classList.remove('in'); this.el.replaceChildren(a, m, f, this.lit); this.lx = null; void this.el.offsetWidth; this.el.classList.add('in'); this.move(progress());
  }
  move(p) { if (this.go) { this.x = this.go(p); return; } if (!this.moon) return; const [x, y] = Art.arc(p, this.z); this.x = x; this.moon.style.transform = `translate3d(${x * this.w - this.d / 2}px,${y * this.h - this.d / 2}px,0)`; if (Math.abs(x - (this.lx ?? -1)) < .001) return; this.lx = x; const g = `linear-gradient(90deg,#000 ${(x * 100 - 9).toFixed(2)}%,#0000 ${(x * 100 + 3).toFixed(2)}%)`; this.lit.style.webkitMaskImage = g; this.lit.style.maskImage = g; }
}
const hero = new Scene($('#heroScene'), (w, h) => .52), full = new Scene($('#fullScene'), (w, h) => h < 560 ? .36 : w > h ? (h < 760 ? .42 : .54) : .5);

/* ---------- phát nhạc ---------- */
const au = $('#au'), urls = new Map();
let want = false, drag = null, loading = 0;
async function blobOf(s) {
  if (mem.has(s.id)) return mem.get(s.id);
  let b = await tx('files', 'readonly', o => o.get(s.id)).catch(() => null);
  if (!b && s.src) { const r = await fetch(s.src); if (!r.ok) throw Error('Không tải được bài mẫu'); b = new Blob([await r.arrayBuffer()], { type: 'audio/mpeg' }); if (db) tx('files', 'readwrite', o => o.put(b, s.id)).catch(() => mem.set(s.id, b)); else mem.set(s.id, b); }
  if (!b) throw Error('Không tìm thấy file nhạc trên máy này'); return b;
}
async function ready(s) { if (s && !urls.has(s.id)) { const b = await blobOf(s); if (!urls.has(s.id)) urls.set(s.id, URL.createObjectURL(b)); } return s && urls.get(s.id); }
// Nạp sẵn bài trước và bài sau, để lúc khóa máy đổi bài không phải chờ đọc bộ nhớ.
function warm() {
  const i = queue.indexOf(st.cur), n = queue.length, keep = new Set([0, 1, 2, -1].map(d => queue[(i + d + n) % n]));
  for (const [id, u] of urls) if (!keep.has(id)) { URL.revokeObjectURL(u); urls.delete(id); }
  for (const id of keep) { const s = byId(id); if (s) { ready(s).catch(() => {}); lockArt(s).catch(() => {}); } }
}
const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
const progress = () => { const s = cur(), d = au.duration || s?.dur || 1; return clamp((drag ?? (au.dataset.id === s?.id ? au.currentTime : st.pos)) / d); };
function start(id, pos = 0, play = true) {
  const s = byId(id); if (!s) return; const my = ++loading; const same = st.cur === id; st.cur = id; st.pos = pos; want = play; save();
  const go = u => { if (my !== loading) return; au.dataset.id = id; au.src = u; if (pos) au.addEventListener('loadedmetadata', () => { au.currentTime = pos; }, { once: true }); if (want) kick(); warm(); };
  const u = urls.get(id);
  if (u) go(u); else { if (play) { au.dataset.id = ''; au.src = SILENT; au.play().catch(() => {}); } ready(s).then(go).catch(e => { if (my !== loading) return; want = false; toast(e.message); sync(); }); }
  if (play) { const p = st.plays[id] ||= { n: 0, h: {} }; p.n++; const h = new Date().getHours(); p.h[h] = (p.h[h] || 0) + 1; save(); }
  if (!same) mark(); sync(); media();
}
function kick() { au.play().catch(e => { if (e.name === 'NotAllowedError') { want = false; toast('Bấm phát thêm một lần nữa'); sync(); } else if (e.name === 'NotSupportedError') { want = false; toast('Máy này không đọc được file nhạc này'); sync(); } }); }
function playFrom(ids, id) { queue = [...ids]; if (st.shuffle) mix(id); start(id ?? queue[0]); }
function mix(first) { for (let i = queue.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[queue[i], queue[j]] = [queue[j], queue[i]]; } if (first) queue = [first, ...queue.filter(x => x !== first)]; }
function step(d, auto) {
  if (!queue.length) return; const i = queue.indexOf(st.cur), n = queue.length;
  if (d < 0 && au.currentTime > 4) { au.currentTime = 0; return; }
  if (auto && st.repeat === 'off' && i === n - 1) { want = false; start(queue[0], 0, false); return; }
  start(queue[(i + d + n) % n]);
}
function toggle() { const s = cur(); if (!s) return; if (want) { want = false; au.pause(); } else if (au.dataset.id === s.id) { want = true; kick(); } else start(s.id, st.pos); sync(); }
au.addEventListener('ended', () => { if (!au.dataset.id) return; test.done(); if (st.repeat === 'one') { au.currentTime = 0; kick(); } else step(1, true); });
au.addEventListener('play', () => { if (au.dataset.id) { want = true; sync(); } });
au.addEventListener('pause', () => { if (au.dataset.id && !au.ended && want && au.currentTime > 0 && au.readyState > 1) { want = false; sync(); } });
au.addEventListener('timeupdate', () => { if (au.dataset.id === st.cur) { st.pos = au.currentTime; if (Math.abs(st.pos - (au.saved || 0)) > 4) { au.saved = st.pos; save(); place(); } } if (document.hidden) test.tick(); });
au.addEventListener('loadedmetadata', () => { sync(); place(); });
const seekTo = t => { t = clamp(t, 0, (au.duration || cur().dur) - .2); if (au.dataset.id === cur().id) au.currentTime = t; st.pos = t; frame(); place(); };

/* ---------- màn hình khóa ---------- */
const ms = navigator.mediaSession;
function media() {
  if (!ms || !cur()) return; const s = cur(), set = a => { ms.metadata = new MediaMetadata({ title: s.title, artist: s.artist || 'Không rõ ca sĩ', album: s.album || 'Ngân', artwork: a ? [{ src: a, sizes: '512x512', type: 'image/jpeg' }] : [] }); };
  set(s.lock); if (!s.lock) lockArt(s).then(a => { if (cur() === s) set(a); }).catch(() => {});
}
function place() { try { if (ms && au.duration > 0 && isFinite(au.duration)) ms.setPositionState({ duration: au.duration, position: Math.min(au.currentTime, au.duration), playbackRate: 1 }); } catch {} }
if (ms) for (const [k, f] of Object.entries({ play: () => { if (!want) toggle(); }, pause: () => { if (want) toggle(); }, previoustrack: () => step(-1), nexttrack: () => step(1), seekto: e => seekTo(e.seekTime) })) try { ms.setActionHandler(k, f); } catch {}

/* ---------- bài thử khóa màn hình ---------- */
const test = {
  t: null,
  hide() { this.t = want && !au.paused ? { at: Date.now(), id: st.cur, last: au.currentTime, heard: 0, swaps: 0 } : null; },
  tick() { const t = this.t; if (!t || !au.dataset.id) return; const d = au.currentTime - t.last; if (t.id === st.cur && d > 0) t.heard += d; t.id = st.cur; t.last = au.currentTime; },
  done() { const t = this.t; if (!t) return; if (t.id === st.cur) t.heard += Math.max(0, au.duration - t.last); t.swaps++; t.id = null; t.last = 0; },
  show() {
    const t = this.t; if (!t) return; if (t.id === null) { t.id = st.cur; t.last = 0; } this.tick(); this.t = null; const wall = (Date.now() - t.at) / 1000; if (wall < 15) return;
    const ok = t.heard / wall > .85, box = $('#test'); box.className = 'pad ' + (ok && t.swaps ? 'ok' : ok ? '' : 'bad');
    $('#testText').textContent = ok && t.swaps ? `Đạt. App bị ẩn ${mmss(wall)}, nhạc chạy ${mmss(t.heard)} và tự chuyển ${t.swaps} bài.` : ok ? `Nhạc chạy đủ ${mmss(t.heard)} khi app bị ẩn, nhưng chưa tới lúc chuyển bài. Hãy khóa máy lâu hơn một bài để thử tiếp.` : `Chưa đạt. App bị ẩn ${mmss(wall)} nhưng nhạc chỉ chạy ${mmss(t.heard)}, tự chuyển ${t.swaps} bài. Hãy chụp dòng này gửi lại.`;
    toast(ok ? 'Nhạc vẫn chạy khi app bị ẩn' : 'Nhạc bị ngắt khi app bị ẩn');
  }
};
document.addEventListener('visibilitychange', () => { document.hidden ? test.hide() : (test.show(), loop()); save(); });

/* ---------- vẽ giao diện ---------- */
const by = s => s.artist || 'Không rõ ca sĩ';
const liked = id => st.likes.includes(id);
function mark() { // đổi màu cả app theo bài
  const s = cur(); if (!s) return; const p = Art.pal(s), r = document.documentElement.style;
  r.setProperty('--bg', p.bg); r.setProperty('--panel', p.panel); r.setProperty('--ink', p.ink); r.setProperty('--soft', p.soft); r.setProperty('--accent', p.accent); r.setProperty('--line', p.line);
  hero.set(s); if ($('#full').classList.contains('open')) full.set(s);
  $('#heroTitle').textContent = $('#barTitle').textContent = $('#fullTitle').textContent = s.title;
  $('#heroBy').textContent = $('#barBy').textContent = $('#fullBy').textContent = by(s) + (s.album ? `, ${s.album}` : '');
  $('#barArt').src = s.url; $('#fullPic').hidden = !s.pic; if (s.pic) $('#fullPic').src = s.url;
}
function sync() {
  const s = cur(); if (!s) return;
  for (const b of $$('[data-a=toggle]')) { b.innerHTML = want ? I.pause : I.play; b.setAttribute('aria-label', want ? 'Tạm dừng' : 'Phát'); }
  for (const b of $$('#heroLike,#fullLike')) { b.innerHTML = liked(s.id) ? I.hearted : I.heart; b.classList.toggle('on', liked(s.id)); b.setAttribute('aria-label', liked(s.id) ? 'Bỏ thích' : 'Thích'); }
  for (const b of $$('[data-a=shuffle]')) { b.classList.toggle('on', st.shuffle); b.setAttribute('aria-pressed', st.shuffle); b.style.opacity = st.shuffle ? 1 : .55; }
  for (const b of $$('[data-a=repeat]')) { b.innerHTML = I.repeat + (st.repeat === 'one' ? '<small style="position:absolute;font-size:13px;font-weight:600;translate:14px -12px">1</small>' : ''); b.classList.toggle('on', st.repeat !== 'off'); b.style.opacity = st.repeat === 'off' ? .55 : 1; b.setAttribute('aria-label', { off: 'Không lặp', all: 'Lặp cả danh sách', one: 'Lặp một bài' }[st.repeat]); }
  const nx = byId(queue[(queue.indexOf(st.cur) + 1) % queue.length]); $('#nextUp').textContent = nx ? `Tiếp theo: ${nx.title}` : '';
  $('#tEnd').textContent = mmss(au.dataset.id === s.id && au.duration || s.dur); if (ms) ms.playbackState = want ? 'playing' : 'paused';
  for (const e of $$('[data-song]')) e.classList.toggle('cur', e.dataset.song === s.id);
  frame(); loop();
}
function frame() {
  const p = progress(), s = cur(); if (!s) return; if (view === 'home') hero.move(p); if ($('#full').classList.contains('open')) full.move(p);
  $('#barLine').style.transform = `scaleX(${p})`; const t = mmss(p * (au.duration || s.dur)); if ($('#tNow').textContent !== t) { $('#tNow').textContent = t; $('#seek').value = p * 1000; $('#seek').setAttribute('aria-valuetext', t); }
}
let raf = 0; function loop() { cancelAnimationFrame(raf); if (want && !document.hidden) raf = requestAnimationFrame(() => { frame(); loop(); }); }

const rowHTML = s => `<div class="song" data-song="${esc(s.id)}"><button data-a="play" data-id="${esc(s.id)}"><img loading="lazy" src="${s.url}" alt=""><span><b>${esc(s.title)}</b><small>${esc(by(s))}</small></span></button><span>${mmss(s.dur)}</span><button class="ic${liked(s.id) ? ' on' : ''}" data-a="like" data-id="${esc(s.id)}" aria-label="${liked(s.id) ? 'Bỏ thích' : 'Thích'} ${esc(s.title)}">${liked(s.id) ? I.hearted : I.heart}</button><button class="ic" data-a="menu" data-id="${esc(s.id)}" aria-label="Lựa chọn cho ${esc(s.title)}">${I.more}</button></div>`;
const byMood = () => { const v = $('#mood').value / 100; return [...songs].sort((a, b) => Math.abs(a.energy - v) - Math.abs(b.energy - v)); };
let moodKey = '';
function drawPanels() { const l = byMood().slice(0, 12), k = l.map(s => s.id).join(); if (k === moodKey) return; moodKey = k; $('#panels').innerHTML = l.map(s => `<button class="panel" data-a="playMood" data-id="${esc(s.id)}" data-song="${esc(s.id)}"><img src="${s.url}" alt=""><b>${esc(s.title)}</b></button>`).join(''); }
function drawTops() { const l = songs.filter(s => st.plays[s.id]?.n).sort((a, b) => st.plays[b.id].n - st.plays[a.id].n).slice(0, 4); $('#tops').hidden = !l.length; $('#tops').innerHTML = `<h2 style="margin-bottom:10px">Bạn nghe nhiều nhất</h2>` + l.map(rowHTML).join(''); }
const inList = () => list === 'all' ? songs : list === 'like' ? songs.filter(s => liked(s.id)) : (st.lists.find(l => l.id === list)?.ids || []).map(byId).filter(Boolean);
const plain = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
function shown() { const q = plain($('#q').value.trim()), k = $('#sort').value; const l = inList().filter(s => !q || plain(s.title + ' ' + s.artist + ' ' + (s.album || '')).includes(q)); return k === 'new' ? (list === 'all' || list === 'like' ? l.sort((a, b) => (b.added || 0) - (a.added || 0)) : l) : [...l].sort(k === 'plays' ? (a, b) => (st.plays[b.id]?.n || 0) - (st.plays[a.id]?.n || 0) : (a, b) => String(a[k] || '').localeCompare(String(b[k] || ''), 'vi')); }
function drawLib() {
  const tabs = [['all', 'Tất cả'], ['like', 'Yêu thích'], ...st.lists.map(l => [l.id, l.name])], html = tabs.map(([i, n]) => `<button data-a="list" data-l="${esc(i)}" class="${i === list ? 'sel' : ''}">${esc(n)}</button>`).join('') + `<button data-a="newList">Tạo playlist</button>`;
  $('#chips').innerHTML = html; $('#side').innerHTML = tabs.slice(1).map(([i, n]) => `<button data-a="list" data-l="${esc(i)}" class="${view === 'lib' && i === list ? 'sel' : ''}">${esc(n)}</button>`).join('') + `<button data-a="newList">${I.plus}Tạo playlist</button>`;
  $('#libTitle').textContent = list === 'all' ? 'Thư viện' : tabs.find(t => t[0] === list)?.[1] || 'Thư viện';
  const l = shown(); $('#rows').innerHTML = l.map(rowHTML).join('') || `<div class="empty">${$('#q').value ? 'Không có bài nào khớp. Thử gõ tên ca sĩ hoặc một phần tên bài.' : list === 'like' ? 'Chưa có bài yêu thích. Bấm hình trái tim cạnh một bài để thêm vào đây.' : 'Playlist này đang trống. Bấm dấu ba chấm cạnh một bài để thêm vào.'}</div>`;
  const mine = songs.filter(s => !s.src), mb = mine.reduce((a, s) => a + (s.size || 0), 0) / 1e6;
  $('#store').textContent = mine.length ? `${mine.length} bài của bạn, chiếm ${mb.toFixed(0)} MB trên máy này.` : 'Sáu bài đầu tiên là nhạc mẫu. Bấm Thêm nhạc để đưa bài của bạn vào.';
}
function draw() { $('#home').hidden = view !== 'home'; $('#lib').hidden = view !== 'lib'; for (const b of $$('#nav>[data-v]')) b.classList.toggle('sel', b.dataset.v === view); drawLib(); if (view === 'home') { drawPanels(); drawTops(); hero.draw(); } sync(); }
let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 3200); }

/* ---------- hộp thoại ---------- */
const dlg = $('#dlg'); let menuId = null, late = null;
const pop = h => { dlg.innerHTML = h; if (!dlg.open) dlg.showModal(); };
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
function menu(id) {
  menuId = id; const s = byId(id);
  pop(`<h2>${esc(s.title)}</h2><button class="it" data-a="soon">${I.next}Phát kế tiếp</button><button class="it" data-a="like" data-id="${esc(id)}">${liked(id) ? I.hearted : I.heart}${liked(id) ? 'Bỏ thích' : 'Thích'}</button>${st.lists.map(l => `<button class="it" data-a="put" data-l="${esc(l.id)}">${l.ids.includes(id) ? I.check : I.plus}${esc(l.name)}</button>`).join('')}<button class="it" data-a="newList" data-id="${esc(id)}">${I.plus}Thêm vào playlist mới</button>${s.src ? '' : `<button class="it" data-a="askDel">${svg('M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13')}Xóa bài này</button>`}`);
}
function showQueue() { const i = queue.indexOf(st.cur), l = [...queue.slice(i), ...queue.slice(0, i)].slice(0, 60); pop(`<h2>Danh sách chờ</h2>${l.map(id => byId(id)).filter(Boolean).map((s, k) => `<button class="it" data-a="jump" data-id="${esc(s.id)}"${k ? '' : ' style="color:var(--accent);font-weight:600"'}>${esc(s.title)}</button>`).join('')}`); }
function newList(id) { late = id; pop(`<h2>Tạo playlist</h2><form><input id="ln" maxlength="60" placeholder="Tên playlist" aria-label="Tên playlist" required autocomplete="off"><button class="solid">Tạo</button></form>`); $('#ln').focus(); }
dlg.addEventListener('submit', e => { e.preventDefault(); const n = $('#ln').value.trim(); if (!n) return; const l = { id: 'l' + Date.now(), name: n, ids: late ? [late] : [] }; st.lists.push(l); save(); Drive.changed(); dlg.close(); if (!late) { view = 'lib'; list = l.id; } draw(); toast(`Đã tạo playlist ${n}`); });

/* ---------- thêm nhạc ---------- */
async function analyse(file) { // giải mã ở tần số thấp để nhẹ máy
  const buf = await file.arrayBuffer(), C = window.OfflineAudioContext || window.webkitOfflineAudioContext; let c; try { c = new C(1, 1, 8000); } catch { c = new C(1, 1, 44100); }
  const a = await c.decodeAudioData(buf), d = a.getChannelData(0), N = 96, k = Math.floor(d.length / N), e = []; let z = 0, all = 0;
  for (let i = 0; i < N; i++) { let q = 0; for (let j = i * k; j < (i + 1) * k; j += 2) { q += d[j] * d[j]; if ((d[j] > 0) !== (d[j + 2] > 0)) z++; } all += q; e.push(Math.sqrt(q / (k / 2))); }
  const lo = Math.min(...e), hi = Math.max(...e) || 1, rms = Math.sqrt(all / (d.length / 2));
  return { dur: a.duration, env: e.map(v => +((v - lo) / (hi - lo || 1)).toFixed(2)), energy: +clamp(rms * 2.4 + z / (d.length / 2) * 1.2 - .1).toFixed(2) };
}
async function hueOf(pic) { const b = await createImageBitmap(pic), c = Art.make(24, 24), x = c.getContext('2d'); x.drawImage(b, 0, 0, 24, 24); const d = x.getImageData(0, 0, 24, 24).data, bins = Array(24).fill(0); let sat = 0;
  for (let i = 0; i < d.length; i += 4) { const [r, g, l] = [d[i], d[i + 1], d[i + 2]], M = Math.max(r, g, l), m = Math.min(r, g, l), q = M - m; if (!q) continue; const h = (M === r ? (g - l) / q + 6 : M === g ? (l - r) / q + 2 : (r - g) / q + 4) % 6; bins[h * 4 | 0] += q; sat += q / M; }
  const i = bins.indexOf(Math.max(...bins)); return { hue: i * 15 + 7, sat: Math.round(clamp(sat / 576 * 100, 8, 68)) }; }
async function store(f, id, added = Date.now()) { // đọc thẻ, vẽ bìa rồi lưu một bài vào máy
  const t = await readTags(f).catch(() => ({})), a = await analyse(f), m = f.name.replace(/\.[^.]+$/, '').replace(/_/g, ' ').split(' - ');
  const s = { id, title: t.title || m.slice(m.length > 1 ? 1 : 0).join(' - '), artist: t.artist || (m.length > 1 ? m[0] : ''), album: t.album || '', size: f.size, added, ...a };
  if (t.pic?.size) try { Object.assign(s, await hueOf(t.pic), { pic: t.pic }); } catch {}
  await paint(s); const { url, ...keep } = s;
  if (db) { await tx('files', 'readwrite', o => o.put(new Blob([f], { type: f.type || 'audio/mpeg' }), id)); await tx('songs', 'readwrite', o => o.put(keep)); } else mem.set(id, f);
  songs.push(s); queue.push(id); moodKey = '';
}
async function addFiles(files) {
  files = [...files].filter(f => /^audio\//.test(f.type) || /\.(mp3|m4a|flac|aac|wav|ogg)$/i.test(f.name)); if (!files.length) return toast('Không có file nhạc nào trong số bạn chọn'); let ok = 0, bad = [], dup = 0;
  navigator.storage?.persist?.().catch(() => {});
  for (const [i, f] of files.entries()) {
    const id = `f${f.size}-${f.name}`; if (byId(id)) { dup++; continue; } toast(`Đang thêm ${i + 1}/${files.length}: ${f.name}`);
    try {
      await store(f, id); Drive.added(id); ok++;
    } catch (e) { bad.push(e?.name === 'QuotaExceededError' ? `${f.name} (máy hết chỗ)` : f.name); }
  }
  if (ok) { view = 'lib'; list = 'all'; } draw();
  toast([ok && `Đã thêm ${ok} bài`, dup && `${dup} bài đã có sẵn`, bad.length && `Không đọc được: ${bad.join(', ')}`].filter(Boolean).join('. ') + (ok && !db ? '. Trình duyệt này không cho lưu, tải lại trang sẽ mất' : ''));
}
$('#file').addEventListener('change', e => { addFiles(e.target.files).finally(() => { e.target.value = ''; }); });
addEventListener('dragover', e => e.preventDefault()); addEventListener('drop', e => { e.preventDefault(); if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files); });

/* ---------- thao tác ---------- */
const openFull = on => { const f = $('#full'); f.classList.toggle('open', on); f.inert = !on; $('#app').inert = on; if (on) { full.set(cur()); full.move(progress()); if (st.hinted) $('#fullHint').style.opacity = 0; f.querySelector('[data-a=close]').focus({ preventScroll: true }); } else $('#barSong').focus({ preventScroll: true }); };
async function drop(id, keepRefs) { // keepRefs: chỉ gỡ file trên máy này, giữ dấu yêu thích và playlist cho máy khác
  if (st.cur === id && queue.length > 1) start(queue[(queue.indexOf(id) + 1) % queue.length], 0, want);
  queue = queue.filter(x => x !== id); songs = songs.filter(s => s.id !== id);
  if (!keepRefs) { st.likes = st.likes.filter(x => x !== id); for (const l of st.lists) l.ids = l.ids.filter(x => x !== id); delete st.plays[id]; }
  save(); mem.delete(id); await tx('files', 'readwrite', o => o.delete(id)); await tx('songs', 'readwrite', o => o.delete(id));
  if (!byId(st.cur)) st.cur = songs[0].id; moodKey = ''; mark();
}
const act = {
  view(b) { view = b.dataset.v; if (view === 'lib') list = 'all'; draw(); $('#main').scrollTop = 0; }, list(b) { view = 'lib'; list = b.dataset.l; draw(); },
  add: () => $('#file').click(), toggle, next: () => step(1), prev: () => step(-1), open: () => openFull(true), close: () => openFull(false), queue: showQueue,
  play(b) { playFrom(view === 'lib' ? shown().map(s => s.id) : songs.map(s => s.id), b.dataset.id); }, playMood: b => playFrom(byMood().map(s => s.id), b.dataset.id), mood: () => playFrom(byMood().map(s => s.id)), jump(b) { dlg.close(); start(b.dataset.id); },
  playList() { const l = shown().map(s => s.id); l.length ? playFrom(l, st.shuffle ? l[Math.random() * l.length | 0] : l[0]) : toast('Danh sách này chưa có bài nào'); },
  shuffle() { st.shuffle = !st.shuffle; if (st.shuffle) mix(st.cur); else queue = songs.map(s => s.id).filter(id => queue.includes(id)); save(); warm(); sync(); toast(st.shuffle ? 'Đã bật trộn bài' : 'Đã tắt trộn bài'); },
  repeat() { st.repeat = { all: 'one', one: 'off', off: 'all' }[st.repeat]; save(); sync(); toast({ all: 'Lặp cả danh sách', one: 'Lặp một bài', off: 'Không lặp' }[st.repeat]); },
  like(b) { const id = b.dataset.id || cur().id; st.likes = liked(id) ? st.likes.filter(x => x !== id) : [...st.likes, id]; save(); Drive.changed(); if (dlg.open) dlg.close(); draw(); },
  menu: b => menu(b.dataset.id || cur().id), newList: b => newList(b.dataset.id),
  soon() { queue = queue.filter(x => x !== menuId || x === st.cur); if (menuId !== st.cur) queue.splice(queue.indexOf(st.cur) + 1, 0, menuId); dlg.close(); warm(); sync(); toast('Sẽ phát sau bài này'); },
  put(b) { const l = st.lists.find(x => x.id === b.dataset.l), has = l.ids.includes(menuId); l.ids = has ? l.ids.filter(x => x !== menuId) : [...l.ids, menuId]; save(); Drive.changed(); dlg.close(); draw(); toast(has ? `Đã bỏ khỏi ${l.name}` : `Đã thêm vào ${l.name}`); },
  askDel() { pop(`<h2>Xóa ${esc(byId(menuId).title)}?</h2><p>${Drive.on ? 'Nếu xóa khỏi mọi máy, bài này cũng vào thùng rác của Google Drive.' : 'Bài này sẽ mất khỏi máy đang dùng.'} File gốc của bạn không bị ảnh hưởng.</p><div class="row" style="margin-top:18px;flex-wrap:wrap">${Drive.on ? '<button class="solid" data-a="delAll">Xóa khỏi mọi máy</button><button class="solid" data-a="del">Chỉ xóa trên máy này</button>' : '<button class="solid" data-a="del">Xóa</button>'}<button class="it" data-a="shut">Giữ lại</button></div>`); }, shut: () => dlg.close(),
  async del() { const id = menuId; dlg.close(); Drive.removed(id, false); await drop(id, Drive.on); draw(); toast('Đã xóa'); },
  async delAll() { const id = menuId; dlg.close(); Drive.removed(id, true); await drop(id); draw(); toast('Đã xóa khỏi mọi máy'); },
  sync: () => Drive.tap(), unsync() { Drive.off(); toast('Đã ngắt kết nối. Nhạc trên máy này vẫn còn.'); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) act[b.dataset.a]?.(b); });
$('#q').addEventListener('input', () => { drawLib(); sync(); }); $('#sort').addEventListener('change', () => { drawLib(); sync(); });
$('#mood').addEventListener('input', () => { $('#moodWhy').textContent = 'Kéo để đổi, các bài hợp nhất đứng trước'; drawPanels(); sync(); });
$('#vol').addEventListener('input', e => { st.vol = +e.target.value; au.volume = st.vol / 100; save(); });
$('#seek').addEventListener('input', e => seekTo(e.target.value / 1000 * (au.duration || cur().dur)));
const pad = $('#seekPad'), tip = $('#tip');
const at = e => clamp((e.clientX / innerWidth - .17) / .66) * (au.duration || cur().dur);
const showTip = () => { tip.hidden = false; tip.textContent = mmss(drag); const x = clamp(full.x * innerWidth, 36, innerWidth - 36); tip.style.left = x + 'px'; tip.style.top = innerHeight * full.z * .86 + 'px'; };
pad.addEventListener('pointerdown', e => { pad.setPointerCapture(e.pointerId); drag = at(e); frame(); showTip(); });
pad.addEventListener('pointermove', e => { if (drag != null) { drag = at(e); frame(); showTip(); } });
pad.addEventListener('pointerup', () => { if (drag == null) return; const t = drag; drag = null; tip.hidden = true; seekTo(t); if (!st.hinted) { st.hinted = true; save(); $('#fullHint').style.opacity = 0; } });
pad.addEventListener('pointercancel', () => { drag = null; tip.hidden = true; frame(); });
{ const h = $('#fullHead'); let p = null; h.addEventListener('pointerdown', e => { p = [e.clientX, e.clientY]; }); addEventListener('pointerup', e => { if (!p) return; const x = e.clientX - p[0], y = e.clientY - p[1]; p = null; if (y > 60 && y > Math.abs(x)) openFull(false); else if (Math.abs(x) > 60) step(x < 0 ? 1 : -1); }); }
addEventListener('keydown', e => {
  if (e.target.matches('input:not([type=range]),select') || dlg.open || e.ctrlKey || e.metaKey || e.altKey) return; const range = e.target.type === 'range';
  const f = { ' ': () => e.target.closest('button') ? null : (toggle(), 1), ArrowRight: () => range ? 0 : (seekTo(st.pos + 5), 1), ArrowLeft: () => range ? 0 : (seekTo(st.pos - 5), 1), n: () => step(1), p: () => step(-1), l: () => act.like({ dataset: {} }), Escape: () => $('#full').classList.contains('open') && openFull(false) }[e.key]; if (f && f()) e.preventDefault();
});
addEventListener('claude:export', e => e.detail.setRows?.('#rows', songs.map(s => ({ 'Bài hát': s.title, 'Ca sĩ': by(s), 'Thời lượng': mmss(s.dur) }))));

/* ---------- khởi động ---------- */
if (!Drive.popup) (async () => {
  for (const [k, i] of [['shuffle', I.shuffle], ['prev', I.prev], ['next', I.next]]) for (const b of $$(`[data-a=${k}]`)) b.innerHTML = i;
  $('#fullMenu').innerHTML = I.more; $('#vol').value = st.vol; au.volume = st.vol / 100;
  const h = new Date().getHours(), [w, v] = h < 5 || h >= 22 ? ['Khuya rồi, bắt đầu từ những bài êm', 12] : h < 11 ? ['Buổi sáng, bắt đầu vừa phải', 45] : h < 18 ? ['Buổi chiều, bắt đầu có nhịp hơn', 70] : ['Buổi tối, bắt đầu nhẹ nhàng', 30]; $('#mood').value = v; $('#moodWhy').textContent = w;
  db = await openDB(); const mine = await tx('songs', 'readonly', o => o.getAll()).catch(() => null) || [];
  songs = [...SAMPLES, ...mine]; if (!byId(st.cur)) { st.cur = songs[0].id; st.pos = 0; } queue = songs.map(s => s.id);
  await Promise.all(songs.map(paint)); mark(); draw(); warm();
  Drive.init({ st, save, draw, toast, store, drop, blobOf, has: id => !!byId(id), mine: () => songs.filter(s => !s.src) });
  document.fonts?.ready.then(() => hero.draw(true));
  if (self === top && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => { $('#offline').textContent = 'App đã lưu xong trên máy này, mở được khi mất mạng.'; }).catch(() => { $('#offline').textContent = 'App chưa lưu được để mở khi mất mạng. Hãy mở lại lúc có mạng.'; });
})();
}
