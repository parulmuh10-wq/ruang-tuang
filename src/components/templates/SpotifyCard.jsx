import React, { useState, useEffect, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sparkles,
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Heart,
  Volume2,
  VolumeX,
  Check,
  Gift,
  Trash2,
  ArrowLeft,
  Disc3,
  Clock3,
  Music2,
} from 'lucide-react'
import { audioEngine } from '../../utils/audioEngine'
import { MUSIC_TRACKS } from '../../data/templates'
import ReplySummaryCard from '../ReplySummaryCard'

const DEFAULT_FALLBACK_TRACKS = [
  {
    id: 't1',
    title: 'Ucapan Utama',
    durationSec: 48,
    cover: './images/tpl-anniversary.jpg',
    musicId: 'custom',
    ambientFrom: '#1d523d',
    ambientMid: '#132920',
    lyricsBg: '#1b5e43',
    lyrics: '',
  },
]

const QUICK_REPLIES = [
  { label: 'Makasih banyak!', text: 'Makasih banyak ya, aku seneng banget bacanya!' },
  { label: 'Request kopi/matcha', text: 'Weekend ini jadi ngopi/matcha bareng ya' },
  { label: 'Ayo movie night', text: 'Malam ini movie night yuk, aku yang pilih film!' },
]

const WRAPPED_SLIDES = [
  { id: 'opening', label: 'Intro' },
  { id: 'days', label: 'Waktu' },
  { id: 'soundtrack', label: 'Soundtrack' },
  { id: 'top4', label: 'Top 4' },
  { id: 'aura', label: 'Aura' },
  { id: 'summary', label: 'Klaim & Balasan' },
]

const CONFETTI_COLORS = ['#1ED760', '#D9FB54', '#A855F7', '#FFFFFF', '#38BDF8']

function formatTime(sec) {
  const safe = Math.max(0, Math.floor(sec))
  const m = Math.floor(safe / 60)
  const s = safe % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

function normalizeWaPhone(raw = '') {
  const digits = String(raw).replace(/[^0-9]/g, '')
  if (!digits || digits === '6281234567890') return ''
  if (digits.startsWith('0')) return `62${digits.slice(1)}`
  return digits
}

function calcSinceStats(sinceDate) {
  const fallback = { days: 365, months: 12, hours: 8760, label: 'Sejak hari pertama kita' }
  if (!sinceDate) return fallback
  const parts = sinceDate.split('-')
  if (parts.length !== 3) return fallback
  const start = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
  if (Number.isNaN(start.getTime())) return fallback
  const diffMs = Math.max(86400000, Date.now() - start.getTime())
  const days = Math.floor(diffMs / 86400000)
  const months = Math.max(1, Math.floor(days / 30.44))
  const hours = days * 24
  const formatted = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(start)
  return { days, months, hours, label: `Sejak ${formatted}` }
}

function EqBars({ playing, color = '#1ED760', className = '' }) {
  return (
    <span className={`inline-flex h-3.5 items-end gap-[2px] ${className}`} aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className={`w-[2.5px] rounded-full ${playing ? 'eq-bar h-full' : 'h-1 opacity-55'}`}
          style={{ backgroundColor: color, animationDelay: `${i * 0.14}s` }}
        />
      ))}
    </span>
  )
}

