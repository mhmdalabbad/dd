addEventListener('fetch', event => {
  event.respondWith(handleRequest(event.request))
})

async function handleRequest(request) {
  const url = new URL(request.url)

  // ضع هنا رابط m3u8 الأصلي
  const originalM3U8 = 'https://cdn-globecast.akamaized.net/live/eds/al_ekhbariya/hls_roku/index.m3u8'

  // إذا كان الطلب على .m3u8
  if (url.pathname.endsWith('.m3u8')) {
    let res = await fetch(originalM3U8, {
      headers: { 'User-Agent': 'Mozilla/5.0', 'Accept': '*/*' }
    })
    let body = await res.text()

    // تعديل روابط .ts لتشير إلى البروكسي نفسه
    body = body.replace(/(.*\.ts)/g, `${url.origin}${url.pathname}?ts=$1`)

    return new Response(body, {
      headers: { 'Content-Type': 'application/vnd.apple.mpegurl' }
    })
  }

  // إذا كان طلب ملف .ts
  if (url.searchParams.get('ts')) {
    const tsUrl = url.searchParams.get('ts')
    const tsRes = await fetch(tsUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0', 'Accept': '*/*' }
    })
    const tsBody = await tsRes.arrayBuffer()
    return new Response(tsBody, {
      headers: { 'Content-Type': 'video/MP2T' }
    })
  }

  return new Response('HLS Proxy Running', { status: 200 })
}
