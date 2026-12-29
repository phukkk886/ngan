/* global Request */
/* Service worker: giữ bộ khung ứng dụng và phát nhạc từ Google Drive của người dùng theo từng khối 1 MB. */
const V = 'nep-8633a2ca0871'
const FILES = ["./","./assets/index-B-iJEdEg.js","./assets/APEv2Parser-BMIxvjtJ.js","./assets/AbstractID3v1Parser-B5JopiMc.js","./assets/AiffParser-DujJCjve.js","./assets/AmrParser-CqFjW0Gj.js","./assets/AsfGuid-DrnpuVY5.js","./assets/AsfParser-Dq9XMzd1.js","./assets/BasicParser-1J2kQmcb.js","./assets/CafParser-BWkv4Pz7.js","./assets/DsdiffParser-C96FVeIb.js","./assets/DsfParser-CLkMbOQo.js","./assets/EmbeddedID3v2-Cpzh6cOX.js","./assets/FlacParser-kHWJsx0f.js","./assets/FlacStream-psX2nTqo.js","./assets/FrameParser-IOTwM1mV.js","./assets/ID3v1Parser-CiqiPeEp.js","./assets/ID3v2Parser-DKMoBKY3.js","./assets/MP4Parser-MgXA-hiX.js","./assets/MatroskaParser-C4vtFb7i.js","./assets/MpegFrameHeader-CSELQShd.js","./assets/MpegParser-BQS6APTU.js","./assets/MusepackParser-0x0upOm1.js","./assets/OggParser-BlEFFLFq.js","./assets/TokenWriter-B6lCBGpQ.js","./assets/TokenizerView-BXVckBo5.js","./assets/VorbisTag-B2vNKlo9.js","./assets/WavPackParser-CssznHKZ.js","./assets/WaveParser-CSRQG7nP.js","./assets/apev2-BfTattqi.js","./assets/asf-DliQKq0Y.js","./assets/core-PIH4abPR.js","./assets/fields-CnoHxYP2.js","./assets/flac-BCenrbE1.js","./assets/id3v2-BbzCYodN.js","./assets/mp4-DJu99xg0.js","./assets/ogg-B_A9q59j.js","./assets/patch-CkETr0Ws.js","./assets/rolldown-runtime-BLXQ4ufn.js","./assets/src-BzekxKZY.js","./assets/vorbis-Dj9vxbfA.js","./assets/wav-PBECSVOO.js","./assets/be-vietnam-pro-latin-400-normal-PpnXBOrz.woff2","./assets/be-vietnam-pro-latin-400-normal-bXgqVju9.woff","./assets/be-vietnam-pro-latin-500-normal-B6LVzGNe.woff2","./assets/be-vietnam-pro-latin-500-normal-BJkVuMHw.woff","./assets/be-vietnam-pro-latin-600-normal-5IO4e7bK.woff","./assets/be-vietnam-pro-latin-600-normal-BZDkUTrt.woff2","./assets/be-vietnam-pro-latin-700-normal-C2EtzaOi.woff","./assets/be-vietnam-pro-latin-700-normal-DlW1Zbsh.woff2","./assets/be-vietnam-pro-latin-800-normal-BpHZASpI.woff2","./assets/be-vietnam-pro-latin-800-normal-Cwp5p0gU.woff","./assets/be-vietnam-pro-latin-ext-400-normal-CiZNW1ec.woff2","./assets/be-vietnam-pro-latin-ext-400-normal-DYBYyMQr.woff","./assets/be-vietnam-pro-latin-ext-500-normal-CK0UkkKf.woff","./assets/be-vietnam-pro-latin-ext-500-normal-h0Fp6aX0.woff2","./assets/be-vietnam-pro-latin-ext-600-normal-BNd8euf0.woff2","./assets/be-vietnam-pro-latin-ext-600-normal-BeUwKxhG.woff","./assets/be-vietnam-pro-latin-ext-700-normal-4Hjo2OtD.woff","./assets/be-vietnam-pro-latin-ext-700-normal-C8_gqRu2.woff2","./assets/be-vietnam-pro-latin-ext-800-normal-BvOXQlBN.woff","./assets/be-vietnam-pro-latin-ext-800-normal-GEpNgheG.woff2","./assets/be-vietnam-pro-vietnamese-400-normal-BuGn0gnm.woff","./assets/be-vietnam-pro-vietnamese-400-normal-CRcqvyg1.woff2","./assets/be-vietnam-pro-vietnamese-500-normal-CfdwVo8-.woff","./assets/be-vietnam-pro-vietnamese-500-normal-DREgrEoJ.woff2","./assets/be-vietnam-pro-vietnamese-600-normal-DkpCIyan.woff","./assets/be-vietnam-pro-vietnamese-600-normal-nyU-ZL2p.woff2","./assets/be-vietnam-pro-vietnamese-700-normal-By_5yT39.woff","./assets/be-vietnam-pro-vietnamese-700-normal-Csr0PCuG.woff2","./assets/be-vietnam-pro-vietnamese-800-normal-CA0HL1e4.woff","./assets/be-vietnam-pro-vietnamese-800-normal-D4LFh2W4.woff2","./assets/index-CfsAtfww.css","./assets/inter-cyrillic-ext-wght-normal-msQlbvh4.woff2","./assets/inter-cyrillic-wght-normal-2agz58b6.woff2","./assets/inter-greek-ext-wght-normal-B3KD7d9_.woff2","./assets/inter-greek-wght-normal-Cya7PFu9.woff2","./assets/inter-latin-ext-wght-normal-D1UEuuI2.woff2","./assets/inter-latin-wght-normal-B-_oQOMI.woff2","./assets/inter-vietnamese-wght-normal-DhWuCktV.woff2","./assets/map.worker-DrwPSqdW.js","./assets/playfair-cyrillic-ext-opsz-normal-DRW-rHKE.woff2","./assets/playfair-cyrillic-opsz-normal-DpNuZhUA.woff2","./assets/playfair-extra-opsz-normal-BKVot_go.woff2","./assets/playfair-latin-ext-opsz-normal-H1LHC0G6.woff2","./assets/playfair-latin-opsz-normal-BJwUeblG.woff2","./assets/playfair-vietnamese-opsz-normal-dQZ1DIK0.woff2","./icon-192.png","./icon-512.png","./icon.svg","./manifest.webmanifest","./nep-id.json","./mau/bia-1.webp","./mau/bia-2.webp","./mau/bia-3.webp","./mau/bia-4.webp","./mau/buc-thu-dai.mp3","./mau/cat-canh.mp3","./mau/den-cuoi-hem.mp3","./mau/duong-ve-luc-22-gio.mp3","./mau/khung-hinh-180.mp3","./mau/mau.json","./mau/mua-qua-o-cua.mp3","./mau/san-thuong-nhieu-gio.mp3","./mau/thang-tu-chua-ngu.mp3","./mau/trang-sach-gap-do.mp3"], MAIN = 'assets/index-B-iJEdEg.js'
const ROOT = new URL('./', self.registration.scope).href
const olds = async () => (await caches.keys()).filter((k) => k.startsWith('nep-') && k !== V && k !== STORE)
/** Bộ khung cũ có trang chủ trỏ tới tệp mã không còn: app mở ra màn hình trống, không có nút nào để bấm cập nhật. */
async function broken() {
  for (const k of await olds()) {
    const c = await caches.open(k), t = (await (await c.match(ROOT))?.text()) ?? '', f = /\.\/assets\/index-[\w-]+\.js/.exec(t)?.[0]
    if (f && !(await c.match(new URL(f, ROOT)))) return true
  }
  return false
}
async function install() {
  const c = await caches.open(V)
  // Tệp trong assets/ có mã trong tên nên không bao giờ cũ. Phần còn lại phải bỏ qua bộ nhớ đệm HTTP: máy chủ tĩnh cho giữ tới 10 phút.
  await c.addAll(FILES.map((f) => (f.startsWith('./assets/') ? f : new Request(f, { cache: 'reload' }))))
  // Máy chủ còn trả trang chủ của bản trước thì bỏ lượt này, trình duyệt sẽ tự thử lại.
  if (!(await (await c.match(ROOT)).text()).includes(MAIN)) { await caches.delete(V); throw new Error('Trang chủ chưa phải bản mới') }
  if (await broken()) await self.skipWaiting()
}
async function activate() {
  const fix = await broken()
  await Promise.all((await olds()).map((k) => caches.delete(k)))
  await self.clients.claim()
  if (fix) for (const w of await self.clients.matchAll({ type: 'window' })) void w.navigate(w.url).catch(() => {})
}
self.addEventListener('install', (e) => e.waitUntil(install()))
self.addEventListener('activate', (e) => e.waitUntil(activate()))
// Bản mới chỉ thay bản cũ khi trang cho phép (vừa mở, hoặc người dùng bấm tải lại), để không cắt ngang bài đang nghe.
self.addEventListener('message', (e) => { if (e.data === 'update') self.skipWaiting() })
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  if (e.request.method === 'GET' && u.href.startsWith(CLOUD)) return e.respondWith(stream(e.request, u))
  if (e.request.method !== 'GET' || u.origin !== location.origin || /\/nep-id\.json$/.test(u.pathname)) return
  const key = e.request.mode === 'navigate' ? './' : u.origin + u.pathname
  e.respondWith(caches.open(V).then((c) => c.match(new URL(key, self.registration.scope))).then((r) => r || fetch(e.request)))
})

