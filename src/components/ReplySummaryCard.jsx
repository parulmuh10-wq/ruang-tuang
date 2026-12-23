import React, { useEffect, useRef, useState } from 'react'
import { Share2, Download, MessageCircle, Gift, Check, Sparkles } from 'lucide-react'

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function wrapTextLines(ctx, text, maxWidth) {
  const paragraphs = String(text || '').split(/\n/)
  const lines = []
  paragraphs.forEach((para) => {
    const clean = para.trim()
    if (!clean) {
      if (lines.length > 0 && lines[lines.length - 1] !== '') lines.push('')
      return
    }
    const words = clean.split(/\s+/)
    let current = ''
    words.forEach((word) => {
      // Break ultra-long unspaced strings safely
      if (ctx.measureText(word).width > maxWidth) {
        if (current) {
          lines.push(current)
          current = ''
        }
        let chunk = ''
        for (const ch of word) {
          if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
            lines.push(chunk)
            chunk = ch
          } else {
            chunk += ch
          }
        }
        current = chunk
        return
      }
      const next = current ? `${current} ${word}` : word
      if (ctx.measureText(next).width <= maxWidth) {
        current = next
      } else {
        if (current) lines.push(current)
        current = word
      }
    })
    if (current) lines.push(current)
  })
  return lines
}

