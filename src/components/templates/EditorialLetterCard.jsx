import React, { useState, useEffect, useRef } from 'react'
import { ArrowLeft, Heart, Pause, Play, Sparkles, Volume2, VolumeX } from 'lucide-react'
import { MOOD_THEMES } from '../../data/templates'
import { audioEngine } from '../../utils/audioEngine'

export default function EditorialLetterCard({
  data,
  compact = false,
  fullApp = false,
  onExit,
}) {
  const theme = MOOD_THEMES.find((t) => t.id === data.themeId) || MOOD_THEMES[2] // Obsidian Gold default
  const [opened, setOpened] = useState(!fullApp)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [audioMsg, setAudioMsg] = useState('')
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
    if (!res.ok) setAudioMsg(res.error || 'Unggah file MP3 terlebih dahulu di Studio.')
  }

  const handleOpenLetter = async () => {
    setOpened(true)
    if (audioUrl) {
      const res = await audioEngine.play('custom', audioUrl)
      if (mountedRef.current) {
        setIsPlaying(res.ok)
      }
    }
  }

  const toggleMute = () => {
    const nxt = !isMuted
    setIsMuted(nxt)
    audioEngine.setMuted(nxt)
  }

  const bgSurface = theme.id === 'spotify-dark' ? '#131614' : theme.surface
  const isLightTheme = Boolean(theme.isLight)

  if (fullApp && !opened) {
    return (
      <div
        className="relative flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-6 py-12 text-center"
        style={{ backgroundColor: bgSurface, backgroundImage: theme.glow, color: theme.text }}
      >
        {onExit && (
          <button
            type="button"
            onClick={() => {
              audioEngine.stop()
              onExit()
            }}
            className="focus-brand absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/25 px-4 py-2 text-xs font-semibold backdrop-blur-md hover:bg-black/40"
            style={{ color: theme.text }}
          >
            <ArrowLeft size={14} />
            Kembali
          </button>
        )}

        <div
          className="w-full max-w-md rounded-3xl border p-8 shadow-2xl backdrop-blur-md sm:p-10"
          style={{
            backgroundColor: theme.cardBg,
            borderColor: theme.border,
          }}
        >
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 font-display text-[11px] font-bold uppercase tracking-[0.14em]"
            style={{ borderColor: theme.border, color: theme.accentSoft }}
          >
            <Sparkles size={12} />
            {data.dateLabel || 'Undangan & Surat Spesial'}
          </span>

          <p className="mt-5 font-display text-xs uppercase tracking-[0.16em]" style={{ color: theme.muted }}>
            Untuk {data.recipient || 'Kamu'}
          </p>

          <h1 className="mt-2 font-editorial text-3xl font-semibold italic leading-tight sm:text-4xl">
            {data.title || 'Sepucuk Surat Spesial'}
          </h1>

          <p className="mt-4 text-sm leading-relaxed" style={{ color: theme.muted }}>
            {data.coverNote || 'Ada pesan hangat yang dirangkai khusus untukmu.'}
          </p>

          <button
            type="button"
            onClick={handleOpenLetter}
            className="focus-brand mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 font-display text-xs font-bold uppercase tracking-[0.1em] transition-transform hover:scale-[1.02]"
            style={{
              backgroundColor: theme.accent,
              color: isLightTheme ? '#FFFFFF' : '#0A0A0A',
            }}
          >
            <Heart size={14} fill="currentColor" />
            Buka Surat &amp; Putar Lagu
          </button>

          <p className="mt-4 text-[11px]" style={{ color: theme.muted }}>
            Dari {data.sender || 'Seseorang'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div
      className={`relative overflow-hidden ${
        fullApp ? 'min-h-[100dvh] px-4 py-8 sm:px-6 sm:py-12' : 'rounded-2xl p-4 sm:p-6'
      }`}
      style={{
        backgroundColor: bgSurface,
        backgroundImage: theme.glow,
        color: theme.text,
      }}
    >
      {/* Top Toolbar */}
      <div className="mx-auto mb-5 flex max-w-2xl items-center justify-between gap-3">
        {onExit && fullApp ? (
          <button
            type="button"
            onClick={() => {
              audioEngine.stop()
              onExit()
            }}
            className="focus-brand inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold"
            style={{ borderColor: theme.border, color: theme.text }}
          >
            <ArrowLeft size={13} />
            Keluar
          </button>
        ) : (
          <span
            className="rounded-full border px-3 py-1 font-display text-[10px] font-bold uppercase tracking-[0.12em]"
            style={{ borderColor: theme.border, color: theme.accentSoft }}
          >
            {data.dateLabel || 'Edisi Surat Elegan'}
          </span>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleAudio}
            className="focus-brand inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold"
            style={{
              borderColor: theme.border,
              backgroundColor: isPlaying ? theme.accent : theme.cardBg,
              color: isPlaying ? (isLightTheme ? '#FFFFFF' : '#0A0A0A') : theme.text,
            }}
          >
            {isPlaying ? <Pause size={12} /> : <Play size={12} />}
            {isPlaying ? 'Jeda Lagu' : data.customMusicName || 'Putar Lagu'}
          </button>
          {isPlaying && (
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Nyalakan suara' : 'Bisukan suara'}
              className="focus-brand flex size-8 items-center justify-center rounded-full border"
              style={{ borderColor: theme.border, backgroundColor: theme.cardBg }}
            >
              {isMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
            </button>
          )}
        </div>
      </div>

      {audioMsg && (
        <p className="mx-auto mb-4 max-w-2xl rounded-xl border border-red-400/40 bg-red-500/15 px-3.5 py-2 text-center text-xs text-red-200">
          {audioMsg}
        </p>
      )}

      {/* Main Stationery Sheet */}
      <article
        className={`mx-auto max-w-2xl rounded-3xl border shadow-xl backdrop-blur-md ${
          compact ? 'p-5' : 'p-6 sm:p-10'
        }`}
        style={{
          backgroundColor: theme.cardBg,
          borderColor: theme.border,
        }}
      >
        <div className="flex flex-col items-center text-center">
          <p className="font-display text-[11px] font-bold uppercase tracking-[0.16em]" style={{ color: theme.accentSoft }}>
            Untuk {data.recipient || 'Kamu'}
          </p>

          <h2
            className={`mt-2 font-editorial font-semibold italic leading-tight ${
              compact ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-5xl'
            }`}
          >
            {data.title || 'Ucapan Spesial Untukmu'}
          </h2>

          {data.photoUrl && (
            <figure className="mt-6 w-full max-w-sm">
              <div
                className="overflow-hidden rounded-2xl border p-1.5"
                style={{ borderColor: theme.border }}
              >
                <img
                  src={data.photoUrl}
                  alt={data.photoCaption || data.title || 'Foto kenangan'}
                  className={`w-full rounded-xl object-cover ${
                    compact ? 'aspect-[4/3]' : 'aspect-[4/3] sm:aspect-[16/10]'
                  }`}
                />
              </div>
              {data.photoCaption && (
                <figcaption className="mt-2 font-editorial text-sm italic" style={{ color: theme.muted }}>
                  {data.photoCaption}
                </figcaption>
              )}
            </figure>
          )}
        </div>

        <div
          className="my-6 h-px w-full opacity-40"
          style={{ backgroundColor: theme.border }}
        />

        <div
          className={`space-y-4 whitespace-pre-line leading-relaxed ${
            compact ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
          }`}
        >
          {data.message || 'Tuliskan isi ucapan atau doa hangatmu di sini.'}
        </div>

        {data.closingQuote && (
          <blockquote
            className="mt-6 rounded-2xl border px-4 py-3.5 text-center font-editorial text-base italic sm:text-lg"
            style={{
              borderColor: theme.border,
              color: theme.accentSoft,
            }}
          >
            “{data.closingQuote}”
          </blockquote>
        )}

        <div className="mt-7 flex flex-wrap items-center justify-between gap-2 border-t pt-4 text-xs" style={{ borderColor: theme.border, color: theme.muted }}>
          <span>
            Dengan hangat, <strong style={{ color: theme.text }}>{data.sender || 'Aku'}</strong>
          </span>
          <span>{data.dateLabel || '2026'}</span>
        </div>
      </article>
    </div>
  )
}
