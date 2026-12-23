import React, { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { Download, Heart } from 'lucide-react'

function traceHeartPath(ctx, cx, cy, size) {
  ctx.beginPath()
  const topCurveHeight = size * 0.3
  ctx.moveTo(cx, cy + topCurveHeight)
  // Left top curve
  ctx.bezierCurveTo(cx, cy, cx - size / 2, cy, cx - size / 2, cy + topCurveHeight)
  // Left bottom curve
  ctx.bezierCurveTo(
    cx - size / 2,
    cy + (size + topCurveHeight) / 2,
    cx,
    cy + (size + topCurveHeight) / 1.38,
    cx,
    cy + size
  )
  // Right bottom curve
  ctx.bezierCurveTo(
    cx,
    cy + (size + topCurveHeight) / 1.38,
    cx + size / 2,
    cy + (size + topCurveHeight) / 2,
    cx + size / 2,
    cy + topCurveHeight
  )
  // Right top curve
  ctx.bezierCurveTo(cx + size / 2, cy, cx, cy, cx, cy + topCurveHeight)
  ctx.closePath()
}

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

export default function LoveQRCode({
  url,
  recipient = 'Kamu',
  sender = 'Aku',
  playlistTitle = 'Our Story',
  compact = false,
}) {
  const canvasRef = useRef(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !url) return

    const W = 1080
    const H = 1320
    canvas.width = W
    canvas.height = H
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Deep luxury emerald-obsidian card backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, W, H)
    bgGrad.addColorStop(0, '#0B1D12')
    bgGrad.addColorStop(0.45, '#070F0A')
    bgGrad.addColorStop(1, '#092214')
    ctx.fillStyle = bgGrad
    ctx.fillRect(0, 0, W, H)

    // Soft ambient radial glow behind heart
    const rad = ctx.createRadialGradient(W / 2, 620, 60, W / 2, 620, 520)
    rad.addColorStop(0, 'rgba(29, 185, 84, 0.36)')
    rad.addColorStop(0.55, 'rgba(29, 185, 84, 0.12)')
    rad.addColorStop(1, 'rgba(7, 15, 10, 0)')
    ctx.fillStyle = rad
    ctx.fillRect(0, 0, W, H)

    // Outer subtle card border
    drawRoundedRect(ctx, 42, 42, W - 84, H - 84, 60)
    ctx.strokeStyle = 'rgba(110, 226, 148, 0.28)'
    ctx.lineWidth = 3
    ctx.stroke()

    // Top eyebrow pill
    ctx.font = '700 24px "Space Grotesk", system-ui, sans-serif'
    ctx.fillStyle = '#5CEB8B'
    ctx.textAlign = 'center'
    ctx.fillText('SCAN UNTUK MEMBUKA PLAYLIST', W / 2, 130)

    // Recipient title
    ctx.font = 'italic 600 68px "Cormorant Garamond", Georgia, serif'
    ctx.fillStyle = '#FFFFFF'
    ctx.fillText(`Untuk ${recipient.slice(0, 22)}`, W / 2, 212)

    ctx.font = '500 26px "Plus Jakarta Sans", system-ui, sans-serif'
    ctx.fillStyle = 'rgba(255,255,255,0.68)'
    ctx.fillText(`Dari ${sender.slice(0, 24)}`, W / 2, 258)

    // Decorative little hearts
    const miniHearts = [
      { x: 165, y: 400, s: 34, c: 'rgba(29,185,84,0.45)' },
      { x: 920, y: 410, s: 30, c: 'rgba(92,235,139,0.42)' },
      { x: 145, y: 800, s: 24, c: 'rgba(92,235,139,0.35)' },
      { x: 935, y: 780, s: 28, c: 'rgba(29,185,84,0.45)' },
    ]
    miniHearts.forEach((mh) => {
      traceHeartPath(ctx, mh.x, mh.y, mh.s)
      ctx.fillStyle = mh.c
      ctx.fill()
    })

    // Main White Heart Frame (generously sized so the entire real QR fits with quiet zone!)
    const heartSize = 760
    const heartTopY = 305
    ctx.save()
    ctx.shadowColor = 'rgba(29, 185, 84, 0.45)'
    ctx.shadowBlur = 55
    traceHeartPath(ctx, W / 2, heartTopY, heartSize)
    ctx.fillStyle = '#FFFFFF'
    ctx.fill()
    ctx.restore()

    // Crisp inner emerald heart outline
    traceHeartPath(ctx, W / 2, heartTopY, heartSize)
    ctx.strokeStyle = '#1DB954'
    ctx.lineWidth = 10
    ctx.stroke()

    // Generate REAL scannable QR code matrix with high error correction ('H')
    const qrData = QRCode.create(url, { errorCorrectionLevel: 'H' })
    const count = qrData.modules.size
    const qrArea = 416
    const moduleSize = qrArea / count
    const qrX = (W - qrArea) / 2
    const qrY = 472

    // Helper to detect 7x7 finder pattern corners so they stay super crisp for scanners
    const isFinder = (r, c) =>
      (r < 7 && c < 7) || (r < 7 && c >= count - 7) || (r >= count - 7 && c < 7)

    // Quiet zone white plate behind QR
    drawRoundedRect(ctx, qrX - 22, qrY - 22, qrArea + 44, qrArea + 44, 28)
    ctx.fillStyle = '#FFFFFF'
    ctx.fill()

    // Draw dark emerald-black modules (super high contrast >15:1 on white!)
    for (let r = 0; r < count; r += 1) {
      for (let c = 0; c < count; c += 1) {
        if (!qrData.modules.get(r, c)) continue
        const x = qrX + c * moduleSize
        const y = qrY + r * moduleSize
        // Leave tiny center safe spot (< 12% of QR width) for heart centerpiece
        const centerDist = Math.hypot(x + moduleSize / 2 - W / 2, y + moduleSize / 2 - (qrY + qrArea / 2))
        if (centerDist < 34) continue

        ctx.fillStyle = isFinder(r, c) ? '#07140C' : '#0D3B20'
        if (isFinder(r, c)) {
          ctx.fillRect(x, y, moduleSize + 0.4, moduleSize + 0.4)
        } else {
          drawRoundedRect(ctx, x + 0.4, y + 0.4, moduleSize - 0.6, moduleSize - 0.6, moduleSize * 0.34)
          ctx.fill()
        }
      }
    }

    // Center mini emerald heart emblem (safely inside ECC 'H' 30% tolerance!)
    ctx.beginPath()
    ctx.arc(W / 2, qrY + qrArea / 2, 34, 0, Math.PI * 2)
    ctx.fillStyle = '#FFFFFF'
    ctx.fill()
    traceHeartPath(ctx, W / 2, qrY + qrArea / 2 - 20, 42)
    ctx.fillStyle = '#1DB954'
    ctx.fill()

    // Footer text
    ctx.font = '700 32px "Space Grotesk", system-ui, sans-serif'
    ctx.fillStyle = '#FFFFFF'
    ctx.fillText(playlistTitle.slice(0, 28), W / 2, 1148)

    ctx.font = '500 23px "Plus Jakarta Sans", system-ui, sans-serif'
    ctx.fillStyle = '#5CEB8B'
    ctx.fillText('Ruang Tuang · Spotify Wrapped Edition', W / 2, 1196)

    const hashMatch = url.match(/#k=([a-zA-Z0-9_-]+)/)
    if (hashMatch) {
      ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif'
      ctx.fillStyle = 'rgba(255,255,255,0.48)'
      ctx.fillText(`Kode: #${hashMatch[1]}`, W / 2, 1236)
    }

    setReady(true)
  }, [url, recipient, sender, playlistTitle])

  const handleDownload = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const safeName = (recipient || 'pasangan').toLowerCase().replace(/[^a-z0-9]+/g, '-')
    const link = document.createElement('a')
    link.download = `qr-love-${safeName}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className={`overflow-hidden rounded-3xl border border-[#1DB954]/30 bg-[#070F0A] shadow-glass ${
          compact ? 'w-48' : 'w-full max-w-[270px]'
        }`}
      >
        <canvas
          ref={canvasRef}
          aria-label={`QR Code berbentuk love untuk ${recipient}`}
          className="block h-auto w-full"
        />
      </div>

      {ready && (
        <button
          type="button"
          onClick={handleDownload}
          className="focus-brand inline-flex items-center gap-2 rounded-full bg-[#1DB954] px-5 py-2.5 font-display text-xs font-bold uppercase tracking-[0.08em] text-[#07110A] transition-colors hover:bg-[#1ED760]"
        >
          <Download size={14} />
          Download QR Love (PNG)
        </button>
      )}
      <p className="inline-flex items-center gap-1 text-[11px] text-white/55">
        <Heart size={11} className="text-[#1ED760]" fill="currentColor" />
        Arahkan kamera HP ke QR untuk langsung membuka kartu
      </p>
    </div>
  )
}