/* ---------- Phát trực tuyến ---------- */
const STORE = 'nep-nhac', STEP = 1048576, CLOUD = new URL('./cloud/', self.registration.scope).href
let base = null
const open = () => (base ??= new Promise((ok, no) => {
  const r = indexedDB.open('nep-cloud', 1)
  r.onupgradeneeded = () => { r.result.createObjectStore('kv'); r.result.createObjectStore('dung', { keyPath: 'k' }) }
  r.onsuccess = () => { r.result.onclose = r.result.onversionchange = () => { r.result.close(); base = null }; ok(r.result) }
  r.onerror = () => { base = null; no(r.error) }
}))
const ask = (r) => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error) })
const store = async (name, mode) => (await open()).transaction(name, mode).objectStore(name)
async function note(id, n, bytes) {
  const s = await store('dung', 'readwrite'), u = (await ask(s.get(id))) ?? { k: id, bytes: 0, at: 0, parts: [] }
  u.at = Date.now()
  if (bytes && !u.parts.includes(n)) { u.parts.push(n); u.bytes += bytes }
  await ask(s.put(u))
  if (!bytes) return
  const kv = await store('kv', 'readwrite'), k = 'net:' + new Date().toISOString().slice(0, 7), v = (await ask(kv.get(k))) ?? { down: 0, up: 0 }
  v.down += bytes
  await ask(kv.put(v, k))
}
const part = (id, n, size) => cached(id, n, size).then((v) => v ?? (navigator.locks ? navigator.locks.request(`khoi-${id}-${n}`, async () => (await cached(id, n, size)) ?? (await far(id, n, size))) : far(id, n, size)))
async function cached(id, n, size) {
  const hit = await (await caches.open(STORE)).match(`${CLOUD}${id}?c=${n}`), v = await hit?.arrayBuffer()
  if (v?.byteLength !== Math.min(size, (n + 1) * STEP) - n * STEP) return null
  if (!n) void note(id, n, 0)
  return v
}
async function far(id, n, size) {
  const c = await caches.open(STORE), key = `${CLOUD}${id}?c=${n}`, a = n * STEP, b = Math.min(size, a + STEP) - 1
  const tk = await ask((await store('kv', 'readonly')).get('token')), t0 = performance.now()
  if (!tk?.t) throw new Error('login')
  const r = await fetch(`https://www.googleapis.com/drive/v3/files/${id}?alt=media`, { headers: { Authorization: 'Bearer ' + tk.t, Range: `bytes=${a}-${b}` } })
  if (!r.ok) throw new Error('drive ' + r.status)
  const v = await r.arrayBuffer(), s = (performance.now() - t0) / 1000
  if (v.byteLength !== b - a + 1) throw new Error('thiếu dữ liệu')
  try {
    await c.put(key, new Response(v.slice(0)))
    await note(id, n, v.byteLength)
    if (s > 0.05) await ask((await store('kv', 'readwrite')).put({ mbps: (v.byteLength * 8) / 1e6 / s, at: Date.now() }, 'speed'))
  } catch {}
  return v
}
/** Trả đúng đoạn trình phát xin, nên tua tới đâu cũng nghe được ngay mà không cần tải cả bài. */
async function stream(q, u) {
  const id = u.pathname.split('/').pop(), size = +u.searchParams.get('s'), type = u.searchParams.get('m') || 'audio/mpeg'
  const m = /bytes=(\d+)-(\d*)/.exec(q.headers.get('range') ?? ''), a = m ? +m[1] : 0, b = Math.min(size - 1, m?.[2] ? +m[2] : Infinity)
  if (!size || a > b) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } })
  let first
  try { first = await part(id, Math.floor(a / STEP), size) } catch { try { await new Promise((ok) => setTimeout(ok, 1200)); first = await part(id, Math.floor(a / STEP), size) } catch { return new Response(null, { status: 504 }) } }
  let at = a, stop = false
  const body = new ReadableStream({
    async pull(c) {
      if (stop) return
      if (at > b) return c.close()
      const n = Math.floor(at / STEP)
      let v = first
      first = null
      // Mạng chập chờn thì thử lại vài lần trước khi báo lỗi cho trình phát.
      for (let i = 0; !v; i++) { try { v = await part(id, n, size) } catch (e) { if (i >= 5 || stop) return c.error(e); await new Promise((ok) => setTimeout(ok, 1000 * 2 ** i)) } }
      const from = at - n * STEP, to = Math.min(v.byteLength, b - n * STEP + 1)
      c.enqueue(new Uint8Array(v, from, to - from))
      at = n * STEP + to
      if (at > b) c.close()
    },
    cancel() { stop = true },
  }, { highWaterMark: 1 })
  return new Response(body, { status: m ? 206 : 200, headers: { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Content-Length': String(b - a + 1), 'Cache-Control': 'no-store', ...(m ? { 'Content-Range': `bytes ${a}-${b}/${size}` } : {}) } })
}
