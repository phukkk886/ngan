/* Trình phát YouTube chính thức đặt trên trang web của Ngân, để app máy tính hiện lại trong cửa sổ của nó.
   App máy tính chạy ở địa chỉ 127.0.0.1, nơi nhiều chủ video không cho nhúng. Trang này chỉ nhận lệnh từ app đó. */
const APP = 'http://127.0.0.1:41740'
const say = (m) => parent.postMessage({ nganYt: 1, ...m }, APP)
const DO = new Set(['cueVideoById', 'playVideo', 'pauseVideo', 'stopVideo', 'seekTo', 'setVolume'])
let p = null
const now = () => ({ t: p.getCurrentTime?.() ?? 0, d: p.getDuration?.() ?? 0 })
if (parent !== window) {
  addEventListener('message', (e) => {
    if (e.origin !== APP || e.source !== parent || !p || !DO.has(e.data?.fn) || !Array.isArray(e.data.a)) return
    p[e.data.fn](...e.data.a)
  })
  window.onYouTubeIframeAPIReady = () => {
    p = new window.YT.Player(document.getElementById('p'), {
      width: '100%', height: '100%', host: 'https://www.youtube-nocookie.com',
      playerVars: { playsinline: 1, rel: 0, origin: location.origin, enablejsapi: 1 },
      events: {
        onReady: () => { say({ ev: 'ready' }); setInterval(() => say({ ev: 'time', ...now() }), 200) },
        onStateChange: (e) => say({ ev: 'state', v: e.data, ...now() }),
        onError: (e) => say({ ev: 'error', v: e.data }),
        onAutoplayBlocked: () => say({ ev: 'blocked' }),
      },
    })
  }
  const s = document.createElement('script')
  s.src = 'https://www.youtube.com/iframe_api'
  s.onerror = () => say({ ev: 'fail' })
  document.head.append(s)
}