function renderReplyCardToCanvas({
  sender,
  recipient,
  playlistTitle,
  replyText,
  claimedVouchers,
  totalVouchers,
  cachedImg,
}) {
  const W = 1080
  const PAD = 64
  const INNER_W = W - PAD * 2

  const measureCanvas = document.createElement('canvas')
  const mctx = measureCanvas.getContext('2d')

  const replyDisplay = replyText.trim() || 'Makasih udah bikinin playlist spesial ini buat kita!'
  mctx.font = '500 34px "Plus Jakarta Sans", system-ui, sans-serif'
  const replyLines = wrapTextLines(mctx, replyDisplay, INNER_W - 88)
  const replyLineHeight = 50
  const replyBoxH = Math.max(150, 92 + replyLines.length * replyLineHeight + 36)

  const voucherRowH = 112
  const voucherGap = 18
  const voucherHeaderH = 66
  const voucherSectionH =
    claimedVouchers.length > 0
      ? voucherHeaderH + claimedVouchers.length * voucherRowH + (claimedVouchers.length - 1) * voucherGap
      : voucherHeaderH + 92

  const headerBottomY = 310
  const gapAfterHeader = 44
  const gapBetweenSections = 40
  const footerH = 128

  const H =
    headerBottomY +
    gapAfterHeader +
    replyBoxH +
    gapBetweenSections +
    voucherSectionH +
    footerH

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')

  // Luxury emerald-obsidian background
  const bg = ctx.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, '#0C2416')
  bg.addColorStop(0.42, '#08120C')
  bg.addColorStop(1, '#0B1D13')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  // Ambient emerald glow
  const glow = ctx.createRadialGradient(W * 0.82, 160, 40, W * 0.82, 160, 520)
  glow.addColorStop(0, 'rgba(29, 185, 84, 0.34)')
  glow.addColorStop(1, 'rgba(29, 185, 84, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, H)

  // Outer card frame
  drawRoundedRect(ctx, 28, 28, W - 56, H - 56, 48)
  ctx.strokeStyle = 'rgba(92, 235, 139, 0.28)'
  ctx.lineWidth = 3
  ctx.stroke()

  // Top Pill Badge
  drawRoundedRect(ctx, PAD, 68, 438, 46, 23)
  ctx.fillStyle = 'rgba(29, 185, 84, 0.18)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(92, 235, 139, 0.4)'
  ctx.lineWidth = 2
  ctx.stroke()

  ctx.font = '700 20px "Space Grotesk", system-ui, sans-serif'
  ctx.fillStyle = '#5CEB8B'
  ctx.textAlign = 'left'
  ctx.fillText('KARTU BALASAN & KLAIM VOUCHER', PAD + 24, 98)

  // Cover Thumbnail (with CORS-safe monogram fallback)
  const thumbX = PAD
  const thumbY = 148
  const thumbSize = 136
  ctx.save()
  drawRoundedRect(ctx, thumbX, thumbY, thumbSize, thumbSize, 26)
  ctx.clip()
  if (cachedImg) {
    const imgRatio = cachedImg.width / Math.max(1, cachedImg.height)
    let sx = 0
    let sy = 0
    let sw = cachedImg.width
    let sh = cachedImg.height
    if (imgRatio > 1) {
      sw = cachedImg.height
      sx = (cachedImg.width - sw) / 2
    } else if (imgRatio < 1) {
      sh = cachedImg.width
      sy = (cachedImg.height - sh) / 2
    }
    ctx.drawImage(cachedImg, sx, sy, sw, sh, thumbX, thumbY, thumbSize, thumbSize)
  } else {
    const thumbGrad = ctx.createLinearGradient(thumbX, thumbY, thumbX + thumbSize, thumbY + thumbSize)
    thumbGrad.addColorStop(0, '#1DB954')
    thumbGrad.addColorStop(1, '#0F592B')
    ctx.fillStyle = thumbGrad
    ctx.fillRect(thumbX, thumbY, thumbSize, thumbSize)
    ctx.font = '800 58px "Space Grotesk", system-ui, sans-serif'
    ctx.fillStyle = '#07110A'
    ctx.textAlign = 'center'
    ctx.fillText((playlistTitle || 'O').slice(0, 1).toUpperCase(), thumbX + thumbSize / 2, thumbY + 88)
  }
  ctx.restore()

  drawRoundedRect(ctx, thumbX, thumbY, thumbSize, thumbSize, 26)
  ctx.strokeStyle = 'rgba(255,255,255,0.2)'
  ctx.lineWidth = 2
  ctx.stroke()

  // Playlist Title & Recipient -> Sender metadata
  const textX = thumbX + thumbSize + 30
  ctx.textAlign = 'left'
  ctx.font = '800 44px "Space Grotesk", system-ui, sans-serif'
  ctx.fillStyle = '#FFFFFF'
  const safeTitle = (playlistTitle || 'Our Story').slice(0, 26)
  ctx.fillText(safeTitle, textX, 198)

  ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif'
  ctx.fillStyle = '#5CEB8B'
  ctx.fillText(
    `Dari ${String(recipient || 'Kamu').slice(0, 18)}  →  Untuk ${String(sender || 'Aku').slice(0, 18)}`,
    textX,
    244
  )

  const todayLabel = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())
  ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.58)'
  ctx.fillText(`Dikirim ${todayLabel}`, textX, 280)

  // Reply Section Card
  const replyY = headerBottomY + gapAfterHeader
  drawRoundedRect(ctx, PAD, replyY, INNER_W, replyBoxH, 32)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)'
  ctx.lineWidth = 2
  ctx.stroke()

  ctx.font = '700 20px "Space Grotesk", system-ui, sans-serif'
  ctx.fillStyle = '#5CEB8B'
  ctx.fillText('BALASAN & REQUEST KENCAN', PAD + 42, replyY + 52)

  ctx.font = '500 34px "Plus Jakarta Sans", system-ui, sans-serif'
  ctx.fillStyle = '#F7FBF8'
  replyLines.forEach((line, idx) => {
    ctx.fillText(line, PAD + 42, replyY + 106 + idx * replyLineHeight)
  })

  // Claimed Vouchers Section
  const voucherY = replyY + replyBoxH + gapBetweenSections
  ctx.font = '700 22px "Space Grotesk", system-ui, sans-serif'
  ctx.fillStyle = '#FFFFFF'
  ctx.fillText(`VOUCHER KENCAN DIKLAIM (${claimedVouchers.length}/${totalVouchers})`, PAD, voucherY + 28)

  if (claimedVouchers.length > 0) {
    claimedVouchers.forEach((vc, idx) => {
      const rowY = voucherY + voucherHeaderH + idx * (voucherRowH + voucherGap)
      drawRoundedRect(ctx, PAD, rowY, INNER_W, voucherRowH, 26)
      ctx.fillStyle = 'rgba(29, 185, 84, 0.14)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(92, 235, 139, 0.42)'
      ctx.lineWidth = 2
      ctx.stroke()

      // Vector Green Check Circle
      const cx = PAD + 48
      const cy = rowY + voucherRowH / 2
      ctx.beginPath()
      ctx.arc(cx, cy, 22, 0, Math.PI * 2)
      ctx.fillStyle = '#1DB954'
      ctx.fill()

      ctx.beginPath()
      ctx.moveTo(cx - 10, cy + 1)
      ctx.lineTo(cx - 2, cy + 9)
      ctx.lineTo(cx + 11, cy - 8)
      ctx.strokeStyle = '#07110A'
      ctx.lineWidth = 4.5
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.stroke()

      // Voucher tag + date
      ctx.font = '700 18px "Space Grotesk", system-ui, sans-serif'
      ctx.fillStyle = '#5CEB8B'
      const tagText = `${(vc.tag || 'BONUS').toUpperCase()}  •  DIKLAIM ${String(vc.claimedDate || '').toUpperCase()}`
      ctx.fillText(tagText.slice(0, 48), PAD + 90, rowY + 42)

      // Voucher title
      ctx.font = '700 30px "Plus Jakarta Sans", system-ui, sans-serif'
      ctx.fillStyle = '#FFFFFF'
      ctx.fillText(String(vc.title || '').slice(0, 38), PAD + 90, rowY + 84)
    })
  } else {
    const emptyY = voucherY + voucherHeaderH
    drawRoundedRect(ctx, PAD, emptyY, INNER_W, 92, 24)
    ctx.fillStyle = 'rgba(255,255,255,0.04)'
    ctx.fill()
    ctx.strokeStyle = 'rgba(255,255,255,0.12)'
    ctx.lineWidth = 2
    ctx.stroke()
    ctx.font = '500 24px "Plus Jakarta Sans", system-ui, sans-serif'
    ctx.fillStyle = 'rgba(255,255,255,0.55)'
    ctx.fillText('Belum ada voucher yang diklaim pada kartu ini.', PAD + 34, emptyY + 55)
  }

  // Footer
  ctx.beginPath()
  ctx.moveTo(PAD, H - 96)
  ctx.lineTo(W - PAD, H - 96)
  ctx.strokeStyle = 'rgba(255,255,255,0.12)'
  ctx.lineWidth = 1.5
  ctx.stroke()

  ctx.font = '700 20px "Space Grotesk", system-ui, sans-serif'
  ctx.fillStyle = 'rgba(255,255,255,0.5)'
  ctx.textAlign = 'left'
  ctx.fillText('RUANG TUANG • OUR SOUNDTRACK', PAD, H - 52)

  ctx.textAlign = 'right'
  ctx.fillStyle = '#5CEB8B'
  ctx.fillText('Siap dikirim ke WhatsApp', W - PAD, H - 52)

  return canvas
}

