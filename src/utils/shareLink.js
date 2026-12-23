// Utilitas encode/decode data kartu ucapan ke URL hash (#card=...) yang aman UTF-8
// serta kompresi foto lokal dan pemformatan Rupiah.

const LOCAL_PHOTO_PREFIX = 'rt_local_photo_'

function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str)
  let binary = ''
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(b64) {
  const normalized = b64.replace(/-/g, '+').replace(/_/g, '/')
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4))
  const binary = atob(normalized + pad)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i)
  }
  return new TextDecoder().decode(bytes)
}

function compressIfLargeDataUrl(photo) {
  let embedded = photo || ''
  let mode = 'url'
  let localKey = ''

  if (embedded.startsWith('data:image/')) {
    if (embedded.length <= 28000) {
      mode = 'inline'
    } else {
      mode = 'local'
      localKey = `${LOCAL_PHOTO_PREFIX}${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`
      try {
        localStorage.setItem(localKey, embedded)
      } catch {
        localKey = ''
      }
      embedded = ''
    }
  }
  return { embedded, mode, localKey }
}

export function buildCardSharePayload(cardData, templateId) {
  const mainPhoto = compressIfLargeDataUrl(cardData.photoUrl || '')
  let extraPayload = undefined
  let anyLocalPhoto = mainPhoto.mode === 'local'
  let hasLocalAudio = Boolean(
    cardData.customMusicUrl &&
      (cardData.customMusicUrl.startsWith('blob:') || cardData.customMusicUrl.startsWith('data:audio/'))
  )

  if (cardData.extra && typeof cardData.extra === 'object') {
    const cloned = { ...cardData.extra }
    if (Array.isArray(cloned.tracks)) {
      cloned.tracks = cloned.tracks.map((tr) => {
        const nextTr = { ...tr }
        if (nextTr.cover) {
          const cov = compressIfLargeDataUrl(nextTr.cover)
          nextTr.cover = cov.embedded
          if (cov.localKey) nextTr._ck = cov.localKey
          if (cov.mode === 'local') anyLocalPhoto = true
        }
        if (
          nextTr.customAudioUrl &&
          (nextTr.customAudioUrl.startsWith('blob:') || nextTr.customAudioUrl.startsWith('data:audio/'))
        ) {
          hasLocalAudio = true
          nextTr.customAudioUrl = ''
        }
        return nextTr
      })
    }
    extraPayload = cloned
  }

  const safeGlobalCustomUrl =
    cardData.customMusicUrl &&
    !(cardData.customMusicUrl.startsWith('blob:') || cardData.customMusicUrl.startsWith('data:audio/'))
      ? cardData.customMusicUrl
      : ''

  const compact = {
    v: extraPayload ? 2 : 1,
    tp: templateId,
    s: cardData.sender || '',
    r: cardData.recipient || '',
    t: cardData.title || '',
    d: cardData.dateLabel || cardData.date || '',
    m: cardData.message || '',
    c: cardData.coverNote || '',
    q: cardData.closingQuote || '',
    th: cardData.themeId || 'spotify-dark',
    mu: cardData.musicId || 'senja-akustik',
    cu: safeGlobalCustomUrl,
    ph: mainPhoto.embedded,
    pc: cardData.photoCaption || '',
    lk: mainPhoto.localKey,
    ...(extraPayload ? { ex: extraPayload } : {}),
  }

  const encoded = toBase64Url(JSON.stringify(compact))
  const baseUrl = `${window.location.origin}${window.location.pathname}`
  const shareUrl = `${baseUrl}#card=${encoded}`

  return {
    encoded,
    shareUrl,
    photoMode: anyLocalPhoto ? 'local' : mainPhoto.mode,
    hasLocalAudio,
    sizeKb: Math.round((shareUrl.length / 1024) * 10) / 10,
  }
}

export function parseSlugFromHash() {
  const rawHash = window.location.hash || ''
  const match = rawHash.match(/(?:^#|&)k=([a-zA-Z0-9_-]{8,24})(?:&|$)/)
  return match ? match[1] : null
}

export function parseCardFromHash() {
  const rawHash = window.location.hash || ''
  const match = rawHash.match(/card=([^&]+)/)
  if (!match) return null

  try {
    const json = fromBase64Url(decodeURIComponent(match[1]))
    const p = JSON.parse(json)
    if (!p || typeof p !== 'object') return null

    let photoUrl = p.ph || ''
    if (!photoUrl && p.lk) {
      try {
        photoUrl = localStorage.getItem(p.lk) || ''
      } catch {
        photoUrl = ''
      }
    }

    let extra = undefined
    if (p.ex && typeof p.ex === 'object') {
      extra = { ...p.ex }
      if (Array.isArray(extra.tracks)) {
        extra.tracks = extra.tracks.map((tr) => {
          const restored = { ...tr }
          if (!restored.cover && restored._ck) {
            try {
              restored.cover = localStorage.getItem(restored._ck) || ''
            } catch {
              restored.cover = ''
            }
          }
          delete restored._ck
          return restored
        })
      }
    }

    return {
      templateId: p.tp || 'our-story-amber',
      sender: p.s || 'Seseorang',
      recipient: p.r || 'Kamu',
      title: p.t || 'Sebuah Ucapan Spesial',
      dateLabel: p.d || '',
      message: p.m || '',
      coverNote: p.c || 'Ada sepucuk pesan yang kutuang khusus untukmu.',
      closingQuote: p.q || '',
      themeId: p.th || 'sunset-ember',
      musicId: p.mu || 'senja-akustik',
      customMusicUrl: p.cu || '',
      photoUrl,
      photoCaption: p.pc || '',
      ...(extra ? { extra } : {}),
    }
  } catch {
    return null
  }
}

export function compressImageFile(file, maxWidth = 540, quality = 0.62) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Format gambar tidak didukung.'))
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width)
        const targetW = Math.round(img.width * scale)
        const targetH = Math.round(img.height * scale)

        const canvas = document.createElement('canvas')
        canvas.width = targetW
        canvas.height = targetH
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(reader.result)
          return
        }
        ctx.drawImage(img, 0, 0, targetW, targetH)
        let dataUrl = canvas.toDataURL('image/jpeg', quality)

        // Jika masih terlalu panjang untuk link hash, coba kompres lebih ringan
        if (dataUrl.length > 26000) {
          const smallCanvas = document.createElement('canvas')
          const smallScale = Math.min(1, 360 / img.width)
          smallCanvas.width = Math.round(img.width * smallScale)
          smallCanvas.height = Math.round(img.height * smallScale)
          const sCtx = smallCanvas.getContext('2d')
          if (sCtx) {
            sCtx.drawImage(img, 0, 0, smallCanvas.width, smallCanvas.height)
            dataUrl = smallCanvas.toDataURL('image/jpeg', 0.5)
          }
        }
        resolve(dataUrl)
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

export function formatIDR(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatIndonesianDate(isoDate) {
  if (!isoDate) return ''
  const parts = isoDate.split('-')
  if (parts.length !== 3) return isoDate
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
  if (Number.isNaN(d.getTime())) return isoDate
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d)
}

export function getInitials(name) {
  const clean = (name || '').trim()
  if (!clean) return 'RT'
  const words = clean.split(/\s+/)
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase()
  }
  return clean.slice(0, 2).toUpperCase()
}
