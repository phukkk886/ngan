/* Đồng bộ qua Google Drive của người dùng.
   - Quyền drive.file: app chỉ thấy file do chính nó tạo, không đọc được phần còn lại của Drive.
   - Mỗi bài là một file nhạc bình thường trong thư mục "Ngân". Mã bài (f<cỡ>-<tên>) suy ra từ chính file đó.
   - Bài yêu thích, playlist và danh sách bài đã xóa và poster đã chọn nằm trong ngan-dong-bo.json.
   - Không bao giờ xóa bài trên máy chỉ vì Drive thiếu bài đó; chỉ xóa khi người dùng đã chọn xóa khỏi mọi máy. */
const Drive = (() => {
  const CLIENT_ID = '177725633206-50k8ddkt1064t9e76k5b3nfg1pdms5fn.apps.googleusercontent.com'; // mã công khai, không phải mật khẩu
  const SCOPE = 'https://www.googleapis.com/auth/drive.file', API = 'https://www.googleapis.com/drive/v3/files', UP = 'https://www.googleapis.com/upload/drive/v3/files';
  const HOME = location.origin + location.pathname, KD = 'ngan.drive', KT = 'ngan.token', KS = 'ngan.login', RECENT = 6e5;
  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const d = { on: false, hint: '', base: null, gone: {}, skip: [], bad: [], up: {}, file: '', folder: '', last: 0, ...read(KD, {}) };
  const keep = () => write(KD, d);
  const token = () => { const t = read(KT); return t && t.exp > Date.now() + 6e4 ? t.v : ''; };
  let app = null, busy = false, again = false, note = '', timer = 0;

  /* ---------- đăng nhập ---------- */
  // Google trả người dùng về đúng trang này, kèm quyền truy cập ở phần sau dấu #.
  let popup = false, landed = '';
  if (/[#&](access_token|error)=/.test(location.hash)) {
    const h = new URLSearchParams(location.hash.slice(1)), want = read(KS); history.replaceState(null, '', HOME);
    if (!want || h.get('state') !== want.s) landed = 'Đăng nhập chưa khớp với máy này. Hãy mở app Ngân rồi bấm kết nối lại.';
    else {
      popup = !!want.popup; localStorage.removeItem(KS);
      if (h.get('error')) landed = h.get('error') === 'access_denied' ? 'Bạn chưa cho phép nên chưa đồng bộ được.' : `Google báo lỗi: ${h.get('error')}`;
      else if (!(h.get('scope') || '').split(' ').includes(SCOPE)) landed = 'Bạn cần đánh dấu ô cho phép dùng Google Drive.';
      else { d.on = true; keep(); write(KT, { v: h.get('access_token'), exp: Date.now() + (+h.get('expires_in') || 3600) * 1000 }); }
    }
  }
  function login() {
    const s = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join('');
    const wide = matchMedia('(hover:hover) and (pointer:fine)').matches; // máy tính mở cửa sổ nhỏ để nhạc không bị ngắt
    const u = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: CLIENT_ID, redirect_uri: HOME, response_type: 'token', scope: SCOPE, state: s, ...(d.hint && { login_hint: d.hint }) });
    write(KS, { s, popup: wide });
    if (wide && open(u, 'ngan-login', 'popup,width=520,height=680')) return;
    write(KS, { s }); location.href = u;
  }

  /* ---------- gọi Drive ---------- */
  const fail = (code, msg) => Object.assign(Error(msg || code), { code });
  async function call(url, opt = {}, tries = 3) {
    const t = token(); if (!t) throw fail('login');
    let r; try { r = await fetch(url, { ...opt, headers: { ...opt.headers, Authorization: 'Bearer ' + t } }); } catch { throw fail('net'); }
    if (r.ok) return r;
    if (r.status === 401) { localStorage.removeItem(KT); throw fail('login'); }
    const why = (await r.json().catch(() => null))?.error, reason = why?.errors?.[0]?.reason || '';
    if (tries && (r.status >= 500 || r.status === 429 || /rateLimit/i.test(reason))) { await new Promise(ok => setTimeout(ok, 1000 * 2 ** (3 - tries))); return call(url, opt, tries - 1); }
    if (reason === 'accessNotConfigured') throw fail('api', 'Google Drive API chưa được bật trong dự án Google Cloud');
    throw fail(reason === 'storageQuotaExceeded' ? 'full' : r.status === 404 ? 'gone' : 'api', why?.message || `Lỗi ${r.status}`);
  }
  const json = (url, method, body) => call(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json());
  async function listAll() {
    const has = v => `appProperties has { key='ngan' and value='${v}' }`, out = []; let page = '';
    do {
      const r = await (await call(`${API}?` + new URLSearchParams({ q: `trashed=false and (${has('song')} or ${has('state')} or ${has('folder')})`, fields: 'nextPageToken,files(id,name,size,createdTime,appProperties)', orderBy: 'createdTime', pageSize: '1000', ...(page && { pageToken: page }) }))).json();
      out.push(...r.files); page = r.nextPageToken;
    } while (page);
    return out;
  }
  async function put(meta, blob, id) { // tải lên kiểu resumable, hợp với file lớn
    const type = blob.type || 'application/octet-stream';
    const r = await call(`${UP}${id ? '/' + id : ''}?uploadType=resumable&fields=id`, { method: id ? 'PATCH' : 'POST', headers: { 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': type }, body: JSON.stringify(meta) });
    const to = r.headers.get('Location'); if (!to) throw fail('api', 'Google không trả về chỗ tải lên');
    return (await (await call(to, { method: 'PUT', headers: { 'Content-Type': type }, body: blob })).json()).id;
  }

  /* ---------- gộp thay đổi của hai máy ---------- */
  // base là bản chung ở lần đồng bộ trước. So với base để biết máy này vừa thêm hay vừa bỏ gì.
  const mix = (mine, base, theirs) => { const add = mine.filter(x => !base.includes(x)), cut = base.filter(x => !mine.includes(x)); return [...new Set([...theirs, ...add])].filter(x => !cut.includes(x)); };
  function merge(st, base, far) {
    const b = base || { likes: [], lists: [] }, ids = [...new Set([...far.lists, ...st.lists].map(l => l.id))], get = (o, id) => o.lists.find(l => l.id === id);
    const lists = ids.map(id => { const m = get(st, id), o = get(b, id), f = get(far, id); if (!m) return f; if (!f) return m; return { id, name: o && m.name !== o.name ? m.name : f.name, ids: mix(m.ids, o?.ids || [], f.ids) }; });
    const gone = { ...far.gone }; for (const [id, t] of Object.entries(d.gone)) gone[id] = Math.max(t, gone[id] || 0);
    const pics = { ...far.pics }; for (const [id, p] of Object.entries(st.pics)) if (p.t > (pics[id]?.t || 0)) pics[id] = p; for (const id in pics) if (gone[id] > pics[id].t) delete pics[id];
    return { likes: mix(st.likes, b.likes, far.likes), lists, gone, pics };
  }
  const clean = o => ({ likes: o?.likes || [], lists: (o?.lists || []).map(({ id, name, ids }) => ({ id, name, ids })), gone: o?.gone || {}, pics: o?.pics || {} });
  const copy = o => JSON.parse(JSON.stringify(o));

  async function work() {
    if (!d.hint) d.hint = (await (await call('https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)')).json()).user?.emailAddress || '';
    say('Đang xem có gì mới');
    const all = await listAll(), of = v => all.filter(f => f.appProperties?.ngan === v), idOf = f => `f${f.size}-${f.name}`;
    d.folder = of('folder')[0]?.id || d.folder || (await json(`${API}?fields=id`, 'POST', { name: 'Ngân', mimeType: 'application/vnd.google-apps.folder', appProperties: { ngan: 'folder' } })).id; keep();

    // 1. yêu thích, playlist, bài đã xóa
    const states = of('state').map(f => f.id); if (!states.length && d.file) states.push(d.file);
    let far = null;
    for (const id of states) { let s; try { s = clean(await (await call(`${API}/${id}?alt=media`)).json()); } catch (e) { if (e.code !== 'gone') throw e; if (id === d.file) d.file = ''; continue; } far = far ? merge(s, null, far) : s; }
    const all2 = far || clean(), mine = Object.fromEntries(app.mine().filter(s => s.cov).map(s => [s.id, s.cov])), now = merge(clean({ ...app.st, pics: mine }), far ? d.base : null, all2);
    app.st.likes = copy(now.likes); app.st.lists = copy(now.lists); app.save(); d.gone = now.gone;
    const text = JSON.stringify(now), main = far && (of('state')[0]?.id || d.file);
    if (!far || text !== JSON.stringify(all2) || states.length > 1) d.file = await put(main ? {} : { name: 'ngan-dong-bo.json', parents: [d.folder], appProperties: { ngan: 'state' } }, new Blob([text], { type: 'application/json' }), main || '');
    else d.file = main;
    d.base = copy({ likes: now.likes, lists: now.lists }); keep();
    for (const id of states) if (id !== d.file) await json(`${API}/${id}`, 'PATCH', { trashed: true });

    // 2. bài đã chọn xóa khỏi mọi máy
    for (const s of app.mine()) if (d.gone[s.id] > s.added) await app.drop(s.id);
    const songs = new Map();
    for (const f of of('song')) { if (d.gone[idOf(f)] > Date.parse(f.createdTime)) await json(`${API}/${f.id}`, 'PATCH', { trashed: true }); else if (!songs.has(idOf(f))) songs.set(idOf(f), f); }
    app.draw();
    const poster = async id => { const p = now.pics[id]; if (p && app.has(id) && p.t > (app.cov(id)?.t || 0)) await app.setPoster(id, p.v, p.t).catch(() => {}); }; // lỗi thì lần sau thử lại
    for (const id in now.pics) await poster(id);

    // 3. tải về bài máy này chưa có
    const down = [...songs].filter(([id]) => !app.has(id) && !d.skip.includes(id) && !d.bad.includes(id)); let got = 0, sent = 0, i = 0;
    for (const [id, f] of down) {
      say(`Đang tải về ${++i}/${down.length}: ${f.name}`);
      const b = await (await call(`${API}/${f.id}?alt=media`)).blob().catch(() => { throw fail('net'); });
      if (b.size !== +f.size) throw fail('net');
      if (app.has(id) || d.gone[id] > Date.parse(f.createdTime)) continue; // vừa được thêm tay hoặc vừa bị xóa trong lúc tải
      try { await app.store(new File([b], f.name, { type: b.type }), id, Date.parse(f.createdTime)); await poster(id); got++; app.draw(); }
      catch (e) { if (e?.name === 'QuotaExceededError') throw fail('disk'); d.bad.push(id); keep(); }
    }

    // 4. đưa lên bài Drive chưa có
    for (const [id, t] of Object.entries(d.up)) if (Date.now() - t > RECENT) delete d.up[id]; // Drive có thể liệt kê chậm bài vừa đưa lên
    const up = app.mine().filter(s => !songs.has(s.id) && !d.up[s.id]); i = 0;
    for (const s of up) {
      if (!app.has(s.id)) continue; const name = s.id.replace(/^f\d+-/, ''); say(`Đang đưa lên ${++i}/${up.length}: ${name}`);
      await put({ name, parents: [d.folder], appProperties: { ngan: 'song' } }, await app.blobOf(s)); d.up[s.id] = Date.now(); keep(); sent++;
    }
    d.last = Date.now(); keep();
    if (got || sent) app.toast([got && `Đã tải về ${got} bài`, sent && `đã đưa lên ${sent} bài`].filter(Boolean).join(', ').replace(/^đ/, 'Đ'));
  }
  const WHY = { net: 'Mạng bị ngắt. App sẽ đồng bộ tiếp khi có mạng.', full: 'Google Drive của bạn đã đầy. Hãy dọn bớt rồi đồng bộ lại.', disk: 'Máy này hết chỗ nên chưa tải hết bài về.', gone: 'Một file trên Drive vừa bị xóa. Hãy bấm đồng bộ lại.' };
  async function run() {
    clearTimeout(timer); if (!CLIENT_ID || !d.on || !token()) return ui(); if (busy) { again = true; return; }
    busy = true; note = ''; let lock; try { lock = await navigator.wakeLock?.request('screen'); } catch {}
    try { do { again = false; await (navigator.locks ? navigator.locks.request('ngan-sync', work) : work()); } while (again); note = ''; } catch (e) { note = e.code === 'login' ? '' : WHY[e.code] || `Chưa đồng bộ được: ${e.message}`; if (e.code === 'gone') d.folder = '', keep(); }
    busy = false; lock?.release().catch(() => {}); ui();
  }
  const soon = (ms = 4000) => { if (d.on) { clearTimeout(timer); timer = setTimeout(run, ms); } };

  /* ---------- giao diện ---------- */
  const say = t => { note = t; ui(); };
  function ui() {
    const live = !!token();
    for (const box of document.querySelectorAll('.sync')) {
      box.hidden = !CLIENT_ID || (box.dataset.k === 'home' && (!d.on || (live && !busy && !note))); if (box.hidden) continue;
      const text = note || (!d.on ? 'Thêm bài ở máy này, máy kia tự có. Nhạc nằm trong Google Drive của riêng bạn.' : !live ? 'Google cần bạn bấm một lần để đồng bộ tiếp.' : d.last ? `Đã đồng bộ lúc ${new Date(d.last).toLocaleTimeString('vi', { hour: '2-digit', minute: '2-digit' })}.` : 'Sẵn sàng đồng bộ.');
      const label = !d.on ? 'Kết nối Google Drive' : 'Đồng bộ ngay';
      box.innerHTML = `<div><h2>Đồng bộ</h2><p></p></div><button class="solid" data-a="sync"${busy ? ' disabled' : ''}>${busy ? 'Đang đồng bộ' : label}</button>${d.on && box.dataset.k !== 'home' && !busy ? '<button class="off" data-a="unsync">Ngắt kết nối trên máy này</button>' : ''}`;
      box.querySelector('p').textContent = text;
    }
  }
  return {
    popup, get on() { return d.on; }, landed,
    init(a) {
      app = a; if (landed) app.toast(note = landed); run();
      addEventListener('storage', e => { if (e.key === KT && e.newValue) { d.on = true; keep(); run(); } });
      addEventListener('online', () => soon(500)); addEventListener('offline', () => ui());
      document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (!d.on && read(KD, {}).on) d.on = true; if (Date.now() - d.last > 6e4) soon(500); else ui(); });
    },
    tap() { token() && d.on ? run() : login(); },
    off() { d.on = false; d.base = null; d.hint = ''; localStorage.removeItem(KT); note = ''; keep(); ui(); },
    changed: () => soon(),
    added(id) { delete d.up[id]; d.skip = d.skip.filter(x => x !== id); d.bad = d.bad.filter(x => x !== id); keep(); soon(1500); },
    removed(id, everywhere) { if (!d.on) return; if (everywhere) d.gone[id] = Date.now(); else if (!d.skip.includes(id)) d.skip.push(id); keep(); if (everywhere) soon(1500); }
  };
})();
if (Drive.popup) { // cửa sổ đăng nhập trên máy tính: báo xong rồi tự đóng
  const o = document.createElement('div'); o.className = 'landed'; o.textContent = Drive.landed || 'Đã kết nối. Bạn có thể đóng cửa sổ này.'; document.body.append(o); if (!Drive.landed) close();
}
