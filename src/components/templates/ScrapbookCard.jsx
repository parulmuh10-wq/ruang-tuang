import React, { useState, useEffect, useRef } from 'react'
import { ArrowLeft, Heart, Music2, Pause, Play, Sparkles } from 'lucide-react'
import { audioEngine } from '../../utils/audioEngine'

export default function ScrapbookCard({
  data,
  compact = false,
  fullApp = false,
  onExit,
}) {
  const [opened, setOpened] = useState(!fullApp)
  const [isPlaying, setIsPlaying] = useState(false)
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
    if (!res.ok) setAudioMsg(res.error || 'Unggah file MP3 di Studio untuk memutar lagu.')
  }

  const handleOpenScrapbook = async () => {
    setOpened(true)
    if (audioUrl) {
      const res = await audioEngine.play('custom', audioUrl)
      if (mountedRef.current) setIsPlaying(res.ok)
    }
  }

  const gridBgStyle = {
    backgroundColor: '#FAF4E6',
    backgroundImage:
      'linear-gradient(to right, rgba(28, 72, 44, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(28, 72, 44, 0.06) 1px, transparent 1px)',
    backgroundSize: '26px 26px',
  }

  if (fullApp && !opened) {
    return (
      <div
        className="relative flex min-h-[100dvh] flex-col items-center justify-center px-6 py-12 text-center text-[#1A2D1F]"
        style={gridBgStyle}
      >
        {onExit && (
          <button
            type="button"
            onClick={() => {
              audioEngine.stop()
              onExit()
            }}
            className="focus-brand absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-[#1A2D1F]/15 bg-white px-4 py-2 text-xs font-bold text-[#1A2D1F] shadow-sm"
          >
            <ArrowLeft size={14} />
            Kembali
          </button>
        )}

        <div className="relative w-full max-w-md rotate-[-1deg] rounded-2xl border border-[#D8D0BE] bg-white p-8 shadow-xl">
          <div
            aria-hidden="true"
            className="mx-auto -mt-12 mb-5 h-7 w-28 rotate-2 rounded-sm bg-[#86D99F]/70 shadow-xs"
          />

          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF5EC] px-3 py-1 text-[11px] font-bold text-[#15803D]">
            <Sparkles size={12} />
            Memory Scrapbook
          </span>

          <h1 className="mt-4 font-editorial text-3xl font-bold italic text-[#1A2D1F] sm:text-4xl">
            Untuk {data.recipient || 'Kamu'}
          </h1>

          <p className="mt-3 text-sm leading-relaxed text-[#4E5E52]">
            {data.coverNote || 'Kumpulan catatan manis & foto kenangan yang siap kamu buka.'}
          </p>

          <button
            type="button"
            onClick={handleOpenScrapbook}
            className="focus-brand mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1DB954] px-6 py-3.5 font-display text-xs font-extrabold uppercase tracking-[0.08em] text-[#07110A] shadow-md transition-transform hover:scale-[1.02]"
          >
            <Heart size={14} fill="currentColor" />
            Buka Scrapbook &amp; Putar Lagu
          </button>

          <p className="mt-4 text-xs text-[#6B7A6F]">Dari {data.sender || 'Aku'}</p>
        </div>
      </div>
    )
  }

  return (
    <div
      className={`text-[#1A2D1F] ${
        fullApp ? 'min-h-[100dvh] px-4 py-8 sm:px-6 sm:py-12' : 'rounded-2xl p-4 sm:p-6'
      }`}
      style={gridBgStyle}
    >
      {/* Top Bar */}
      <div className="mx-auto mb-6 flex max-w-2xl flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {onExit && fullApp && (
            <button
              type="button"
              onClick={() => {
                audioEngine.stop()
                onExit()
              }}
              className="focus-brand inline-flex items-center gap-1.5 rounded-full border border-[#1A2D1F]/15 bg-white px-3.5 py-1.5 text-xs font-bold shadow-xs"
            >
              <ArrowLeft size={13} />
              Keluar
            </button>
          )}
          <span className="rounded-full bg-[#1DB954]/15 px-3 py-1 text-[11px] font-bold text-[#146C35]">
            {data.dateLabel || 'Scrapbook Kenangan'}
          </span>
        </div>

        <button
          type="button"
          onClick={handleToggleAudio}
          className="focus-brand inline-flex items-center gap-2 rounded-full border border-[#1A2D1F]/15 bg-white px-3.5 py-1.5 text-xs font-bold text-[#1A2D1F] shadow-xs hover:border-[#1DB954]"
        >
          <Music2 size={13} className="text-[#15803D]" />
          {isPlaying ? <Pause size={12} /> : <Play size={12} />}
          <span className="max-w-[140px] truncate">
            {isPlaying ? 'Jeda Lagu' : data.customMusicName || 'Putar Lagu'}
          </span>
        </button>
      </div>

      {audioMsg && (
        <p className="mx-auto mb-4 max-w-2xl rounded-xl border border-red-300 bg-red-50 px-3.5 py-2 text-center text-xs font-medium text-red-700">
          {audioMsg}
        </p>
      )}

      <div className="mx-auto grid max-w-2xl grid-cols-1 items-start gap-6 md:grid-cols-12">
        {/* Left: Polaroid Frame with Washi Tape */}
        <div className="md:col-span-5">
          <div className="relative mx-auto max-w-[260px] rotate-[-1.8deg] rounded-xl border border-[#DFD8C8] bg-white p-3 pb-7 shadow-lg">
            <div
              aria-hidden="true"
              className="mx-auto -mt-6 mb-2 h-5 w-20 rotate-1 rounded-xs bg-[#86D99F]/75 shadow-xs"
            />
            {data.photoUrl && (
              <div className="aspect-square overflow-hidden rounded-lg bg-[#EFEAE0]">
                <img
                  src={data.photoUrl}
                  alt={data.photoCaption || data.title || 'Polaroid'}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
            <p className="mt-3 text-center font-editorial text-base font-semibold italic text-[#2B3D2F]">
              {data.photoCaption || `${data.sender || 'Aku'} & ${data.recipient || 'Kamu'}`}
            </p>
          </div>

          {data.closingQuote && (
            <div className="mx-auto mt-5 max-w-[260px] rotate-[1.4deg] rounded-xl border border-[#EAD98B] bg-[#FEF6C7] p-4 shadow-md">
              <p className="font-editorial text-sm font-semibold italic leading-relaxed text-[#453B16]">
                “{data.closingQuote}”
              </p>
            </div>
          )}
        </div>

        {/* Right: Torn/Lined Note Paper */}
        <div
          className={`rounded-2xl border border-[#DFD7C5] bg-white shadow-md md:col-span-7 ${
            compact ? 'p-5' : 'p-6 sm:p-8'
          }`}
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#15803D]">
            Untuk {data.recipient || 'Kamu'}
          </p>
          <h2 className="mt-1 font-editorial text-2xl font-bold italic text-[#1A2D1F] sm:text-3xl">
            {data.title || 'Catatan Kenangan Kita'}
          </h2>

          <div className="my-4 h-px bg-[#ECE6D8]" />

          <div className="space-y-3 whitespace-pre-line text-xs leading-relaxed text-[#38493D] sm:text-sm">
            {data.message || 'Tuliskan cerita hangatmu di sini.'}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-[#ECE6D8] pt-3 text-xs text-[#6B7A6F]">
            <span>
              Dari <strong className="text-[#1A2D1F]">{data.sender || 'Aku'}</strong>
            </span>
            <span>{data.dateLabel || '2026'}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
