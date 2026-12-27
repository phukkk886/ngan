/* Service worker: giữ bộ khung ứng dụng và phát nhạc từ Google Drive của người dùng theo từng khối 1 MB. */
const V = 'nep-4f6b71f8abb0'
const FILES = ["./","./assets/index-DnDgbRpM.js","./assets/APEv2Parser-BuH6lLc3.js","./assets/AbstractID3v1Parser-OHUYkfrE.js","./assets/AiffParser-BoBfcV23.js","./assets/AmrParser-CB_EEFpd.js","./assets/AsfGuid-DrnpuVY5.js","./assets/AsfParser-Ba77Xqxp.js","./assets/BasicParser-ChKwO9UB.js","./assets/CafParser-BiLN_nuk.js","./assets/DsdiffParser-BKftdYj3.js","./assets/DsfParser-CoBIhcSR.js","./assets/EmbeddedID3v2-5h3nT69r.js","./assets/FlacParser-DcScBQ9A.js","./assets/FlacStream-bQN21mfN.js","./assets/FrameParser-BvkGNvFn.js","./assets/ID3v1Parser-C57TWFNF.js","./assets/ID3v2Parser-Fu1arMTh.js","./assets/MP4Parser-BHcWjXPB.js","./assets/MatroskaParser-BuFkLdWb.js","./assets/MpegFrameHeader-C0ftWKMM.js","./assets/MpegParser-D4MPJ8AN.js","./assets/MusepackParser-Bxz5smUn.js","./assets/OggParser-DeO9kIl5.js","./assets/TokenWriter-jVvsQqW5.js","./assets/TokenizerView-CKPcZPg0.js","./assets/VorbisTag-Yr3Y-5-S.js","./assets/WavPackParser-DuEWNqnH.js","./assets/WaveParser-CmtZhz9I.js","./assets/apev2-D4DtEGo4.js","./assets/asf-DRPzZhX5.js","./assets/core-_1CALI7l.js","./assets/fields-CnoHxYP2.js","./assets/flac-BXXpY-Ak.js","./assets/id3v2-ueYji9-d.js","./assets/mp4-C5ockrdg.js","./assets/ogg-XCT3yaai.js","./assets/patch-DpilGVLm.js","./assets/rolldown-runtime-BLXQ4ufn.js","./assets/src-BzekxKZY.js","./assets/vorbis-DJsEp5Nz.js","./assets/wav-DITB-xQc.js","./assets/be-vietnam-pro-latin-400-normal-PpnXBOrz.woff2","./assets/be-vietnam-pro-latin-400-normal-bXgqVju9.woff","./assets/be-vietnam-pro-latin-500-normal-B6LVzGNe.woff2","./assets/be-vietnam-pro-latin-500-normal-BJkVuMHw.woff","./assets/be-vietnam-pro-latin-600-normal-5IO4e7bK.woff","./assets/be-vietnam-pro-latin-600-normal-BZDkUTrt.woff2","./assets/be-vietnam-pro-latin-700-normal-C2EtzaOi.woff","./assets/be-vietnam-pro-latin-700-normal-DlW1Zbsh.woff2","./assets/be-vietnam-pro-latin-800-normal-BpHZASpI.woff2","./assets/be-vietnam-pro-latin-800-normal-Cwp5p0gU.woff","./assets/be-vietnam-pro-latin-ext-400-normal-CiZNW1ec.woff2","./assets/be-vietnam-pro-latin-ext-400-normal-DYBYyMQr.woff","./assets/be-vietnam-pro-latin-ext-500-normal-CK0UkkKf.woff","./assets/be-vietnam-pro-latin-ext-500-normal-h0Fp6aX0.woff2","./assets/be-vietnam-pro-latin-ext-600-normal-BNd8euf0.woff2","./assets/be-vietnam-pro-latin-ext-600-normal-BeUwKxhG.woff","./assets/be-vietnam-pro-latin-ext-700-normal-4Hjo2OtD.woff","./assets/be-vietnam-pro-latin-ext-700-normal-C8_gqRu2.woff2","./assets/be-vietnam-pro-latin-ext-800-normal-BvOXQlBN.woff","./assets/be-vietnam-pro-latin-ext-800-normal-GEpNgheG.woff2","./assets/be-vietnam-pro-vietnamese-400-normal-BuGn0gnm.woff","./assets/be-vietnam-pro-vietnamese-400-normal-CRcqvyg1.woff2","./assets/be-vietnam-pro-vietnamese-500-normal-CfdwVo8-.woff","./assets/be-vietnam-pro-vietnamese-500-normal-DREgrEoJ.woff2","./assets/be-vietnam-pro-vietnamese-600-normal-DkpCIyan.woff","./assets/be-vietnam-pro-vietnamese-600-normal-nyU-ZL2p.woff2","./assets/be-vietnam-pro-vietnamese-700-normal-By_5yT39.woff","./assets/be-vietnam-pro-vietnamese-700-normal-Csr0PCuG.woff2","./assets/be-vietnam-pro-vietnamese-800-normal-CA0HL1e4.woff","./assets/be-vietnam-pro-vietnamese-800-normal-D4LFh2W4.woff2","./assets/index-C1FxPhie.css","./assets/inter-cyrillic-ext-wght-normal-msQlbvh4.woff2","./assets/inter-cyrillic-wght-normal-2agz58b6.woff2","./assets/inter-greek-ext-wght-normal-B3KD7d9_.woff2","./assets/inter-greek-wght-normal-Cya7PFu9.woff2","./assets/inter-latin-ext-wght-normal-D1UEuuI2.woff2","./assets/inter-latin-wght-normal-B-_oQOMI.woff2","./assets/inter-vietnamese-wght-normal-DhWuCktV.woff2","./assets/map.worker-DrwPSqdW.js","./assets/playfair-cyrillic-ext-opsz-normal-DRW-rHKE.woff2","./assets/playfair-cyrillic-opsz-normal-DpNuZhUA.woff2","./assets/playfair-extra-opsz-normal-BKVot_go.woff2","./assets/playfair-latin-ext-opsz-normal-H1LHC0G6.woff2","./assets/playfair-latin-opsz-normal-BJwUeblG.woff2","./assets/playfair-vietnamese-opsz-normal-dQZ1DIK0.woff2","./icon-192.png","./icon-512.png","./icon.svg","./manifest.webmanifest","./nep-id.json","./mau/bia-1.webp","./mau/bia-2.webp","./mau/bia-3.webp","./mau/bia-4.webp","./mau/buc-thu-dai.mp3","./mau/cat-canh.mp3","./mau/den-cuoi-hem.mp3","./mau/duong-ve-luc-22-gio.mp3","./mau/khung-hinh-180.mp3","./mau/mau.json","./mau/mua-qua-o-cua.mp3","./mau/san-thuong-nhieu-gio.mp3","./mau/thang-tu-chua-ngu.mp3","./mau/trang-sach-gap-do.mp3"]
self.addEventListener('install', (e) => e.waitUntil(caches.open(V).then((c) => c.addAll(FILES))))
self.addEventListener('activate', (e) =>
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('nep-') && k !== V && k !== STORE).map((k) => caches.delete(k)))).then(() => self.clients.claim())))
// Bản mới chỉ thay bản cũ khi người dùng bấm tải lại, để không cắt ngang bài đang nghe.
self.addEventListener('message', (e) => { if (e.data === 'update') self.skipWaiting() })
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url)
  if (e.request.method === 'GET' && u.href.startsWith(CLOUD)) return e.respondWith(stream(e.request, u))
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('/nep-id.json')) return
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