export default function ReplySummaryCard({
  sender = 'Aku',
  recipient = 'Kamu',
  playlistTitle = 'Our Story',
  photoUrl = './images/tpl-anniversary.jpg',
  replyText = '',
  claimedVouchers = [],
  totalVouchers = 0,
  waHref = '#',
  waTarget = '',
  onBeforeSend,
  onGoToVouchers,
  onToast,
}) {
  const cachedImgRef = useRef(null)
  const [busy, setBusy] = useState(false)

  // Preload CORS-clean cover image once so mobile Safari share preserves user activation
  useEffect(() => {
    let active = true
    cachedImgRef.current = null
    if (!photoUrl) return undefined

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (active) cachedImgRef.current = img
    }
    img.onerror = () => {
      if (active) cachedImgRef.current = null
    }
    img.src = photoUrl

    return () => {
      active = false
    }
  }, [photoUrl])

  const buildPngBlob = () =>
    new Promise((resolve) => {
      const canvas = renderReplyCardToCanvas({
        sender,
        recipient,
        playlistTitle,
        replyText,
        claimedVouchers,
        totalVouchers,
        cachedImg: cachedImgRef.current,
      })
      canvas.toBlob((blob) => resolve(blob), 'image/png')
    })

  const triggerDownload = (blob, filename) => {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 4000)
  }

  const handleDownloadCard = async () => {
    if (busy) return
    setBusy(true)
    try {
      if (onBeforeSend) onBeforeSend()
      const blob = await buildPngBlob()
      if (!blob) return
      const safeName = (recipient || 'pasangan').toLowerCase().replace(/[^a-z0-9]+/g, '-')
      triggerDownload(blob, `kartu-balasan-${safeName}.png`)
      if (onToast) onToast('Kartu gambar tersimpan! Siap dikirim ke chat.')
    } finally {
      setBusy(false)
    }
  }

  const handleShareCard = async () => {
    if (busy) return
    setBusy(true)
    try {
      if (onBeforeSend) onBeforeSend()
      const blob = await buildPngBlob()
      if (!blob) return
      const safeName = (recipient || 'pasangan').toLowerCase().replace(/[^a-z0-9]+/g, '-')
      const filename = `kartu-balasan-${safeName}.png`
      const file = new File([blob], filename, { type: 'image/png' })

      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            title: `Kartu Balasan dari ${recipient || 'Kamu'}`,
            text: replyText.trim() || `Balasan & voucher klaim dari ${recipient || 'Kamu'}`,
            files: [file],
          })
          return
        } catch (err) {
          if (err?.name === 'AbortError') return
        }
      }

      // Desktop fallback: download PNG card cleanly and guide user to attach in WhatsApp
      triggerDownload(blob, filename)
      if (onToast) onToast('Kartu PNG diunduh! Lampirkan gambarnya di WhatsApp.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="rounded-3xl border border-[#5CEB8B]/30 bg-gradient-to-br from-[#0F2C1B] via-[#0B1710] to-[#111914] p-4 shadow-brand sm:p-5">
      {/* Receipt Card Header */}
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5CEB8B]/35 bg-[#1DB954]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#5CEB8B]">
          <Sparkles size={11} />
          Kartu Balasan &amp; Klaim
        </span>
        <span className="text-[10px] font-semibold text-white/55 tabular-nums">
          {claimedVouchers.length}/{totalVouchers} voucher
        </span>
      </div>

      {/* Sender / Recipient Strip */}
      <div className="mt-3.5 flex items-center gap-3">
        <img
          src={photoUrl || './images/tpl-anniversary.jpg'}
          alt={playlistTitle}
          className="h-12 w-12 shrink-0 rounded-xl object-cover ring-1 ring-white/15"
        />
        <div className="min-w-0">
          <p className="truncate font-display text-sm font-bold text-white">{playlistTitle}</p>
          <p className="truncate text-xs text-[#5CEB8B]">
            Dari {recipient || 'Kamu'} → Untuk {sender || 'Aku'}
          </p>
        </div>
      </div>

      {/* Reply Preview Box */}
      <div className="mt-3.5 rounded-2xl border border-white/12 bg-black/35 p-3.5">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#5CEB8B]">
          Balasanmu
        </p>
        <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-white/90">
          {replyText.trim()
            ? `“${replyText.trim()}”`
            : 'Belum menulis pesan — ketik di kotak atas atau pilih cepat agar tampil di kartu ini.'}
        </p>
      </div>

      {/* Claimed Vouchers Summary */}
      <div className="mt-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white/75">
            <Gift size={12} className="text-[#1ED760]" />
            Voucher Terklaim
          </p>
          {onGoToVouchers && (
            <button
              type="button"
              onClick={onGoToVouchers}
              className="text-[11px] font-semibold text-[#5CEB8B] underline underline-offset-2 hover:text-white"
            >
              {claimedVouchers.length > 0 ? 'Tambah klaim' : 'Klaim di Playlist →'}
            </button>
          )}
        </div>

        {claimedVouchers.length > 0 ? (
          <div className="space-y-1.5">
            {claimedVouchers.map((vc) => (
              <div
                key={vc.id}
                className="flex items-center gap-2.5 rounded-xl border border-[#1DB954]/40 bg-[#1DB954]/12 px-3 py-2"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1DB954] text-[#07110A]">
                  <Check size={12} strokeWidth={3} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-white">{vc.title}</p>
                  <p className="truncate text-[10px] text-[#5CEB8B]">
                    {vc.tag || 'Bonus'} • Diklaim {vc.claimedDate}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-white/15 bg-black/25 px-3 py-2.5 text-[11px] text-white/55">
            Belum ada voucher yang diklaim. Kamu bisa klaim dulu di tab Playlist, lalu kirim kartunya bareng balasan!
          </div>
        )}
      </div>

      {/* Send / Share Actions */}
      <div className="mt-4 space-y-2 border-t border-white/10 pt-3.5">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            disabled={busy}
            onClick={handleShareCard}
            className="focus-ember inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#1DB954] px-4 py-2.5 text-xs font-bold text-[#07110A] hover:bg-[#1ED760] disabled:opacity-50"
          >
            <Share2 size={14} />
            {busy ? 'Menyiapkan...' : 'Kirim Kartu Gambar'}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={handleDownloadCard}
            className="focus-ember inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/15 disabled:opacity-50"
          >
            <Download size={14} />
            Simpan PNG
          </button>
        </div>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => {
            if (onBeforeSend) onBeforeSend()
          }}
          className="focus-ember inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#5CEB8B]/35 bg-[#1DB954]/10 px-4 py-2.5 text-xs font-semibold text-[#5CEB8B] hover:bg-[#1DB954]/20"
        >
          <MessageCircle size={14} />
          Kirim Ringkasan ke WhatsApp
        </a>

        <p className="text-center text-[10px] text-white/50">
          {waTarget
            ? `Ringkasan balasan & klaim langsung dikirim ke WhatsApp ${sender || 'pengirim'}.`
            : `Bisa kirim sebagai gambar (PNG) atau teks ke WhatsApp ${sender || 'pengirim'}.`}
        </p>
      </div>
    </div>
  )
}
