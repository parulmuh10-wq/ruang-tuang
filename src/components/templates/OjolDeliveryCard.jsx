import React, { useState, useEffect, useRef } from 'react'
import {
  ArrowLeft,
  Bike,
  Camera,
  CheckCheck,
  MapPin,
  MessageCircle,
  Music2,
  PackageCheck,
  Pause,
  Play,
  Send,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { audioEngine } from '../../utils/audioEngine'

function cleanWhatsAppDigits(raw = '') {
  const digits = String(raw || '').replace(/[^0-9]/g, '')
  if (!digits) return ''
  if (digits.startsWith('0')) return `62${digits.slice(1)}`
  return digits
}

function CourierBadge({ size = 'md' }) {
  const dim = size === 'sm' ? 'size-10' : 'size-14'
  return (
    <div
      className={`${dim} relative flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#00AA13] to-[#007B0E] text-white shadow-md ring-2 ring-[#A6F0AE]`}
    >
      <Bike size={size === 'sm' ? 20 : 26} />
      <span className="absolute -bottom-1 -right-1 flex size-5 items-center justify-center rounded-full bg-[#FFB800] text-[10px] font-black text-[#1B1400] shadow">
        ★
      </span>
    </div>
  )
}

export default function OjolDeliveryCard({
  data,
  compact = false,
  fullApp = false,
  onExit,
  isShareLink = false,
}) {
  const extra = data.extra || {}
  const driverName = extra.driverName || 'Bang Jek'
  const driverPlate = extra.driverPlate || 'B 2026 LUV'
  const chat1 =
    extra.driverChat1 ||
    'Permisi Kak, saya udah di depan rumah nih 👋 Bawa titipan amplop undangan resmi!'
  const chat2 =
    extra.driverChat2 ||
    'Kata pengirimnya wajib banget dibuka sekarang, nggak boleh telat datang ya Kak 🛵💌'
  const deliveryFeeNote = extra.deliveryFeeNote || 'Gratis Ongkir · Dibayar Doa'
  const eventLocation = extra.eventLocation || data.dateLabel || 'Spesial · 2026'

  const [opened, setOpened] = useState(!fullApp)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [audioMsg, setAudioMsg] = useState('')
  const [ratedDriver, setRatedDriver] = useState(false)
  const [rsvpText, setRsvpText] = useState('')
  const [rsvpSent, setRsvpSent] = useState(false)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      audioEngine.stop()
    }
  }, [])

  useEffect(() => {
    if (!fullApp) setOpened(true)
  }, [fullApp])

  const audioUrl = (data.customMusicUrl || '').trim()

  const handleToggleAudio = async () => {
    setAudioMsg('')
    if (isPlaying) {
      audioEngine.stop()
      setIsPlaying(false)
      return
    }
    const res = await audioEngine.play('custom', audioUrl)
    if (!mountedRef.current) return
    setIsPlaying(res.ok)
    if (!res.ok) {
      setAudioMsg(res.error || 'Unggah file MP3/audio di Studio untuk memutar musik latar.')
    }
  }

  const handleAcceptPackage = async () => {
    setOpened(true)
    if (audioUrl) {
      const res = await audioEngine.play('custom', audioUrl)
      if (mountedRef.current) setIsPlaying(res.ok)
    }
  }

  const toggleMute = () => {
    const next = !isMuted
    setIsMuted(next)
    audioEngine.setMuted(next)
  }

  const waDigits = cleanWhatsAppDigits(extra.whatsappNumber)
  const waSummary = [
    `Halo ${data.sender || 'kak'}! Paket undangan/ucapan via *${driverName}* udah aku terima 🛵💚`,
    `• Judul: ${data.title || 'Undangan Spesial'}`,
    ratedDriver ? `• Rating Driver: ⭐⭐⭐⭐⭐ (5/5!)` : null,
    rsvpText.trim() ? `• Balasan / Konfirmasi: "${rsvpText.trim()}"` : null,
  ]
    .filter(Boolean)
    .join('\n')

  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(waSummary)}`
    : `https://wa.me/?text=${encodeURIComponent(waSummary)}`

  const QUICK_RSVP = [
    'Siap hadir! Makasih undangannya 💚',
    'Kocak banget lewat Gojek segala 😂🛵',
    'Selamat ya! Doa terbaik selalu 🙏',
  ]

  // FULLSCREEN ORDER ARRIVED GATE
  if (fullApp && !opened) {
    return (
      <div className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden bg-gradient-to-b from-[#008A10] via-[#00AA13] to-[#F3F8F4] px-5 py-12 text-[#112416]">
        {onExit && (
          <button
            type="button"
            onClick={() => {
              audioEngine.stop()
              onExit()
            }}
            className="focus-brand absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/25 px-4 py-2 text-xs font-bold text-white backdrop-blur-md hover:bg-black/40"
          >
            <ArrowLeft size={14} />
            {isShareLink ? 'tertaut' : 'Kembali'}
          </button>
        )}

        <div className="w-full max-w-md rounded-3xl border border-[#DCE8DE] bg-white p-7 shadow-2xl sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#E8F8EA] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.1em] text-[#00880F]">
            <span className="size-2 animate-pulse rounded-full bg-[#00AA13]" />
            Driver Sudah di Depan Pagar
          </div>

          <div className="mt-5 flex items-center gap-4">
            <CourierBadge />
            <div className="min-w-0">
              <p className="font-display text-lg font-extrabold text-[#112416]">{driverName}</p>
              <p className="text-xs font-medium text-[#526957]">
                {driverPlate} · Mitra Bintang 5 (5.0)
              </p>
            </div>
          </div>

          <h1 className="mt-5 font-display text-2xl font-extrabold leading-tight text-[#112416] sm:text-3xl">
            Halo Kak <span className="text-[#00880F]">{data.recipient || 'Kamu'}</span>! Ada Paket
            Spesial Nih
          </h1>

          <div className="mt-4 rounded-2xl rounded-tl-sm border border-[#DCEADF] bg-[#F4FBF5] p-3.5 text-left text-xs leading-relaxed text-[#223C27] sm:text-sm">
            “{chat1}”
          </div>

          <p className="mt-3 text-xs text-[#5B7060]">
            Pengirim: <strong className="text-[#112416]">{data.sender || 'Seseorang'}</strong> ·{' '}
            {deliveryFeeNote}
          </p>

          <button
            type="button"
            onClick={handleAcceptPackage}
            className="focus-brand mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#00AA13] px-6 py-4 font-display text-xs font-extrabold uppercase tracking-[0.08em] text-white shadow-lg transition-transform hover:scale-[1.02] hover:bg-[#008F10]"
          >
            <PackageCheck size={17} />
            Terima Paket &amp; Buka Undangan
          </button>
        </div>
      </div>
    )
  }

  // MAIN INTERACTIVE GOJEK PARCEL SCREEN
  return (
    <div
      className={`bg-[#F3F6F3] text-[#112416] ${
        fullApp ? 'min-h-[100dvh] pb-12' : 'overflow-hidden rounded-2xl pb-5'
      }`}
    >
      {/* Top Gojek Green Delivery Banner */}
      <div className="bg-gradient-to-r from-[#007D0E] via-[#00AA13] to-[#14BA27] px-4 pb-6 pt-4 text-white sm:px-6">
        <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {onExit && fullApp && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.stop()
                  onExit()
                }}
                className="focus-brand inline-flex items-center gap-1 rounded-full bg-black/20 px-3 py-1 text-xs font-bold text-white hover:bg-black/35"
              >
                <ArrowLeft size={13} />
                Keluar
              </button>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em] text-white">
              <PackageCheck size={12} />
              GoSend Spesial · Selesai Diantar
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleAudio}
              className="focus-brand inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-[#007D0E] shadow-xs hover:bg-[#E8F8EA]"
            >
              <Music2 size={12} />
              {isPlaying ? <Pause size={11} /> : <Play size={11} />}
              <span className="max-w-[110px] truncate">
                {isPlaying ? 'Jeda Lagu' : data.customMusicName || 'Putar Lagu'}
              </span>
            </button>
            {isPlaying && (
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Nyalakan suara' : 'Bisukan suara'}
                className="flex size-7 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30"
              >
                {isMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
              </button>
            )}
          </div>
        </div>

        {/* Route Visualization */}
        <div className="mx-auto mt-5 max-w-2xl rounded-2xl bg-white/15 p-3.5 backdrop-blur-xs">
          <div className="flex items-center justify-between gap-2 text-xs font-bold">
            <span className="inline-flex max-w-[40%] items-center gap-1 truncate">
              <MapPin size={13} className="shrink-0 text-[#FFF099]" />
              {data.sender || 'Pengirim'}
            </span>
            <span className="text-[10px] font-semibold text-white/85">{deliveryFeeNote}</span>
            <span className="inline-flex max-w-[40%] items-center gap-1 truncate text-right">
              {data.recipient || 'Penerima'}
            </span>
          </div>
          <div className="relative mt-2.5 flex items-center">
            <span className="size-2.5 shrink-0 rounded-full bg-[#FFF099]" />
            <div className="mx-1.5 h-1 flex-1 rounded-full bg-white/30">
              <div className="h-full w-full rounded-full bg-white" />
            </div>
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white text-[#008A10] shadow">
              <Bike size={14} />
            </span>
          </div>
        </div>
      </div>

      {/* Main Content Stack */}
      <div className={`mx-auto max-w-2xl space-y-4 px-4 sm:px-6 ${compact ? '-mt-3' : '-mt-3.5'}`}>
        {audioMsg && (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-center text-xs font-medium text-red-700">
            {audioMsg}
          </p>
        )}

        {/* Driver Info + Chat Bubbles Card */}
        <div className="rounded-2xl border border-[#E0EAE1] bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-center justify-between gap-3 border-b border-[#EDF2EE] pb-3.5">
            <div className="flex items-center gap-3">
              <CourierBadge size="sm" />
              <div>
                <p className="font-display text-sm font-extrabold text-[#112416]">
                  {driverName}{' '}
                  <span className="text-xs font-semibold text-[#607565]">· {driverPlate}</span>
                </p>
                <p className="text-[11px] font-medium text-[#008A10]">
                  Mitra Pengantar Paket &amp; Undangan
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setRatedDriver(true)}
              className={`focus-brand inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold transition-all ${
                ratedDriver
                  ? 'bg-[#FFF7DC] text-[#A16D00] ring-1 ring-[#F4CD5C]'
                  : 'bg-[#E9F7EB] text-[#00880F] hover:bg-[#00AA13] hover:text-white'
              }`}
            >
              <Star
                size={12}
                fill={ratedDriver ? '#F5A623' : 'none'}
                className={ratedDriver ? 'text-[#F5A623]' : ''}
              />
              {ratedDriver ? 'Bintang 5 Diterima!' : 'Kasih Bintang 5'}
            </button>
          </div>

          {/* Chat Thread */}
          <div className="mt-3.5 space-y-2.5 text-xs sm:text-sm">
            <div className="max-w-[88%] rounded-2xl rounded-tl-sm bg-[#F2F7F3] px-3.5 py-2.5 text-[#1B3320]">
              <p>{chat1}</p>
              <span className="mt-1 block text-[10px] text-[#728777]">{driverName} · Baru saja</span>
            </div>

            <div className="max-w-[88%] rounded-2xl rounded-tl-sm bg-[#F2F7F3] px-3.5 py-2.5 text-[#1B3320]">
              <p>{chat2}</p>
              <span className="mt-1 inline-flex items-center gap-1 text-[10px] text-[#728777]">
                {driverName} · <CheckCheck size={12} className="text-[#00AA13]" /> Dibaca
              </span>
            </div>

            {ratedDriver && (
              <>
                <div className="ml-auto max-w-[82%] rounded-2xl rounded-tr-sm bg-[#00AA13] px-3.5 py-2 text-white">
                  <p>Makasih {driverName}! Paket udah diterima dengan selamat, kasih bintang 5 ⭐⭐⭐⭐⭐</p>
                </div>
                <div className="max-w-[88%] rounded-2xl rounded-tl-sm border border-[#CCEAD0] bg-[#EDF9EF] px-3.5 py-2.5 text-[#134D1A]">
                  <p>
                    Sama-sama Kak {data.recipient || 'baik'}! Semoga acaranya lancar &amp; bahagia
                    terus bersama orang-orang tersayang 🙏🛵💚
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Bukti Foto Pengiriman & Kartu Undangan Utama */}
        <article className="overflow-hidden rounded-2xl border border-[#E0EAE1] bg-white shadow-sm">
          {data.photoUrl && (
            <div className="border-b border-[#EDF2EE] bg-[#FAFDFB] p-4">
              <div className="mb-2 flex items-center justify-between text-[11px] font-bold text-[#526957]">
                <span className="inline-flex items-center gap-1.5">
                  <Camera size={13} className="text-[#00AA13]" />
                  Foto Bukti Pengiriman Paket
                </span>
                <span className="text-[10px] text-[#758A7A]">
                  Diterima: {data.recipient || 'Penerima'}
                </span>
              </div>
              <div className="overflow-hidden rounded-xl border border-[#DCE8DE]">
                <img
                  src={data.photoUrl}
                  alt={data.photoCaption || data.title || 'Bukti paket'}
                  className={`w-full object-cover ${
                    compact ? 'aspect-[4/3]' : 'aspect-[16/9]'
                  }`}
                />
              </div>
              {data.photoCaption && (
                <p className="mt-2 text-center text-xs font-medium italic text-[#5B7060]">
                  {data.photoCaption}
                </p>
              )}
            </div>
          )}

          {/* Inside Envelope Content */}
          <div className={compact ? 'p-4 sm:p-5' : 'p-6 sm:p-8'}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-[#E9F7EB] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#00880F]">
                Isi Amplop Titipan
              </span>
              <span className="text-xs font-semibold text-[#5E7363]">{eventLocation}</span>
            </div>

            <h2
              className={`mt-3 font-editorial font-bold italic text-[#112416] ${
                compact ? 'text-2xl' : 'text-3xl sm:text-4xl'
              }`}
            >
              {data.title || 'Undangan Spesial Untukmu'}
            </h2>

            {data.coverNote && (
              <p className="mt-2 text-xs font-medium text-[#526957] sm:text-sm">
                “{data.coverNote}”
              </p>
            )}

            <div className="my-4 h-px bg-[#EAF1EC]" />

            <div className="space-y-3 whitespace-pre-line text-xs leading-relaxed text-[#253B29] sm:text-sm">
              {data.message || 'Tuliskan isi undangan atau pesan hangatmu di sini.'}
            </div>

            {data.closingQuote && (
              <blockquote className="mt-5 rounded-xl border border-[#DCEADF] bg-[#F5FBF6] px-4 py-3 text-center font-editorial text-sm font-semibold italic text-[#195322] sm:text-base">
                “{data.closingQuote}”
              </blockquote>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#EAF1EC] pt-3.5 text-xs text-[#5E7363]">
              <span>
                Dari <strong className="text-[#112416]">{data.sender || 'Aku'}</strong> · Untuk{' '}
                <strong className="text-[#112416]">{data.recipient || 'Kamu'}</strong>
              </span>
              <span>tertaut × GoSend Story</span>
            </div>
          </div>
        </article>

        {/* Konfirmasi Penerima / Kirim ke WhatsApp Pengirim */}
        <div className="rounded-2xl border border-[#E0EAE1] bg-white p-4 shadow-sm sm:p-5">
          <p className="font-display text-xs font-extrabold uppercase tracking-[0.08em] text-[#112416]">
            Kirim Balasan / Konfirmasi Kehadiran
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {QUICK_RSVP.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setRsvpText(chip)}
                className="rounded-full border border-[#DCE8DE] bg-[#F5FBF6] px-2.5 py-1 text-[11px] font-semibold text-[#184B1F] hover:border-[#00AA13] hover:bg-[#E7F7E9]"
              >
                {chip}
              </button>
            ))}
          </div>

          <textarea
            rows={2}
            maxLength={300}
            value={rsvpText}
            onChange={(e) => setRsvpText(e.target.value)}
            placeholder="Tulis balasan atau konfirmasi kehadiran ke pengirim..."
            className="mt-2.5 w-full resize-none rounded-xl border border-[#DCE8DE] bg-[#FAFDFB] p-2.5 text-xs text-[#112416] placeholder:text-[#7D9181] focus:border-[#00AA13] focus:outline-none"
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            {rsvpSent && (
              <span className="text-[11px] font-semibold text-[#00880F]">
                Membuka WhatsApp untuk mengirim konfirmasi...
              </span>
            )}
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setRsvpSent(true)}
              className="focus-brand ml-auto inline-flex items-center gap-1.5 rounded-full bg-[#00AA13] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#008F10]"
            >
              <MessageCircle size={13} />
              Kirim ke WA Pengirim
              <Send size={12} />
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