export default function SpotifyCard({
  data,
  compact = false,
  fullApp = false,
  onExit,
  isShareLink = false,
}) {
  const extra = data.extra || {}

  const tracks = useMemo(() => {
    if (Array.isArray(extra.tracks) && extra.tracks.length > 0) {
      return extra.tracks.map((tr, idx) => ({
        ...tr,
        cover: tr.cover || (idx === 0 ? data.photoUrl : '') || './images/tpl-anniversary.jpg',
        lyrics: tr.lyrics ?? (idx === 0 ? data.message : ''),
        durationSec: Number(tr.durationSec) > 10 ? Number(tr.durationSec) : 48,
      }))
    }
    return [
      {
        ...DEFAULT_FALLBACK_TRACKS[0],
        title: data.title || 'Ucapan Utama',
        cover: data.photoUrl || './images/tpl-anniversary.jpg',
        musicId: data.musicId || 'custom',
        lyrics: data.message || '',
      },
    ]
  }, [extra.tracks, data.title, data.photoUrl, data.musicId, data.message])

  const vouchers = useMemo(
    () => (Array.isArray(extra.vouchers) && extra.vouchers.length > 0 ? extra.vouchers : []),
    [extra.vouchers]
  )

  const [slideIndex, setSlideIndex] = useState(0)
  const [showIntro, setShowIntro] = useState(Boolean(fullApp))
  const [trackIndex, setTrackIndex] = useState(0)
  const [expandedTopIdx, setExpandedTopIdx] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [likedIds, setLikedIds] = useState([])

  const storageSuffix = data.slug ? `_${data.slug}` : ''
  const replyStorageKey = `rt_spotify_replies${storageSuffix}`
  const claimStorageKey = data.slug ? `rt_spotify_claims_${data.slug}` : ''

  const [claimedMap, setClaimedMap] = useState(() => {
    if (!claimStorageKey) return {}
    try {
      const raw = localStorage.getItem(claimStorageKey)
      return raw ? JSON.parse(raw) : {}
    } catch {
      return {}
    }
  })

  const [confettiPieces, setConfettiPieces] = useState([])
  const [toast, setToast] = useState(null)
  const [audioError, setAudioError] = useState('')
  const [replyText, setReplyText] = useState('')
  const [savedReplies, setSavedReplies] = useState(() => {
    try {
      const raw = localStorage.getItem(replyStorageKey)
      return raw ? JSON.parse(raw) : []
    } catch {
      return []
    }
  })

  const mountedRef = useRef(true)
  const toastTimerRef = useRef(null)
  const voucherBoxRef = useRef(null)
  const safeIdx = trackIndex < tracks.length ? trackIndex : 0
  const activeTrack = tracks[safeIdx] || tracks[0]
  const duration = activeTrack.durationSec || 48

  const lyricLines = useMemo(
    () =>
      (activeTrack.lyrics || '')
        .split(/\n+/)
        .map((l) => l.trim())
        .filter(Boolean),
    [activeTrack.lyrics]
  )

  const activeLineIdx = useMemo(() => {
    if (lyricLines.length === 0) return -1
    const ratio = Math.min(0.999, Math.max(0, elapsed / Math.max(1, duration)))
    return Math.floor(ratio * lyricLines.length)
  }, [elapsed, duration, lyricLines.length])

  const sinceStats = useMemo(
    () => calcSinceStats(extra.sinceDate || data.date),
    [extra.sinceDate, data.date]
  )

  const showToast = (msg, undoAction = null) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    setToast({ msg, undoAction })
    toastTimerRef.current = setTimeout(() => setToast(null), 4000)
  }

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
      audioEngine.stop()
    }
  }, [])

  // Keyboard slide navigation in fullApp
  useEffect(() => {
    if (!fullApp || showIntro) return undefined
    const onKey = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase()
      if (tag === 'textarea' || tag === 'input') return
      if (e.key === 'ArrowRight') {
        setSlideIndex((prev) => Math.min(WRAPPED_SLIDES.length - 1, prev + 1))
      } else if (e.key === 'ArrowLeft') {
        setSlideIndex((prev) => Math.max(0, prev - 1))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [fullApp, showIntro])

  const resolveAudioSource = (track) => {
    const trMusicId = track?.musicId || data.musicId || 'custom'
    const candidateUrl = (track?.customAudioUrl || data.customMusicUrl || '').trim()
    if (trMusicId === 'custom' || candidateUrl) {
      return {
        musicId: 'custom',
        customUrl: candidateUrl,
      }
    }
    return { musicId: trMusicId, customUrl: '' }
  }

  const playTrackAt = async (index, showMissingError = true) => {
    const target = tracks[index] || tracks[0]
    setTrackIndex(index)
    setElapsed(0)
    setAudioError('')
    const { musicId, customUrl } = resolveAudioSource(target)
    const res = await audioEngine.play(musicId, customUrl)
    if (!mountedRef.current) return
    setIsPlaying(res.ok)
    if (!res.ok && showMissingError) {
      setAudioError(res.error || 'Audio tidak dapat diputar.')
    }
  }

  useEffect(() => {
    if (!isPlaying) return undefined
    const timer = setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= duration) {
          if (safeIdx + 1 < tracks.length) {
            playTrackAt(safeIdx + 1, false)
            return 0
          }
          playTrackAt(0, false)
          return 0
        }
        return prev + 1
      })
    }, 1000)
    return () => clearInterval(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, duration, safeIdx, tracks.length])

  const togglePlayPause = async () => {
    setAudioError('')
    if (isPlaying) {
      audioEngine.stop()
      setIsPlaying(false)
      return
    }
    const { musicId, customUrl } = resolveAudioSource(activeTrack)
    const res = await audioEngine.play(musicId, customUrl)
    if (!mountedRef.current) return
    setIsPlaying(res.ok)
    if (!res.ok) setAudioError(res.error || 'Unggah file MP3 terlebih dahulu di Studio.')
  }

  const toggleLike = (id) => {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const toggleMute = () => {
    const next = !isMuted
    setIsMuted(next)
    audioEngine.setMuted(next)
  }

  const handleJumpToLyric = (idx) => {
    if (lyricLines.length === 0) return
    setElapsed(Math.floor((idx / lyricLines.length) * duration))
  }

  const persistClaims = (nextMap) => {
    if (!claimStorageKey) return
    try {
      localStorage.setItem(claimStorageKey, JSON.stringify(nextMap))
    } catch {
      // ignore
    }
  }

  const handleClaimVoucher = (voucher) => {
    if (claimedMap[voucher.id]) return
    const dateShort = new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
    }).format(new Date())

    const nextMap = { ...claimedMap, [voucher.id]: dateShort }
    setClaimedMap(nextMap)
    persistClaims(nextMap)
    const burst = Array.from({ length: 18 }).map((_, i) => ({
      id: `${Date.now()}-${i}`,
      x: Math.round((Math.random() * 2 - 1) * 140),
      y: Math.round(-(50 + Math.random() * 110)),
      rot: Math.round(Math.random() * 480 - 240),
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    }))
    setConfettiPieces(burst)
    setTimeout(() => setConfettiPieces([]), 1200)

    showToast(`Voucher "${voucher.title}" masuk ke Kartu Balasan!`, () => {
      setClaimedMap((prev) => {
        const copy = { ...prev }
        delete copy[voucher.id]
        persistClaims(copy)
        return copy
      })
      setToast(null)
    })
  }

  const saveReplyEntry = (text) => {
    const clean = text.trim()
    if (!clean) return false
    if (savedReplies[0]?.text === clean) return true
    const entry = {
      id: Date.now().toString(36),
      text: clean,
      time: new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date()),
    }
    const updated = [entry, ...savedReplies].slice(0, 10)
    setSavedReplies(updated)
    try {
      localStorage.setItem(replyStorageKey, JSON.stringify(updated))
    } catch {
      // ignore
    }
    return true
  }

  const handleDeleteReply = (id) => {
    const updated = savedReplies.filter((item) => item.id !== id)
    setSavedReplies(updated)
    try {
      localStorage.setItem(replyStorageKey, JSON.stringify(updated))
    } catch {
      // ignore
    }
  }

  const progressPct = Math.min(100, Math.max(0, (elapsed / Math.max(1, duration)) * 100))
  const claimedVouchers = useMemo(
    () =>
      vouchers
        .filter((v) => claimedMap[v.id])
        .map((v) => ({
          ...v,
          claimedDate: claimedMap[v.id],
        })),
    [vouchers, claimedMap]
  )
  const claimedCount = claimedVouchers.length
  const resolvedActiveAudio = resolveAudioSource(activeTrack)
  const activeMusicTrack = MUSIC_TRACKS.find((m) => m.id === resolvedActiveAudio.musicId)
  const activeAudioLabel =
    resolvedActiveAudio.musicId === 'custom'
      ? activeTrack.customAudioName ||
        data.customMusicName ||
        (resolvedActiveAudio.customUrl ? 'Lagu Pilihanmu' : 'Belum ada MP3')
      : activeMusicTrack?.name || 'Lagu Pilihanmu'

  const waTarget = normalizeWaPhone(extra.whatsappNumber)
  const activeReply = replyText.trim()
  const waLines = [
    `Hai ${data.sender || ''}! Aku baru buka Wrapped "${extra.playlistTitle || 'Our Story'}".`,
  ]
  if (activeReply) {
    waLines.push('', 'Balasanku:', activeReply)
  }
  if (claimedVouchers.length > 0) {
    waLines.push(
      '',
      `Voucher Kencan yang Kuklaim (${claimedVouchers.length}/${vouchers.length}):`,
      ...claimedVouchers.map(
        (vc) => `- ${vc.tag ? `[${vc.tag}] ` : ''}${vc.title} (Diklaim ${vc.claimedDate})`
      )
    )
  }
  if (!activeReply && claimedVouchers.length === 0) {
    waLines.push('Suka banget sama Wrapped-nya!')
  }
  const waHref = `https://wa.me/${waTarget}?text=${encodeURIComponent(waLines.join('\n'))}`

  // Slide backdrop visual presets matching Spotify Wrapped signature aesthetic
  const slideBgStyles = [
    // Slide 0: Opening Wrap (Charcoal + Emerald/Lime diagonal glow)
    {
      backgroundColor: '#101412',
      backgroundImage:
        'radial-gradient(80% 55% at 88% 12%, rgba(30, 215, 96, 0.38), transparent 65%), radial-gradient(60% 45% at 10% 88%, rgba(217, 251, 84, 0.2), transparent 60%)',
      isLight: false,
    },
    // Slide 1: Time Together (Wrapped Electric Lime-Emerald!)
    {
      backgroundColor: '#D9FB54',
      backgroundImage:
        'linear-gradient(155deg, #D9FB54 0%, #72F27C 52%, #1ED760 100%)',
      isLight: true,
    },
    // Slide 2: Top Sound & Lyrics (Deep Violet-Indigo Wrapped!)
    {
      backgroundColor: '#2E1065',
      backgroundImage:
        'radial-gradient(75% 50% at 85% 15%, rgba(168, 85, 247, 0.55), transparent 68%), linear-gradient(165deg, #4C1D95 0%, #1E1B4B 55%, #121212 100%)',
      isLight: false,
    },
    // Slide 3: Top 4 Moments (Wrapped Bold Warm Ivory Poster!)
    {
      backgroundColor: '#F5F3EA',
      backgroundImage:
        'radial-gradient(70% 45% at 95% 5%, rgba(29, 185, 84, 0.16), transparent 60%)',
      isLight: true,
    },
    // Slide 4: Vibe & Audio Aura (Glowing Teal/Emerald/Violet Aura!)
    {
      backgroundColor: '#0D1318',
      backgroundImage:
        'radial-gradient(60% 45% at 22% 24%, rgba(30, 215, 96, 0.42), transparent 62%), radial-gradient(65% 50% at 80% 70%, rgba(168, 85, 247, 0.42), transparent 65%)',
      isLight: false,
    },
    // Slide 5: Summary Poster, Vouchers & Reply Card
    {
      backgroundColor: '#0E1310',
      backgroundImage:
        'radial-gradient(70% 45% at 80% 0%, rgba(30, 215, 96, 0.28), transparent 60%), linear-gradient(180deg, #102418 0%, #121212 45%)',
      isLight: false,
    },
  ]

  const curStyle = slideBgStyles[slideIndex] || slideBgStyles[0]
  const isLightSlide = curStyle.isLight

  const handleStartFromIntro = async (startSlide = 0) => {
    setShowIntro(false)
    setSlideIndex(startSlide)
    // Silently start uploaded MP3 if available without triggering error toast if empty
    await playTrackAt(0, false)
  }

  const goNextSlide = () => {
    setSlideIndex((prev) => Math.min(WRAPPED_SLIDES.length - 1, prev + 1))
  }

  const goPrevSlide = () => {
    setSlideIndex((prev) => Math.max(0, prev - 1))
  }

  return (
    <div
      className={`relative flex w-full flex-col overflow-hidden transition-colors duration-500 ${
        fullApp
          ? 'min-h-[100dvh]'
          : `${compact ? 'mx-auto h-[640px] max-w-[390px]' : 'h-[690px] w-full'} rounded-[2rem] border border-white/12 shadow-glass`
      }`}
      style={{
        backgroundColor: curStyle.backgroundColor,
        backgroundImage: curStyle.backgroundImage,
        color: isLightSlide ? '#0D1710' : '#FFFFFF',
      }}
    >
      {/* Wrapped Intro Opener (Recipient Fullscreen Mode) */}
      <AnimatePresence>
        {fullApp && showIntro && (
          <motion.div
            key="wrapped-intro-gate"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#0A0F0C] px-6 text-center text-white"
            style={{
              backgroundImage:
                'radial-gradient(65% 55% at 22% 18%, rgba(217, 251, 84, 0.25), transparent 55%), radial-gradient(65% 55% at 80% 78%, rgba(30, 215, 96, 0.35), transparent 60%)',
            }}
          >
            {/* Geometric Wrapped kinetic stripes */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              <div className="absolute -right-24 top-12 h-64 w-64 rounded-full border-[24px] border-[#1ED760]/15" />
              <div className="absolute -left-20 bottom-16 h-52 w-52 rotate-12 rounded-3xl border-[18px] border-[#D9FB54]/15" />
            </div>

            {onExit && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.stop()
                  onExit()
                }}
                className="focus-brand absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 py-2 font-display text-[11px] font-semibold uppercase tracking-[0.08em] text-white/90 backdrop-blur-md hover:bg-white/20"
              >
                <ArrowLeft size={13} />
                {isShareLink ? 'Ruang Tuang' : 'Kembali'}
              </button>
            )}

            <div className="relative z-10 max-w-md space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#1ED760]/40 bg-[#1ED760]/15 px-4 py-1.5 font-display text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#D9FB54]">
                <Sparkles size={13} />
                {extra.introEyebrow || 'Special Wrapped • 2026'}
              </span>

              <h1 className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-white sm:text-5xl">
                {extra.introTitle || 'Happy Anniversary'},{' '}
                <span className="font-editorial italic font-semibold text-[#1ED760]">
                  {data.recipient || 'Kamu'}
                </span>
              </h1>

              <p className="text-sm leading-relaxed text-white/80 sm:text-base">
                {extra.introSubtitle || 'Sudah siap lihat rangkuman Wrapped & kisah spesial kita?'}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-white">
                  {sinceStats.days.toLocaleString('id-ID')} Hari Bareng
                </span>
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-white">
                  Top {tracks.length} Momen
                </span>
                {vouchers.length > 0 && (
                  <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-white">
                    {vouchers.length} Hadiah Voucher
                  </span>
                )}
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => handleStartFromIntro(0)}
                  className="focus-brand inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#1ED760] px-7 py-4 font-display text-sm font-extrabold uppercase tracking-[0.06em] text-[#07140B] shadow-xl transition-transform hover:scale-[1.02] hover:bg-[#D9FB54] sm:w-auto"
                >
                  <Play size={16} fill="currentColor" />
                  Putar Wrapped Kita
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleStartFromIntro(WRAPPED_SLIDES.length - 1)}
                className="block w-full text-xs font-semibold text-white/65 underline underline-offset-4 hover:text-[#1ED760]"
              >
                Langsung ke klaim hadiah &amp; balasan →
              </button>

              <p className="text-[11px] text-white/50">
                Dari {data.sender || 'Seseorang'} · 6 Slide Story Interaktif
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Story Segmented Progress Bars + Floating Audio Pill */}
      <div
        className={`relative z-20 mx-auto w-full px-4 pt-3.5 ${
          fullApp ? 'max-w-2xl sm:px-6' : ''
        }`}
      >
        {/* 6 Story Progress Segments */}
        <div className="grid grid-cols-6 gap-1.5" role="tablist" aria-label="Slide Spotify Wrapped">
          {WRAPPED_SLIDES.map((sl, idx) => {
            const isPastOrCurrent = idx <= slideIndex
            return (
              <button
                key={sl.id}
                type="button"
                role="tab"
                aria-selected={idx === slideIndex}
                aria-label={`Slide ${idx + 1}: ${sl.label}`}
                onClick={() => setSlideIndex(idx)}
                className="group py-1 text-left focus:outline-none"
              >
                <div
                  className={`h-1.5 w-full rounded-full transition-all ${
                    idx === slideIndex
                      ? isLightSlide
                        ? 'bg-[#0D1710]'
                        : 'bg-[#1ED760]'
                      : isPastOrCurrent
                        ? isLightSlide
                          ? 'bg-[#0D1710]/65'
                          : 'bg-white/80'
                        : isLightSlide
                          ? 'bg-[#0D1710]/20 group-hover:bg-[#0D1710]/40'
                          : 'bg-white/25 group-hover:bg-white/45'
                  }`}
                />
              </button>
            )
          })}
        </div>

        {/* Mini Audio Bar & Exit */}
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div
            className={`flex min-w-0 items-center gap-2 rounded-full border px-2.5 py-1 text-[11px] backdrop-blur-md ${
              isLightSlide
                ? 'border-black/15 bg-black/10 text-[#0D1710]'
                : 'border-white/15 bg-black/35 text-white'
            }`}
          >
            <button
              type="button"
              onClick={togglePlayPause}
              aria-label={isPlaying ? 'Jeda musik' : 'Putar musik'}
              className={`flex size-6 shrink-0 items-center justify-center rounded-full ${
                isLightSlide ? 'bg-[#0D1710] text-[#D9FB54]' : 'bg-[#1ED760] text-[#07140B]'
              }`}
            >
              {isPlaying ? <Pause size={11} /> : <Play size={11} className="ml-0.5" />}
            </button>
            <span className="truncate font-semibold">{activeAudioLabel}</span>
            <EqBars playing={isPlaying} color={isLightSlide ? '#0D1710' : '#1ED760'} />
            {isPlaying && (
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Nyalakan suara' : 'Bisukan suara'}
                className="ml-0.5 opacity-75 hover:opacity-100"
              >
                {isMuted ? <VolumeX size={12} /> : <Volume2 size={12} />}
              </button>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span
              className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] ${
                isLightSlide ? 'bg-black/10 text-[#0D1710]' : 'bg-white/10 text-white/80'
              }`}
            >
              {slideIndex + 1}/{WRAPPED_SLIDES.length} · {WRAPPED_SLIDES[slideIndex].label}
            </span>

            {onExit && fullApp && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.stop()
                  onExit()
                }}
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-bold ${
                  isLightSlide
                    ? 'border-black/20 bg-white/60 text-[#0D1710]'
                    : 'border-white/20 bg-black/30 text-white'
                }`}
              >
                <ArrowLeft size={12} />
                Keluar
              </button>
            )}
          </div>
        </div>

        {audioError && (
          <p className="mt-2 rounded-xl border border-red-400/40 bg-red-950/80 px-3 py-1.5 text-[11px] text-red-100">
            {audioError}
          </p>
        )}
      </div>

      {/* Main Scrollable Slide Stage */}
      <div
        className={`spotify-scroll relative z-10 flex-1 overflow-y-auto px-4 py-4 sm:px-6 ${
          fullApp ? 'mx-auto w-full max-w-2xl' : ''
        }`}
      >
        <AnimatePresence mode="wait">
          {/* SLIDE 1: OPENING WRAP */}
          {slideIndex === 0 && (
            <motion.div
              key="wr-slide-0"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="flex min-h-full flex-col justify-between gap-5 py-2"
            >
              <div className="space-y-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1ED760]/20 px-3 py-1 font-display text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#D9FB54]">
                  <Sparkles size={12} />
                  {extra.introEyebrow || '2026 Wrapped'}
                </span>

                <h2 className="font-display text-3xl font-extrabold leading-[1.06] tracking-tight text-white sm:text-4xl">
                  {extra.playlistTitle || 'Our Story'}{' '}
                  <span className="text-[#1ED760]">Wrapped</span>
                </h2>

                <p className="text-xs font-semibold text-white/75 sm:text-sm">
                  Untuk {data.recipient || 'Kamu'} · Dari {data.sender || 'Aku'}
                </p>
              </div>

              {/* Tilted Wrapped Cover Card */}
              <div className="relative mx-auto w-full max-w-[240px] sm:max-w-[270px]">
                <div className="rotate-[-2deg] overflow-hidden rounded-3xl border-2 border-[#1ED760]/60 bg-[#181818] p-2.5 shadow-2xl">
                  <img
                    src={data.photoUrl || tracks[0].cover}
                    alt={extra.playlistTitle || 'Our Story'}
                    className="aspect-square w-full rounded-2xl object-cover"
                  />
                  <div className="mt-2.5 flex items-center justify-between px-1 pb-1">
                    <span className="font-display text-xs font-extrabold text-white">
                      {data.dateLabel || '2026'}
                    </span>
                    <span className="rounded-full bg-[#D9FB54] px-2.5 py-0.5 text-[10px] font-extrabold text-[#07140B]">
                      SPECIAL EDITION
                    </span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/12 bg-white/[0.06] p-4 backdrop-blur-md">
                <p className="text-xs leading-relaxed text-white/90 sm:text-sm">
                  {data.coverNote ||
                    'Setiap lagu dan pesan kecil di dalam Wrapped ini dibuat khusus untukmu.'}
                </p>
              </div>
            </motion.div>
          )}

          {/* SLIDE 2: TIME TOGETHER (Big Number Reveal on Lime-Emerald) */}
          {slideIndex === 1 && (
            <motion.div
              key="wr-slide-1"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="flex min-h-full flex-col justify-between gap-5 py-2 text-[#0D1710]"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0D1710] px-3 py-1 font-display text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#D9FB54]">
                  <Clock3 size={12} />
                  Waktu Kebersamaan Kita
                </span>

                <p className="mt-5 text-sm font-bold text-[#0D1710]/80">
                  Kita sudah melewati bersama...
                </p>

                <p className="mt-1 font-display text-5xl font-extrabold leading-none tracking-[-0.04em] tabular-nums text-[#0D1710] sm:text-6xl">
                  {sinceStats.days.toLocaleString('id-ID')}
                  <span className="ml-2 text-2xl font-extrabold uppercase sm:text-3xl">Hari</span>
                </p>

                <p className="mt-2 inline-block rounded-full bg-white/55 px-3 py-1 text-xs font-bold text-[#0D1710]">
                  {sinceStats.label}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-2xl bg-[#0D1710] p-3.5 text-white shadow-md">
                  <p className="font-display text-xl font-extrabold tabular-nums text-[#D9FB54] sm:text-2xl">
                    {sinceStats.months}
                  </p>
                  <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-white/75">
                    Bulan
                  </p>
                </div>
                <div className="rounded-2xl bg-[#0D1710] p-3.5 text-white shadow-md">
                  <p className="font-display text-xl font-extrabold tabular-nums text-[#1ED760] sm:text-2xl">
                    {sinceStats.hours.toLocaleString('id-ID')}
                  </p>
                  <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-white/75">
                    Jam
                  </p>
                </div>
                <div className="rounded-2xl bg-[#0D1710] p-3.5 text-white shadow-md">
                  <p className="font-display text-xl font-extrabold tabular-nums text-white sm:text-2xl">
                    {tracks.length}
                  </p>
                  <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-white/75">
                    Momen
                  </p>
                </div>
              </div>

              {data.closingQuote && (
                <div className="rounded-2xl bg-[#0D1710]/90 p-4 text-white shadow-lg">
                  <p className="font-editorial text-base italic leading-relaxed text-[#D9FB54] sm:text-lg">
                    “{data.closingQuote}”
                  </p>
                </div>
              )}
            </motion.div>
          )}

          {/* SLIDE 3: TOP SOUNDTRACK & SYNCED LYRICS */}
          {slideIndex === 2 && (
            <motion.div
              key="wr-slide-2"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="space-y-4 py-1 text-white"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1ED760]/20 px-3 py-1 font-display text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#1ED760]">
                  <Music2 size={12} />
                  Soundtrack &amp; Lirik
                </span>
                <div className="flex gap-1">
                  {tracks.map((tr, i) => (
                    <button
                      key={tr.id}
                      type="button"
                      onClick={() => playTrackAt(i, false)}
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        i === safeIdx
                          ? 'bg-[#1ED760] text-[#07140B]'
                          : 'bg-white/15 text-white/80 hover:bg-white/25'
                      }`}
                    >
                      #{i + 1}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3.5 rounded-2xl border border-white/15 bg-black/35 p-3.5">
                <img
                  src={activeTrack.cover}
                  alt={activeTrack.title}
                  className="size-16 shrink-0 rounded-xl object-cover shadow-md sm:size-20"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-display text-base font-extrabold text-white sm:text-lg">
                    {activeTrack.title}
                  </p>
                  <p className="truncate text-xs text-purple-200">{activeAudioLabel}</p>
                  <div className="mt-2.5 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/20">
                      <div
                        className="h-full rounded-full bg-[#1ED760]"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-semibold tabular-nums text-white/70">
                      {formatTime(elapsed)} / {formatTime(duration)}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={togglePlayPause}
                  aria-label={isPlaying ? 'Jeda lagu' : 'Putar lagu'}
                  className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#1ED760] text-[#07140B] shadow-lg transition-transform hover:scale-105"
                >
                  {isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
                </button>
              </div>

              {/* Bold Wrapped Lyric Box */}
              <div className="rounded-2xl border border-white/15 bg-black/40 p-4 sm:p-5">
                <p className="mb-2.5 text-[10px] font-extrabold uppercase tracking-[0.14em] text-purple-200">
                  Isi Pesan Track {safeIdx + 1} (Ketuk baris untuk loncat)
                </p>
                <div className="space-y-2.5">
                  {(lyricLines.length > 0 ? lyricLines : [data.message || '']).map((line, i) => {
                    const active = i === activeLineIdx
                    return (
                      <button
                        key={`${i}-${line.slice(0, 12)}`}
                        type="button"
                        onClick={() => handleJumpToLyric(i)}
                        className={`block w-full text-left font-display text-sm font-bold leading-snug transition-colors sm:text-base ${
                          active ? 'text-[#1ED760]' : 'text-white/85 hover:text-white'
                        }`}
                      >
                        {line}
                      </button>
                    )
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* SLIDE 4: TOP 4 MOMENTS (Warm Ivory Wrapped Chart) */}
          {slideIndex === 3 && (
            <motion.div
              key="wr-slide-3"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="space-y-3.5 py-1 text-[#0D1710]"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0D1710] px-3 py-1 font-display text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#D9FB54]">
                  <Disc3 size={12} />
                  Top {tracks.length} Momen Kita
                </span>
                <h3 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#0D1710] sm:text-3xl">
                  Daftar Lagu &amp; Cerita Favorit
                </h3>
              </div>

              <div className="space-y-2.5">
                {tracks.map((tr, idx) => {
                  const isLiked = likedIds.includes(tr.id)
                  const isExpanded = expandedTopIdx === idx
                  return (
                    <div
                      key={tr.id}
                      className={`overflow-hidden rounded-2xl border transition-all ${
                        isExpanded
                          ? 'border-[#1DB954] bg-white shadow-md'
                          : 'border-[#DDD8CA] bg-white/80 hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-3 p-3">
                        <span className="w-6 shrink-0 text-center font-display text-lg font-extrabold tabular-nums text-[#6D28D9]">
                          {idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setExpandedTopIdx(idx)
                            playTrackAt(idx, false)
                          }}
                          className="flex min-w-0 flex-1 items-center gap-3 text-left"
                        >
                          <img
                            src={tr.cover}
                            alt={tr.title}
                            className="size-11 shrink-0 rounded-xl object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-display text-sm font-extrabold text-[#0D1710]">
                              {tr.title}
                            </p>
                            <p className="truncate text-[11px] font-medium text-[#526056]">
                              {formatTime(tr.durationSec || 48)} ·{' '}
                              {tr.customAudioName || data.customMusicName || 'Lagu Pilihan'}
                            </p>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleLike(tr.id)}
                          aria-label={`Sukai ${tr.title}`}
                          className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
                            isLiked ? 'text-[#1DB954]' : 'text-[#7B887E] hover:text-[#0D1710]'
                          }`}
                        >
                          <Heart size={16} fill={isLiked ? 'currentColor' : 'none'} />
                        </button>
                      </div>
                      {isExpanded && tr.lyrics && (
                        <div className="border-t border-[#EEEAE0] bg-[#FAF9F4] px-4 py-2.5 text-xs leading-relaxed text-[#2C3A30]">
                          {tr.lyrics.split(/\n+/).slice(0, 3).join(' · ')}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* SLIDE 5: AUDIO & RELATIONSHIP AURA */}
          {slideIndex === 4 && (
            <motion.div
              key="wr-slide-4"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="flex min-h-full flex-col justify-between gap-4 py-1 text-white"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 font-display text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#D9FB54]">
                  <Sparkles size={12} />
                  Audio Aura Kita
                </span>
                <h3 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  Vibe Kebersamaan Kalian
                </h3>
              </div>

              {/* Dual Glowing Aura Rings */}
              <div className="relative mx-auto flex h-36 w-56 items-center justify-center">
                <div className="absolute left-3 size-32 rounded-full bg-[#1ED760]/75 blur-xl" />
                <div className="absolute right-3 size-32 rounded-full bg-[#A855F7]/75 blur-xl" />
                <div className="relative z-10 rounded-full border border-white/25 bg-black/45 px-5 py-2.5 text-center backdrop-blur-md">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#D9FB54]">
                    100% Tulus
                  </p>
                  <p className="font-display text-sm font-extrabold text-white">
                    {extra.playlistTitle || 'Our Story'}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#1ED760]">
                    Top Mood Kita
                  </p>
                  <p className="mt-1.5 font-display text-base font-bold text-white">
                    {extra.topMood || 'Tenang & Nyaman'}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#D9FB54]">
                    Top Activity
                  </p>
                  <p className="mt-1.5 font-display text-base font-bold text-white">
                    {extra.topActivity || 'Ngobrol Tengah Malam'}
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* SLIDE 6: VOUCHER KENCAN + WRAPPED SUMMARY SHARE CARD */}
          {slideIndex === 5 && (
            <motion.div
              key="wr-slide-5"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
              className="space-y-5 py-1 text-white"
            >
              {/* Confetti */}
              {confettiPieces.length > 0 && (
                <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden">
                  {confettiPieces.map((piece) => (
                    <motion.span
                      key={piece.id}
                      initial={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
                      animate={{
                        opacity: 0,
                        x: piece.x,
                        y: piece.y,
                        rotate: piece.rot,
                        scale: 0.6,
                      }}
                      transition={{ duration: 1.0, ease: 'easeOut' }}
                      className="absolute h-2.5 w-2.5 rounded-sm"
                      style={{ backgroundColor: piece.color }}
                    />
                  ))}
                </div>
              )}

              {/* Vouchers */}
              {vouchers.length > 0 && (
                <div ref={voucherBoxRef} className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="inline-flex items-center gap-1.5 font-display text-sm font-extrabold text-white">
                      <Gift size={15} className="text-[#1ED760]" />
                      Hadiah Voucher Kencan
                    </h4>
                    <span className="rounded-full bg-[#1DB954]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#1ED760] tabular-nums">
                      {claimedCount}/{vouchers.length} diklaim
                    </span>
                  </div>

                  <div className="space-y-2">
                    {vouchers.map((vc) => {
                      const claimedDate = claimedMap[vc.id]
                      return (
                        <div
                          key={vc.id}
                          className={`flex items-center justify-between gap-3 rounded-2xl border p-3 ${
                            claimedDate
                              ? 'border-[#1DB954]/50 bg-[#1DB954]/15'
                              : 'border-white/12 bg-white/[0.06]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#D9FB54]">
                              {vc.tag}
                              {claimedDate ? ` • Diklaim ${claimedDate}` : ''}
                            </p>
                            <p className="truncate font-display text-sm font-bold text-white">
                              {vc.title}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={Boolean(claimedDate)}
                            onClick={() => handleClaimVoucher(vc)}
                            className={`shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-extrabold ${
                              claimedDate
                                ? 'bg-[#1DB954]/25 text-[#1ED760]'
                                : 'bg-[#1ED760] text-[#07140B] hover:bg-[#D9FB54]'
                            }`}
                          >
                            {claimedDate ? (
                              <span className="inline-flex items-center gap-1">
                                <Check size={12} />
                                Diklaim
                              </span>
                            ) : (
                              'Klaim'
                            )}
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Shareable Wrapped Summary & Reply Card */}
              <div className="rounded-2xl border border-white/12 bg-[#161B18] p-4">
                <h4 className="font-display text-sm font-extrabold text-white">
                  Kirim Balasan &amp; Kartu Wrapped
                </h4>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {QUICK_REPLIES.map((chip) => (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => setReplyText(chip.text)}
                      className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-white/85 hover:border-[#1ED760] hover:text-[#1ED760]"
                    >
                      {chip.label}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={3}
                  maxLength={500}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Tulis balasan manis atau request jadwal kencan..."
                  className="mt-2.5 w-full resize-none rounded-xl border border-white/12 bg-black/45 p-2.5 text-xs text-white placeholder:text-white/40 focus:border-[#1ED760] focus:outline-none"
                />

                <div className="mt-3">
                  <ReplySummaryCard
                    sender={data.sender || 'Aku'}
                    recipient={data.recipient || 'Kamu'}
                    playlistTitle={extra.playlistTitle || 'Our Story'}
                    photoUrl={data.photoUrl || tracks[0]?.cover || './images/tpl-anniversary.jpg'}
                    replyText={replyText}
                    claimedVouchers={claimedVouchers}
                    totalVouchers={vouchers.length}
                    waHref={waHref}
                    waTarget={waTarget}
                    onBeforeSend={() => {
                      if (replyText.trim()) saveReplyEntry(replyText)
                    }}
                    onGoToVouchers={() =>
                      voucherBoxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                    }
                    onToast={(msg) => showToast(msg)}
                  />
                </div>

                {savedReplies.length > 0 && (
                  <div className="mt-3 space-y-1.5 border-t border-white/10 pt-3">
                    <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-white/55">
                      Balasan Tersimpan ({savedReplies.length})
                    </p>
                    {savedReplies.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start justify-between gap-2 rounded-xl bg-black/35 p-2 text-xs"
                      >
                        <div className="min-w-0">
                          <p className="text-white/90">{item.text}</p>
                          <p className="text-[10px] text-white/45">{item.time}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteReply(item.id)}
                          aria-label="Hapus balasan"
                          className="p-1 text-white/45 hover:text-red-300"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Wrapped Story Controls */}
      <div
        className={`relative z-20 border-t px-4 py-3 ${
          isLightSlide
            ? 'border-black/10 bg-black/5 text-[#0D1710]'
            : 'border-white/10 bg-black/35 text-white backdrop-blur-md'
        }`}
      >
        <div className={`mx-auto flex items-center justify-between gap-2 ${fullApp ? 'max-w-2xl' : ''}`}>
          <button
            type="button"
            disabled={slideIndex === 0}
            onClick={goPrevSlide}
            className={`inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-xs font-bold transition-opacity disabled:opacity-35 ${
              isLightSlide
                ? 'border border-black/20 bg-white/75 text-[#0D1710]'
                : 'border border-white/15 bg-white/10 text-white'
            }`}
          >
            <ChevronLeft size={14} />
            Kembali
          </button>

          <div className="flex items-center gap-1">
            {WRAPPED_SLIDES.map((sl, idx) => (
              <button
                key={sl.id}
                type="button"
                aria-label={`Ke slide ${sl.label}`}
                onClick={() => setSlideIndex(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === slideIndex
                    ? isLightSlide
                      ? 'w-5 bg-[#0D1710]'
                      : 'w-5 bg-[#1ED760]'
                    : isLightSlide
                      ? 'w-2 bg-[#0D1710]/30'
                      : 'w-2 bg-white/30'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            disabled={slideIndex === WRAPPED_SLIDES.length - 1}
            onClick={goNextSlide}
            className={`inline-flex items-center gap-1 rounded-full px-4 py-2 text-xs font-extrabold transition-opacity disabled:opacity-35 ${
              isLightSlide
                ? 'bg-[#0D1710] text-[#D9FB54]'
                : 'bg-[#1ED760] text-[#07140B] hover:bg-[#D9FB54]'
            }`}
          >
            {slideIndex === WRAPPED_SLIDES.length - 1 ? 'Selesai' : 'Lanjut'}
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {/* Snackbar Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-16 left-4 right-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-xl bg-[#181818] px-4 py-3 text-xs text-white shadow-2xl ring-1 ring-white/15"
          >
            <span className="min-w-0 flex-1 truncate">{toast.msg}</span>
            {toast.undoAction && (
              <button
                type="button"
                onClick={toast.undoAction}
                className="shrink-0 font-bold uppercase text-[#1ED760] hover:underline"
              >
                Urungkan
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
