// The build injects an exact list of public files and a digest of their contents.
const scope = self.registration.scope
const prefix = 'salon-balance-shell:' + encodeURIComponent(scope) + ':'
const activeCache = prefix + "c4ef9f2d95f77be35b4adeb4"
const inScope = (path) => new URL(path, scope).href
const shellFiles = ["index.html","manifest.webmanifest","mark.svg","salon-interior.jpg","PretendardVariable.woff2","reference-2026-12-02.csv","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/icon-maskable-512.png","assets/DesignerContractFields-7Ufulz6m.css","assets/DesignerContractFields-CEdVF3nM.js","assets/DesignerDecision-RSn1u9uk.js","assets/ImportShopPlan-sqyKf73a.js","assets/OwnerDecision-B-pWIeOc.js","assets/OwnerDecision-Cx1mtL4X.css","assets/Products-BXZY7d5Y.js","assets/Products-uunfIQ8v.css","assets/ShareShopPlan-90Sigr42.css","assets/ShareShopPlan-BYH7pbjT.js","assets/importShopPlan-Dp0hKqiR.css","assets/index-C6xHUsg2.js","assets/index-CCwaEa3K.js","assets/index-CqsX4nX5.css"].map(inScope)
const shell = new Set(shellFiles)
const ocr = new Set(["ocr-7/worker.min.js","ocr-7/eng.traineddata.gz","ocr-7/kor.traineddata.gz","ocr-7/tesseract-core-lstm.wasm.js","ocr-7/tesseract-core-simd-lstm.wasm.js","ocr-7/tesseract-core-relaxedsimd-lstm.wasm.js"].map(inScope))
const index = inScope('index.html')
const staticRequest = (url) =>
  new Request(url, { credentials: 'omit', redirect: 'error', cache: 'reload' })
function publicFile(response, requested) {
  return (
    response.ok &&
    response.type === 'basic' &&
    response.url === requested &&
    !/\b(?:no-store|private)\b/i.test(response.headers.get('Cache-Control') || '')
  )
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(activeCache)
      await Promise.all(
        shellFiles.map(async (file) => {
          const response = await fetch(staticRequest(file))
          if (!publicFile(response, file)) throw Error('공개 앱 파일을 확인할 수 없습니다.')
          await cache.put(file, response)
        }),
      )
    })(),
  )
})
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(
        keys
          .filter((key) => key.startsWith(prefix) && key !== activeCache)
          .map((key) => caches.delete(key)),
      )
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const target = new URL(request.url)
  target.hash = ''
  const url = target.href
  target.search = ''
  const isShellPage = request.mode === 'navigate' && (target.href === scope || target.href === index)
  if (!isShellPage && !shell.has(url) && !ocr.has(url)) return
  event.respondWith(
    (async () => {
      if (isShellPage) {
        try {
          // Always open the current release when online. A live navigation response is never cached.
          const page = await fetch(request)
          if (page.status < 500) return page
        } catch {
          /* use the versioned anonymous app shell while offline */
        }
      }
      const cache = await caches.open(activeCache)
      const key = isShellPage ? index : url
      const found = await cache.match(key)
      if (found) return found
      const response = await fetch(staticRequest(key))
      if (publicFile(response, key)) {
        // Files that could not fit in device storage remain usable from the network.
        await cache.put(key, response.clone()).catch(() => {})
      }
      return response
    })(),
  )
})
