import React, { useState, useEffect, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronDown,
  Disc3,
  ListMusic,
  Sparkles,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Heart,
  Volume2,
  VolumeX,
  Maximize2,
  X,
  Check,
  Gift,
  Trash2,
  ArrowLeft,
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

const CONFETTI_COLORS = ['#1ED760', '#FFD60A', '#FF6B2B', '#FFFFFF', '#5AC8FA']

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

  const [activeTab, setActiveTab] = useState('playing')
  const [showIntro, setShowIntro] = useState(Boolean(fullApp))
  const [trackIndex, setTrackIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [shuffleOn, setShuffleOn] = useState(false)
  const [repeatOn, setRepeatOn] = useState(true)
  const [elapsed, setElapsed] = useState(0)
  const [likedIds, setLikedIds] = useState([])
  const [lyricsExpanded, setLyricsExpanded] = useState(false)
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
  const replyCardRef = useRef(null)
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

  const totalPlaylistSec = useMemo(
    () => tracks.reduce((sum, t) => sum + (t.durationSec || 48), 0),
    [tracks]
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

  useEffect(() => {
    if (!lyricsExpanded) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setLyricsExpanded(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lyricsExpanded])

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

  const playTrackAt = async (index, switchToPlayingTab = false) => {
    const target = tracks[index] || tracks[0]
    setTrackIndex(index)
    setElapsed(0)
    setAudioError('')
    if (switchToPlayingTab) setActiveTab('playing')
    const { musicId, customUrl } = resolveAudioSource(target)
    const res = await audioEngine.play(musicId, customUrl)
    if (!mountedRef.current) return
    setIsPlaying(res.ok)
    if (!res.ok) setAudioError(res.error || 'Audio tidak dapat diputar.')
  }

  useEffect(() => {
    if (!isPlaying) return undefined
    const timer = setInterval(() => {
      setElapsed((prev) => {
        if (prev + 1 >= duration) {
          if (repeatOn && tracks.length === 1) return 0
          if (shuffleOn && tracks.length > 1) {
            const others = tracks.map((_, i) => i).filter((i) => i !== safeIdx)
            playTrackAt(others[Math.floor(Math.random() * others.length)])
            return 0
          }
          if (safeIdx + 1 < tracks.length) {
            playTrackAt(safeIdx + 1)
            return 0
          }
          if (repeatOn) {
            playTrackAt(0)
            return 0
          }
          audioEngine.stop()
          setIsPlaying(false)
          return duration
        }
        return prev + 1
      })
    }, 1000)
    return () => clearInterval(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, duration, repeatOn, shuffleOn, safeIdx, tracks.length])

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
    if (!res.ok) setAudioError(res.error || 'Audio tidak dapat diputar.')
  }

  const handlePrev = () => {
    if (elapsed > 5) {
      setElapsed(0)
      return
    }
    playTrackAt((safeIdx - 1 + tracks.length) % tracks.length)
  }

  const handleNext = () => {
    if (shuffleOn && tracks.length > 1) {
      const others = tracks.map((_, i) => i).filter((i) => i !== safeIdx)
      playTrackAt(others[Math.floor(Math.random() * others.length)])
      return
    }
    playTrackAt((safeIdx + 1) % tracks.length)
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
        (resolvedActiveAudio.customUrl ? 'Audio Pilihanmu' : 'Belum ada lagu (upload MP3)')
      : activeMusicTrack?.name || 'Audio Pilihanmu'

  const waTarget = normalizeWaPhone(extra.whatsappNumber)
  const activeReply = replyText.trim()
  const waLines = [
    `Hai ${data.sender || ''}! Aku baru buka playlist "${extra.playlistTitle || 'Our Story'}".`,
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
    waLines.push('Terharu banget!')
  }
  const waHref = `https://wa.me/${waTarget}?text=${encodeURIComponent(waLines.join('\n'))}`

  const ambientBgStyle = {
    backgroundColor: activeTrack.ambientFrom || '#1d523d',
    backgroundImage: `radial-gradient(circle at 28% 0%, rgba(255,255,255,0.14) 0%, transparent 48%), linear-gradient(180deg, ${activeTrack.ambientFrom || '#1d523d'} 0%, ${activeTrack.ambientMid || '#132920'} 46%, #121212 88%)`,
    transition: 'background-color 650ms ease, background-image 650ms ease',
  }

  const navItems = [
    { id: 'playing', label: 'Diputar', icon: Disc3 },
    { id: 'playlist', label: 'Playlist', icon: ListMusic },
    { id: 'wrapped', label: 'Wrapped', icon: Sparkles },
  ]

  const renderTabContent = () => (
    <AnimatePresence mode="wait">
      {/* TAB 1: DIPUTAR */}
      {activeTab === 'playing' && (
        <motion.div
          key="sp-tab-playing"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.24 }}
        >
          {/* Mobile / Compact Header */}
          <header
            className={`mb-5 flex items-center justify-between gap-2 ${
              fullApp ? 'lg:hidden' : compact ? '' : 'hidden'
            }`}
          >
            <button
              type="button"
              onClick={() => setActiveTab('playlist')}
              aria-label="Lihat daftar playlist"
              className="focus-ember flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              <ChevronDown size={18} />
            </button>

            <div className="min-w-0 text-center">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/65">
                Playing from playlist
              </p>
              <p className="truncate text-xs font-semibold text-white">
                {extra.albumLabel && extra.albumLabel !== 'Untuk Nadia'
                  ? extra.albumLabel
                  : `Untuk ${data.recipient || 'Kamu'}`}
              </p>
            </div>

            {onExit ? (
              <button
                type="button"
                onClick={() => {
                  audioEngine.stop()
                  onExit()
                }}
                className="focus-ember inline-flex h-9 shrink-0 items-center gap-1 rounded-full bg-white/10 px-3 text-[11px] font-semibold text-white hover:bg-white/20"
              >
                <ArrowLeft size={13} />
                <span>Keluar</span>
              </button>
            ) : (
              <span className="w-9 shrink-0" aria-hidden="true" />
            )}
          </header>

          {/* Adaptive 2-Col Stage on Laptop (Desktop fullApp or Desktop Studio Preview) */}
          <div
            className={`grid grid-cols-1 items-start gap-6 ${
              fullApp
                ? 'lg:grid-cols-12 lg:items-center lg:gap-10 lg:pt-4'
                : compact
                  ? ''
                  : 'md:grid-cols-12 md:items-start md:gap-5'
            }`}
          >
            {/* Left: Artwork + Track Meta (+ Mobile Controls) */}
            <div
              className={
                fullApp ? 'lg:col-span-5' : compact ? '' : 'md:col-span-5'
              }
            >
              <motion.div
                animate={{ scale: isPlaying ? 1 : 0.97 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className={`relative mx-auto aspect-square w-full overflow-hidden rounded-2xl bg-[#181818] shadow-[0_28px_60px_-20px_rgba(0,0,0,0.85)] ring-1 ring-white/10 ${
                  fullApp ? 'max-w-[320px] lg:max-w-[440px]' : 'max-w-[320px]'
                }`}
              >
                <img
                  src={activeTrack.cover}
                  alt={activeTrack.title}
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 to-transparent" />
                <div className="absolute bottom-3 right-3 inline-flex items-center gap-2 rounded-full bg-black/70 px-3 py-1.5 text-[11px] font-semibold backdrop-blur-md">
                  <EqBars playing={isPlaying} color={isPlaying ? '#1ED760' : '#B3B3B3'} />
                  <span className={isPlaying ? 'text-[#1ED760]' : 'text-white/80'}>
                    {isPlaying ? 'Sedang diputar' : 'Dijeda'}
                  </span>
                </div>
              </motion.div>

              <div className="mt-5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p
                    className={`hidden text-[11px] font-bold uppercase tracking-[0.14em] text-[#1ED760] ${
                      fullApp ? 'lg:block' : compact ? '' : 'md:block'
                    }`}
                  >
                    Track {safeIdx + 1} dari {tracks.length} • {extra.playlistTitle || 'Our Story'}
                  </p>
                  <h3
                    className={`mt-1 truncate font-display font-extrabold leading-tight tracking-[-0.025em] text-white ${
                      fullApp ? 'text-[22px] lg:text-4xl' : compact ? 'text-[21px]' : 'text-xl'
                    }`}
                  >
                    {activeTrack.title}
                  </h3>
                  <p className="mt-1 truncate text-[13px] font-medium text-[#B3B3B3] lg:text-sm">
                    Dari {data.sender || 'Aku'} • Untuk {data.recipient || 'Kamu'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleLike(activeTrack.id)}
                  aria-label="Sukai track ini"
                  aria-pressed={likedIds.includes(activeTrack.id)}
                  className="focus-ember shrink-0 rounded-full p-2 transition-transform active:scale-90"
                  style={{ color: likedIds.includes(activeTrack.id) ? '#1ED760' : '#B3B3B3' }}
                >
                  <Heart
                    size={22}
                    fill={likedIds.includes(activeTrack.id) ? 'currentColor' : 'none'}
                  />
                </button>
              </div>

              {/* Inline Controls (shown on Mobile & Studio Preview; Laptop FullApp uses bottom player bar!) */}
              <div className={fullApp ? 'lg:hidden' : ''}>
                <div className="mt-5">
                  <input
                    type="range"
                    min={0}
                    max={duration}
                    value={elapsed}
                    onChange={(e) => setElapsed(Number(e.target.value))}
                    aria-label="Progres track"
                    className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/20"
                    style={{
                      background: `linear-gradient(to right, #FFFFFF ${progressPct}%, rgba(255,255,255,0.22) ${progressPct}%)`,
                      accentColor: '#FFFFFF',
                    }}
                  />
                  <div className="mt-2 flex items-center justify-between gap-2 text-[11px] font-medium text-[#B3B3B3] tabular-nums">
                    <span>{formatTime(elapsed)}</span>
                    <span className="truncate text-[10px] font-semibold uppercase tracking-[0.06em] text-white/55">
                      {activeAudioLabel}
                    </span>
                    <span>{formatTime(duration)}</span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between px-1">
                  <button
                    type="button"
                    onClick={() => setShuffleOn((s) => !s)}
                    aria-label="Acak playlist"
                    aria-pressed={shuffleOn}
                    className="focus-ember relative rounded-full p-2"
                    style={{ color: shuffleOn ? '#1ED760' : '#B3B3B3' }}
                  >
                    <Shuffle size={17} />
                  </button>
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Track sebelumnya"
                    className="focus-ember rounded-full p-2 text-white active:scale-90"
                  >
                    <SkipBack size={22} fill="currentColor" />
                  </button>
                  <button
                    type="button"
                    onClick={togglePlayPause}
                    aria-label={isPlaying ? 'Jeda lagu' : 'Putar lagu'}
                    className="focus-ember flex h-14 w-14 items-center justify-center rounded-full bg-white text-[#0A0A0A] shadow-xl transition-transform hover:scale-105 active:scale-95"
                  >
                    {isPlaying ? (
                      <Pause size={24} fill="currentColor" />
                    ) : (
                      <Play size={24} fill="currentColor" className="ml-0.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Track berikutnya"
                    className="focus-ember rounded-full p-2 text-white active:scale-90"
                  >
                    <SkipForward size={22} fill="currentColor" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setRepeatOn((r) => !r)}
                    aria-label="Ulangi playlist"
                    aria-pressed={repeatOn}
                    className="focus-ember relative rounded-full p-2"
                    style={{ color: repeatOn ? '#1ED760' : '#B3B3B3' }}
                  >
                    <Repeat size={17} />
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('playlist')}
                    className="focus-ember inline-flex min-w-0 items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white/90 hover:bg-white/15"
                  >
                    <Disc3 size={13} className="shrink-0 text-[#1ED760]" />
                    <span className="truncate">
                      Track {safeIdx + 1} dari {tracks.length}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? 'Bunyikan suara' : 'Bisukan suara'}
                    className="focus-ember flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/85 hover:bg-white/20"
                  >
                    {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
                  </button>
                </div>
              </div>

              {audioError && (
                <p className="mt-3 rounded-xl border border-red-400/35 bg-red-500/15 px-3 py-2 text-[11px] text-red-200">
                  {audioError}
                </p>
              )}
            </div>

            {/* Right: Lyrics / Letter Card */}
            <div
              className={
                fullApp ? 'lg:col-span-7' : compact ? '' : 'md:col-span-7'
              }
            >
              <div
                className={`rounded-2xl border border-white/10 p-5 shadow-lg transition-colors duration-500 ${
                  fullApp ? 'lg:p-8' : ''
                }`}
                style={{ backgroundColor: activeTrack.lyricsBg || '#1b5e43' }}
              >
                <div className="mb-4 flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/80">
                      Lirik / Surat Untukmu
                    </p>
                    <p className="mt-0.5 text-[11px] text-white/65">
                      Ketuk baris mana pun untuk loncat
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLyricsExpanded(true)}
                    className="focus-ember inline-flex shrink-0 items-center gap-1 rounded-full bg-black/25 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-black/40"
                  >
                    <Maximize2 size={12} />
                    Perluas
                  </button>
                </div>

                <div
                  className={`spotify-scroll space-y-3.5 overflow-y-auto pr-1 ${
                    fullApp ? 'lg:max-h-[58vh] lg:space-y-4' : 'max-h-[340px]'
                  }`}
                >
                  {lyricLines.length > 0 ? (
                    lyricLines.map((line, idx) => (
                      <button
                        key={`${idx}-${line.slice(0, 10)}`}
                        type="button"
                        onClick={() => handleJumpToLyric(idx)}
                        className={`block w-full text-left font-sans font-bold leading-[1.38] transition-colors ${
                          fullApp ? 'text-[16px] lg:text-[26px]' : compact ? 'text-[16px]' : 'text-[15px] sm:text-lg'
                        } ${
                          idx === activeLineIdx
                            ? 'text-white'
                            : idx < activeLineIdx
                              ? 'text-white/85'
                              : 'text-white/55 hover:text-white/90'
                        }`}
                      >
                        {line}
                      </button>
                    ))
                  ) : (
                    <p className="text-sm text-white/75">
                      Tambahkan lirik atau pesan ucapan di editor Studio...
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 2: PLAYLIST & VOUCHER KENCAN */}
      {activeTab === 'playlist' && (
        <motion.div
          key="sp-tab-playlist"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.24 }}
          className="space-y-7"
        >
          {/* Playlist Hero (stacked on mobile, side-by-side Spotify desktop style on laptop!) */}
          <div
            className={`pt-2 ${
              fullApp
                ? 'flex flex-col items-center text-center lg:flex-row lg:items-end lg:gap-7 lg:text-left'
                : 'text-center'
            }`}
          >
            <div
              className={`shrink-0 overflow-hidden rounded-2xl shadow-2xl ring-1 ring-white/15 ${
                fullApp ? 'h-44 w-44 lg:h-52 lg:w-52' : 'mx-auto h-40 w-40'
              }`}
            >
              <img
                src={tracks[0]?.cover || data.photoUrl || './images/tpl-anniversary.jpg'}
                alt={extra.playlistTitle || 'Our Story'}
                className="h-full w-full object-cover"
              />
            </div>

            <div className={fullApp ? 'mt-4 lg:mt-0' : 'mt-4'}>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#1ED760]">
                Playlist Spesial • Anniversary
              </p>
              <h3
                className={`mt-1 font-display font-extrabold tracking-[-0.03em] text-white ${
                  fullApp ? 'text-3xl lg:text-6xl' : 'text-3xl'
                }`}
              >
                {extra.playlistTitle || 'Our Story'}
              </h3>
              <p className="mt-2 max-w-xl text-xs leading-relaxed text-[#B3B3B3] lg:text-sm">
                {extra.playlistDesc ||
                  'Empat track kecil berisi cerita, terima kasih, dan harapan kita.'}
              </p>
              <p className="mt-2.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-white/75 tabular-nums lg:text-xs">
                <Heart size={12} className="text-[#1ED760]" fill="currentColor" />
                {tracks.length} track • ~{Math.max(1, Math.round(totalPlaylistSec / 60))} menit •{' '}
                {data.dateLabel || '2026'}
              </p>

              <div
                className={`mt-4 flex items-center gap-4 ${
                  fullApp ? 'justify-center lg:justify-start' : 'justify-center'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (isPlaying) togglePlayPause()
                    else playTrackAt(safeIdx, true)
                  }}
                  aria-label={isPlaying ? 'Jeda playlist' : 'Putar playlist'}
                  className="focus-ember flex h-14 w-14 items-center justify-center rounded-full bg-[#1DB954] text-[#0A0A0A] shadow-lg transition-transform hover:scale-105"
                >
                  {isPlaying ? (
                    <Pause size={24} fill="currentColor" />
                  ) : (
                    <Play size={24} fill="currentColor" className="ml-0.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShuffleOn((s) => !s)
                    playTrackAt(Math.floor(Math.random() * tracks.length), true)
                  }}
                  aria-label="Putar acak"
                  className="focus-ember flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                >
                  <Shuffle size={18} />
                </button>
              </div>
            </div>
          </div>

          {/* Tracklist */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h4 className="font-display text-sm font-bold text-white lg:text-base">
                Daftar Track Pesan
              </h4>
              <span className="text-[11px] text-[#B3B3B3]">Ketuk untuk memutar</span>
            </div>

            <div className="space-y-1.5">
              {tracks.map((tr, idx) => {
                const isCurrent = idx === safeIdx
                const isLiked = likedIds.includes(tr.id)
                const trAudio = MUSIC_TRACKS.find((m) => m.id !== 'custom' && m.id === tr.musicId)
                const trAudioLabel =
                  tr.customAudioName ||
                  (!tr.customAudioUrl && data.customMusicUrl ? data.customMusicName : '') ||
                  (tr.customAudioUrl || data.customMusicUrl ? 'Audio Pilihanmu' : '') ||
                  trAudio?.name ||
                  'Upload MP3 di Studio'
                return (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => playTrackAt(idx, true)}
                    className={`focus-ember flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition-colors ${
                      isCurrent ? 'bg-white/12' : 'hover:bg-white/[0.07]'
                    }`}
                  >
                    <span
                      className={`hidden w-5 text-center text-xs text-white/45 tabular-nums ${
                        fullApp ? 'lg:inline' : ''
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <img
                      src={tr.cover}
                      alt={tr.title}
                      className="h-12 w-12 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p
                        className={`truncate text-sm font-bold ${
                          isCurrent ? 'text-[#1ED760]' : 'text-white'
                        }`}
                      >
                        {tr.title}
                      </p>
                      <p className="truncate text-[11px] text-[#B3B3B3]">
                        Track {idx + 1} • {trAudioLabel}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      {isLiked && (
                        <Heart size={14} className="text-[#1ED760]" fill="currentColor" />
                      )}
                      {isCurrent && isPlaying ? (
                        <EqBars playing color="#1ED760" />
                      ) : (
                        <span className="text-[11px] text-[#B3B3B3] tabular-nums">
                          {formatTime(tr.durationSec || 48)}
                        </span>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Bonus Track: Voucher Kencan */}
          {vouchers.length > 0 && (
            <div className="relative">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h4 className="inline-flex items-center gap-1.5 font-display text-sm font-bold text-white lg:text-base">
                  <Gift size={16} className="text-[#1ED760]" />
                  Voucher Kencan
                </h4>
                <span className="rounded-full bg-[#1DB954]/20 px-2.5 py-0.5 text-[10px] font-bold text-[#1ED760] tabular-nums">
                  {claimedCount}/{vouchers.length} diklaim
                </span>
              </div>

              <AnimatePresence>
                {confettiPieces.map((piece) => (
                  <motion.span
                    key={piece.id}
                    initial={{ opacity: 1, x: 0, y: 0, scale: 0.7 }}
                    animate={{
                      opacity: 0,
                      x: piece.x,
                      y: piece.y,
                      scale: 1.1,
                      rotate: piece.rot,
                    }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.05, ease: 'easeOut' }}
                    className="pointer-events-none absolute left-1/2 top-1/2 z-30 h-2.5 w-2.5 rounded-sm"
                    style={{ backgroundColor: piece.color }}
                  />
                ))}
              </AnimatePresence>

              <div
                className={`grid grid-cols-1 gap-3 ${
                  fullApp ? 'lg:grid-cols-3' : compact ? '' : 'md:grid-cols-2'
                }`}
              >
                {vouchers.map((vc) => {
                  const claimedDate = claimedMap[vc.id]
                  return (
                    <div
                      key={vc.id}
                      className={`flex flex-col justify-between rounded-2xl border p-4 transition-colors ${
                        claimedDate
                          ? 'border-[#1DB954]/50 bg-[#1DB954]/15'
                          : 'border-white/10 bg-[#181818]'
                      }`}
                    >
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#1ED760]">
                          {vc.tag || 'Bonus'}
                          {claimedDate ? ` • Diklaim ${claimedDate}` : ''}
                        </span>
                        <p className="mt-1 font-display text-sm font-bold text-white">
                          {vc.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#B3B3B3]">{vc.desc}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleClaimVoucher(vc)}
                        disabled={Boolean(claimedDate)}
                        className={`focus-ember mt-4 inline-flex w-fit items-center gap-1 rounded-full px-3.5 py-1.5 text-[11px] font-bold transition-transform active:scale-95 ${
                          claimedDate
                            ? 'bg-[#1DB954]/25 text-[#1ED760]'
                            : 'bg-[#1DB954] text-[#0A0A0A] hover:bg-[#1ED760]'
                        }`}
                      >
                        {claimedDate && <Check size={12} strokeWidth={2.8} />}
                        {claimedDate ? 'Diklaim' : 'Klaim'}
                      </button>
                    </div>
                  )
                })}
              </div>

              {claimedCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('wrapped')
                    setTimeout(() => {
                      replyCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                    }, 220)
                  }}
                  className="focus-ember mt-4 flex w-full items-center justify-between gap-3 rounded-2xl border border-[#5CEB8B]/40 bg-[#1DB954]/15 px-4 py-3 text-left transition-colors hover:bg-[#1DB954]/25"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#5CEB8B]">
                      {claimedCount} voucher terklaim siap masuk ke Kartu Balasan!
                    </p>
                    <p className="text-[11px] text-white/75">
                      Lanjut ke tab Wrapped untuk menulis balasan &amp; kirim kartunya.
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#1DB954] px-3 py-1.5 text-[11px] font-bold text-[#07110A]">
                    Lihat Kartu →
                  </span>
                </button>
              )}
            </div>
          )}
        </motion.div>
      )}

      {/* TAB 3: WRAPPED */}
      {activeTab === 'wrapped' && (
        <motion.div
          key="sp-tab-wrapped"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.24 }}
          className="space-y-5"
        >
          <div className="pt-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#1ED760]">
              Rangkuman Spesial
            </p>
            <h3 className="mt-0.5 font-display text-2xl font-extrabold text-white lg:text-4xl">
              Your Story Wrapped
            </h3>
          </div>

          <div
            className={`grid grid-cols-1 gap-5 ${
              fullApp ? 'lg:grid-cols-12' : ''
            }`}
          >
            {/* Hero Stats + Highlights */}
            <div className={`space-y-4 ${fullApp ? 'lg:col-span-7' : ''}`}>
              <div
                className="relative overflow-hidden rounded-2xl border border-white/12 p-5 lg:p-7"
                style={{
                  background: 'linear-gradient(148deg, #103b25 0%, #14221b 48%, #181818 100%)',
                }}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-[#1ED760]/30 blur-3xl"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-10 -left-10 h-36 w-36 rounded-full bg-indigo-500/25 blur-3xl"
                />

                <div className="relative z-10">
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.14em] text-white/80">
                    <span>Our Story Wrapped</span>
                    <span className="rounded-full bg-white/15 px-2.5 py-0.5">
                      {data.dateLabel || '2026'}
                    </span>
                  </div>

                  <div className="mt-5 flex items-center gap-4 lg:gap-6">
                    <img
                      src={data.photoUrl || tracks[0]?.cover || './images/tpl-anniversary.jpg'}
                      alt="Sampul Wrapped"
                      className="h-20 w-20 shrink-0 rounded-xl object-cover shadow-lg ring-1 ring-white/15 lg:h-28 lg:w-28"
                    />
                    <div className="min-w-0">
                      <p className="text-xs text-white/75 lg:text-sm">Kita sudah bersama selama</p>
                      <p className="font-display text-3xl font-extrabold tracking-[-0.03em] text-[#1ED760] tabular-nums lg:text-5xl">
                        {sinceStats.days.toLocaleString('id-ID')} hari
                      </p>
                      <p className="text-[11px] text-white/65 lg:text-xs">{sinceStats.label}</p>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-3 divide-x divide-white/15 rounded-xl bg-black/30 py-3.5 text-center">
                    <div>
                      <p className="font-display text-lg font-extrabold text-white tabular-nums lg:text-2xl">
                        {sinceStats.months}
                      </p>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-white/60">
                        Bulan
                      </p>
                    </div>
                    <div>
                      <p className="font-display text-lg font-extrabold text-white tabular-nums lg:text-2xl">
                        {sinceStats.hours.toLocaleString('id-ID')}
                      </p>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-white/60">
                        Jam
                      </p>
                    </div>
                    <div>
                      <p className="font-display text-lg font-extrabold text-[#1ED760] tabular-nums lg:text-2xl">
                        {likedIds.length}/{tracks.length}
                      </p>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-white/60">
                        Disukai
                      </p>
                    </div>
                  </div>

                  {data.closingQuote && (
                    <p className="mt-4 text-xs leading-relaxed text-white/85 lg:text-sm">
                      “{data.closingQuote}”
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/10 bg-[#181818] p-4 lg:p-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#1ED760]">
                    Top Mood
                  </p>
                  <p className="mt-1.5 font-display text-sm font-bold leading-snug text-white lg:text-base">
                    {extra.topMood || 'Tenang & Nyaman'}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-[#181818] p-4 lg:p-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#1ED760]">
                    Top Activity
                  </p>
                  <p className="mt-1.5 font-display text-sm font-bold leading-snug text-white lg:text-base">
                    {extra.topActivity || 'Ngobrol Tengah Malam'}
                  </p>
                </div>
              </div>
            </div>

            {/* Reply / Request Kencan Card */}
            <div
              className={`rounded-2xl border border-white/10 bg-[#181818] p-4 lg:p-6 ${
                fullApp ? 'lg:col-span-5' : ''
              }`}
            >
              <h4 className="font-display text-sm font-bold text-white lg:text-base">
                Kirim Balasan atau Request Kencan
              </h4>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {QUICK_REPLIES.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => setReplyText(chip.text)}
                    className="focus-ember rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-white/85 hover:border-[#1ED760] hover:text-[#1ED760]"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              <textarea
                rows={4}
                maxLength={500}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Tulis balasan manis atau request jadwal kencan..."
                className="mt-3 w-full resize-none rounded-xl border border-white/12 bg-black/45 p-3 text-xs text-white placeholder:text-white/40 focus:border-[#1ED760] focus:outline-none"
              />
              <p className="mt-1 text-right text-[10px] text-white/45 tabular-nums">
                {replyText.length}/500
              </p>

              <div ref={replyCardRef} className="mt-3">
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
                  onGoToVouchers={() => setActiveTab('playlist')}
                  onToast={(msg) => showToast(msg)}
                />
              </div>

              {savedReplies.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-white/55">
                    Balasan Tersimpan ({savedReplies.length})
                  </p>
                  {savedReplies.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start justify-between gap-2 rounded-xl bg-black/35 p-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="text-white/90">{item.text}</p>
                        <p className="mt-0.5 text-[10px] text-white/45">{item.time}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteReply(item.id)}
                        aria-label="Hapus balasan"
                        className="shrink-0 p-1 text-white/45 hover:text-red-300"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )

  const handleStartFromIntro = async (targetTab = 'playing') => {
    setShowIntro(false)
    setActiveTab(targetTab)
    await playTrackAt(0, false)
  }

  return (
    <div
      className={`relative flex w-full flex-col bg-[#121212] text-white ${
        fullApp
          ? 'min-h-[100dvh] overflow-x-clip'
          : `${compact ? 'mx-auto h-[640px] max-w-[390px]' : 'h-[690px] w-full'} overflow-hidden rounded-[2rem] border border-white/12 shadow-glass`
      }`}
    >
      {/* Dynamic Ambient Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={fullApp ? ambientBgStyle : undefined}
      />
      {!fullApp && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={ambientBgStyle}
        />
      )}

      {/* Happy Anniversary / Ready to View Wrapped Intro Gate (FullApp Recipient Mode) */}
      <AnimatePresence>
        {fullApp && showIntro && (
          <motion.div
            key="recipient-intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#07120B] px-6 text-center text-white"
            style={{
              backgroundImage:
                'radial-gradient(65% 55% at 50% 18%, rgba(29,185,84,0.42) 0%, rgba(16,92,46,0.2) 45%, #07120B 82%)',
            }}
          >
            {/* Subtle drifting sparkles */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
              {Array.from({ length: 12 }).map((_, i) => (
                <motion.span
                  key={i}
                  className="absolute rounded-full bg-[#5CEB8B]"
                  style={{
                    width: i % 3 === 0 ? 6 : 4,
                    height: i % 3 === 0 ? 6 : 4,
                    left: `${(i * 8.3 + 4) % 94}%`,
                    top: `${(i * 9.7 + 6) % 90}%`,
                    opacity: 0.32,
                  }}
                  animate={{ y: [0, -22, 0], opacity: [0.18, 0.55, 0.18] }}
                  transition={{
                    duration: 4.5 + (i % 4),
                    repeat: Infinity,
                    ease: 'easeInOut',
                    delay: i * 0.25,
                  }}
                />
              ))}
            </div>

            {onExit && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.stop()
                  onExit()
                }}
                className="focus-brand absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-4 py-2 font-display text-[11px] font-semibold uppercase tracking-[0.08em] text-white/85 backdrop-blur-md hover:bg-white/20"
              >
                <ArrowLeft size={13} />
                {isShareLink ? 'Ruang Tuang' : 'Kembali'}
              </button>
            )}

            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 mx-auto max-w-xl"
            >
              <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-[#1DB954] text-[#07110A] shadow-[0_20px_50px_-10px_rgba(29,185,84,0.65)]">
                <Disc3 size={40} className="animate-spin" style={{ animationDuration: '8s' }} />
              </div>

              <span className="inline-flex items-center gap-2 rounded-full border border-[#5CEB8B]/40 bg-[#1DB954]/15 px-4 py-1.5 font-display text-[11px] font-bold uppercase tracking-[0.16em] text-[#5CEB8B]">
                <Sparkles size={12} />
                {extra.introEyebrow || `Special Wrapped • ${data.dateLabel || '2026'}`}
              </span>

              <h1 className="mt-5 font-display text-4xl font-bold leading-[1.04] tracking-[-0.03em] text-white sm:text-6xl">
                {extra.introTitle || 'Happy Anniversary'},{' '}
                <span className="font-editorial italic font-semibold text-[#5CEB8B]">
                  {data.recipient || 'Sayang'}
                </span>
              </h1>

              <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-white/75 sm:text-base">
                {extra.introSubtitle ||
                  'Sudah siap lihat Wrapped & playlist spesial yang kubuat khusus untuk kita?'}
              </p>

              {/* Quick Teaser Pills */}
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-xs font-semibold text-white/85">
                <span className="rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1.5 tabular-nums">
                  {sinceStats.days.toLocaleString('id-ID')} Hari Bareng
                </span>
                <span className="rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1.5 tabular-nums">
                  {tracks.length} Track Pesan
                </span>
                {vouchers.length > 0 && (
                  <span className="rounded-full border border-white/15 bg-white/[0.08] px-3.5 py-1.5 tabular-nums">
                    {vouchers.length} Voucher Kencan
                  </span>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-9 flex flex-col items-center gap-3">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => handleStartFromIntro('playing')}
                  className="focus-brand inline-flex items-center gap-2.5 rounded-full bg-[#1DB954] px-8 py-4 font-display text-sm font-extrabold uppercase tracking-[0.08em] text-[#07110A] shadow-[0_18px_45px_-12px_rgba(29,185,84,0.7)] hover:bg-[#1ED760]"
                >
                  <Play size={18} fill="currentColor" />
                  Siap, Buka Sekarang!
                </motion.button>

                <button
                  type="button"
                  onClick={() => handleStartFromIntro('wrapped')}
                  className="focus-brand rounded-full px-4 py-2 text-xs font-semibold text-white/70 underline underline-offset-4 hover:text-[#5CEB8B]"
                >
                  Langsung lihat Wrapped kita →
                </button>
              </div>

              <p className="mt-6 text-[11px] text-white/45">
                Dari {data.sender || 'Aku'} • Ketuk tombol di atas agar musik langsung berputar
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Layout: Left Sidebar (Desktop Laptop FullApp) + Main Scrollable Stage */}
      <div
        className={`relative z-10 flex min-h-0 flex-1 ${
          fullApp ? 'pb-24 lg:pb-[96px]' : ''
        }`}
      >
        {/* Desktop Left Sidebar (Laptop >= 1024px) */}
        {fullApp && (
          <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-white/10 bg-black/55 p-5 backdrop-blur-xl lg:flex xl:w-72">
            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1DB954] text-[#0A0A0A]">
                    <Disc3 size={20} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-extrabold text-white">
                      {extra.playlistTitle || 'Our Story'}
                    </p>
                    <p className="truncate text-[11px] text-[#B3B3B3]">
                      Untuk {data.recipient || 'Kamu'}
                    </p>
                  </div>
                </div>
              </div>

              <nav aria-label="Menu utama Spotify" className="space-y-1">
                {navItems.map((navItem) => {
                  const Icon = navItem.icon
                  const active = activeTab === navItem.id
                  return (
                    <button
                      key={navItem.id}
                      type="button"
                      onClick={() => setActiveTab(navItem.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`focus-ember flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition-colors ${
                        active
                          ? 'bg-white/15 text-[#1ED760]'
                          : 'text-[#B3B3B3] hover:bg-white/[0.07] hover:text-white'
                      }`}
                    >
                      <Icon size={18} />
                      <span>{navItem.label}</span>
                    </button>
                  )
                })}
              </nav>

              <div className="border-t border-white/10 pt-5">
                <p className="mb-3 px-2 text-[10px] font-bold uppercase tracking-[0.14em] text-white/50">
                  Antrean Lagu ({tracks.length})
                </p>
                <div className="space-y-1">
                  {tracks.map((tr, idx) => {
                    const isCurrent = idx === safeIdx
                    return (
                      <button
                        key={tr.id}
                        type="button"
                        onClick={() => playTrackAt(idx, true)}
                        className={`focus-ember flex w-full items-center gap-2.5 rounded-lg p-1.5 text-left transition-colors ${
                          isCurrent ? 'bg-white/12' : 'hover:bg-white/[0.06]'
                        }`}
                      >
                        <img
                          src={tr.cover}
                          alt={tr.title}
                          className="h-9 w-9 shrink-0 rounded-md object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p
                            className={`truncate text-xs font-bold ${
                              isCurrent ? 'text-[#1ED760]' : 'text-white/90'
                            }`}
                          >
                            {tr.title}
                          </p>
                          <p className="truncate text-[10px] text-white/50 tabular-nums">
                            {formatTime(tr.durationSec || 48)}
                          </p>
                        </div>
                        {isCurrent && isPlaying && <EqBars playing color="#1ED760" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {onExit && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.stop()
                  onExit()
                }}
                className="focus-ember mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-white/85 hover:bg-white/15"
              >
                <ArrowLeft size={14} />
                {isShareLink ? 'Buat di Ruang Tuang' : 'Kembali ke Editor'}
              </button>
            )}
          </aside>
        )}

        {/* Main Scrollable Content Stage */}
        <div
          className={`spotify-scroll min-w-0 flex-1 overflow-y-auto ${
            fullApp
              ? 'px-5 pb-10 pt-5 lg:px-10 lg:py-8 xl:px-14'
              : compact
                ? 'px-5 pb-16 pt-4'
                : 'px-5 pb-16 pt-5 sm:px-7'
          }`}
        >
          <div className={fullApp ? 'mx-auto max-w-6xl' : 'mx-auto max-w-full'}>
            {renderTabContent()}
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            className={`z-30 flex items-center justify-between gap-3 rounded-xl bg-[#242424] px-4 py-3 text-xs font-semibold text-white shadow-2xl ring-1 ring-white/15 ${
              fullApp
                ? 'fixed inset-x-4 bottom-20 mx-auto max-w-md lg:bottom-[100px]'
                : 'absolute inset-x-4 bottom-20'
            }`}
          >
            <span className="truncate">{toast.msg}</span>
            {toast.undoAction && (
              <button
                type="button"
                onClick={toast.undoAction}
                className="shrink-0 font-bold uppercase tracking-wider text-[#1ED760]"
              >
                Urungkan
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Bottom 3-Tab Nav (< lg on fullApp, or always inside Studio/Modal preview) */}
      <nav
        aria-label="Navigasi Spotify Ucapan"
        className={`z-20 grid shrink-0 grid-cols-3 border-t border-white/10 bg-[#121212]/95 backdrop-blur-xl ${
          fullApp
            ? 'fixed inset-x-0 bottom-0 min-h-16 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] lg:hidden'
            : 'relative h-16'
        }`}
      >
        {navItems.map((navItem) => {
          const Icon = navItem.icon
          const active = activeTab === navItem.id
          return (
            <button
              key={navItem.id}
              type="button"
              onClick={() => setActiveTab(navItem.id)}
              aria-current={active ? 'page' : undefined}
              className={`focus-ember flex flex-col items-center justify-center gap-1 text-[10px] font-semibold transition-colors ${
                active ? 'text-[#1ED760]' : 'text-[#B3B3B3] hover:text-white'
              }`}
            >
              <Icon size={20} />
              <span>{navItem.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Laptop Desktop Full-Width Bottom Now Playing Bar (>= lg on fullApp only) */}
      {fullApp && (
        <div className="fixed inset-x-0 bottom-0 z-20 hidden h-[84px] grid-cols-12 items-center gap-4 border-t border-white/10 bg-[#101010]/95 px-6 backdrop-blur-xl lg:grid">
          {/* Left: Current Track Mini Info */}
          <div className="col-span-3 flex min-w-0 items-center gap-3">
            <img
              src={activeTrack.cover}
              alt={activeTrack.title}
              className="h-12 w-12 shrink-0 rounded-lg object-cover ring-1 ring-white/10"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-white">{activeTrack.title}</p>
              <p className="truncate text-xs text-[#B3B3B3]">
                {data.sender || 'Aku'} • {activeAudioLabel}
              </p>
            </div>
            <button
              type="button"
              onClick={() => toggleLike(activeTrack.id)}
              aria-label="Sukai track"
              className="focus-ember shrink-0 p-1.5"
              style={{ color: likedIds.includes(activeTrack.id) ? '#1ED760' : '#B3B3B3' }}
            >
              <Heart
                size={16}
                fill={likedIds.includes(activeTrack.id) ? 'currentColor' : 'none'}
              />
            </button>
          </div>

          {/* Center: Transport + Progress Slider */}
          <div className="col-span-6 flex flex-col items-center gap-1.5">
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => setShuffleOn((s) => !s)}
                aria-label="Acak"
                className="focus-ember"
                style={{ color: shuffleOn ? '#1ED760' : '#B3B3B3' }}
              >
                <Shuffle size={16} />
              </button>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Track sebelumnya"
                className="focus-ember text-white/90 hover:text-white"
              >
                <SkipBack size={20} fill="currentColor" />
              </button>
              <button
                type="button"
                onClick={togglePlayPause}
                aria-label={isPlaying ? 'Jeda' : 'Putar'}
                className="focus-ember flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#0A0A0A] transition-transform hover:scale-105"
              >
                {isPlaying ? (
                  <Pause size={18} fill="currentColor" />
                ) : (
                  <Play size={18} fill="currentColor" className="ml-0.5" />
                )}
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Track berikutnya"
                className="focus-ember text-white/90 hover:text-white"
              >
                <SkipForward size={20} fill="currentColor" />
              </button>
              <button
                type="button"
                onClick={() => setRepeatOn((r) => !r)}
                aria-label="Ulangi"
                className="focus-ember"
                style={{ color: repeatOn ? '#1ED760' : '#B3B3B3' }}
              >
                <Repeat size={16} />
              </button>
            </div>

            <div className="flex w-full max-w-xl items-center gap-2.5 text-[11px] text-[#B3B3B3] tabular-nums">
              <span>{formatTime(elapsed)}</span>
              <input
                type="range"
                min={0}
                max={duration}
                value={elapsed}
                onChange={(e) => setElapsed(Number(e.target.value))}
                aria-label="Progres lagu desktop"
                className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-white/25"
                style={{
                  background: `linear-gradient(to right, #FFFFFF ${progressPct}%, rgba(255,255,255,0.22) ${progressPct}%)`,
                  accentColor: '#FFFFFF',
                }}
              />
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Right: Lyrics & Mute Controls */}
          <div className="col-span-3 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setLyricsExpanded(true)}
              aria-label="Buka lirik layar penuh"
              className="focus-ember inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-white/85 hover:bg-white/15"
            >
              <Maximize2 size={13} />
              Lirik
            </button>
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Bunyikan' : 'Bisukan'}
              className="focus-ember flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
            >
              {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            </button>
          </div>
        </div>
      )}

      {/* Expanded Fullscreen Lyrics Sheet */}
      <AnimatePresence>
        {lyricsExpanded && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className={`z-40 flex flex-col p-6 text-white ${
              fullApp ? 'fixed inset-0 lg:p-12' : 'absolute inset-0'
            }`}
            style={{ backgroundColor: activeTrack.lyricsBg || '#1b5e43' }}
          >
            <div className="mx-auto flex w-full max-w-4xl items-center justify-between gap-3 pb-4">
              <div className="min-w-0">
                <p className="truncate font-display text-base font-bold text-white lg:text-xl">
                  {activeTrack.title}
                </p>
                <p className="truncate text-xs text-white/75 lg:text-sm">
                  Dari {data.sender || 'Aku'} • Untuk {data.recipient || 'Kamu'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLyricsExpanded(false)}
                aria-label="Tutup mode layar penuh"
                className="focus-ember flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black/25 text-white hover:bg-black/40"
              >
                <X size={18} />
              </button>
            </div>

            <div className="spotify-scroll mx-auto w-full max-w-4xl flex-1 space-y-4 overflow-y-auto py-3 pr-2">
              {lyricLines.map((line, idx) => (
                <button
                  key={`exp-${idx}`}
                  type="button"
                  onClick={() => handleJumpToLyric(idx)}
                  className={`block w-full text-left font-sans font-bold leading-[1.35] transition-colors ${
                    fullApp ? 'text-[21px] lg:text-4xl' : 'text-[20px]'
                  } ${
                    idx === activeLineIdx
                      ? 'text-white'
                      : idx < activeLineIdx
                        ? 'text-white/85'
                        : 'text-white/50 hover:text-white/90'
                  }`}
                >
                  {line}
                </button>
              ))}
            </div>

            <div className="mx-auto w-full max-w-4xl border-t border-white/15 pt-4">
              <input
                type="range"
                min={0}
                max={duration}
                value={elapsed}
                onChange={(e) => setElapsed(Number(e.target.value))}
                aria-label="Progres lirik layar penuh"
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/25"
                style={{
                  background: `linear-gradient(to right, #FFFFFF ${progressPct}%, rgba(255,255,255,0.25) ${progressPct}%)`,
                  accentColor: '#FFFFFF',
                }}
              />
              <div className="mt-3 flex items-center justify-center gap-6">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Track sebelumnya"
                  className="p-2 text-white"
                >
                  <SkipBack size={22} fill="currentColor" />
                </button>
                <button
                  type="button"
                  onClick={togglePlayPause}
                  aria-label={isPlaying ? 'Jeda' : 'Putar'}
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#0A0A0A]"
                >
                  {isPlaying ? (
                    <Pause size={20} fill="currentColor" />
                  ) : (
                    <Play size={20} fill="currentColor" className="ml-0.5" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Track berikutnya"
                  className="p-2 text-white"
                >
                  <SkipForward size={22} fill="currentColor" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
