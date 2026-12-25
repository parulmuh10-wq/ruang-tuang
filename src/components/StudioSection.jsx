import React, { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Sparkles,
  Upload,
  Trash2,
  Play,
  Pause,
  Volume2,
  Monitor,
  Smartphone,
  Eye,
  RotateCcw,
  Music2,
  Image as ImageIcon,
  FileText,
  Palette,
  AlertCircle,
  Loader2,
} from 'lucide-react'
import PillButton from './ui/PillButton'
import CardRenderer from './CardRenderer'
import {
  MOOD_THEMES,
  MESSAGE_INSPIRATIONS,
  getTemplatesForCategory,
} from '../data/templates'
import {
  compressImageFile,
  formatIDR,
  formatIndonesianDate,
} from '../utils/shareLink'
import {
  isSupabaseConfigured,
  uploadAudioToCloud,
  uploadPhotoToCloud,
  MAX_AUDIO_BYTES,
  MAX_PHOTO_BYTES,
} from '../utils/supabaseClient'
import { audioEngine } from '../utils/audioEngine'

const EDITOR_TABS = [
  { id: 'pesan', label: 'Isi Surat', shortLabel: 'Surat', icon: FileText },
  { id: 'tema', label: 'Tema & Foto', shortLabel: 'Tema', icon: Palette },
  { id: 'musik', label: 'Musik & Amplop', shortLabel: 'Musik', icon: Music2 },
]

export default function StudioSection({
  activeCategory,
  selectedTemplate,
  onSelectTemplate,
  onSwitchStyle,
  cardData,
  onChangeCardData,
  studioTabRequest,
  onResetTemplate,
  onOpenCheckout,
  onOpenCheckStatus,
  onTestRecipient,
}) {
  const [activeTab, setActiveTab] = useState('pesan')
  useEffect(() => {
    if (studioTabRequest?.tab) {
      setActiveTab(studioTabRequest.tab)
    }
  }, [studioTabRequest])
  const [previewDevice, setPreviewDevice] = useState('desktop')
  const [playingTrackId, setPlayingTrackId] = useState(null)
  const [volume, setVolume] = useState(0.55)
  const [audioError, setAudioError] = useState('')
  const [uploadInfo, setUploadInfo] = useState('')
  const [uploadError, setUploadError] = useState('')
  const [inspirationIdx, setInspirationIdx] = useState(0)
  const [spotifyEditTab, setSpotifyEditTab] = useState('tracks')
  const [spotifyTrackIdx, setSpotifyTrackIdx] = useState(0)
  const [trackUploadMsg, setTrackUploadMsg] = useState('')
  const [applyAllMsg, setApplyAllMsg] = useState('')
  const [playingSpotifyIdx, setPlayingSpotifyIdx] = useState(null)
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false)
  const [isUploadingAudio, setIsUploadingAudio] = useState(false)
  const [sparkleTick, setSparkleTick] = useState(0)
  const fileInputRef = useRef(null)
  const trackCoverInputRef = useRef(null)
  const trackAudioInputRef = useRef(null)
  const globalAudioInputRef = useRef(null)
  const quickTrackPhotoIdxRef = useRef(0)
  const quickTrackPhotoInputRef = useRef(null)
  const extra = cardData.extra || {}
  const visibleTemplates = getTemplatesForCategory(activeCategory?.id || 'Anniversary')

  const updateSpotifyTrack = (idx, field, value) => {
    onChangeCardData((prev) => {
      const list = Array.isArray(prev.extra?.tracks) ? [...prev.extra.tracks] : []
      if (!list[idx]) return prev
      list[idx] = { ...list[idx], [field]: value }
      return {
        ...prev,
        ...(idx === 0 && field === 'title' ? { title: value } : {}),
        ...(idx === 0 && field === 'lyrics' ? { message: value } : {}),
        ...(idx === 0 && field === 'cover' ? { photoUrl: value } : {}),
        extra: { ...(prev.extra || {}), tracks: list },
      }
    })
  }

  const updateSpotifyTrackMulti = (idx, patch) => {
    onChangeCardData((prev) => {
      const list = Array.isArray(prev.extra?.tracks) ? [...prev.extra.tracks] : []
      if (!list[idx]) return prev
      list[idx] = { ...list[idx], ...patch }
      return {
        ...prev,
        ...(idx === 0 && patch.cover !== undefined ? { photoUrl: patch.cover } : {}),
        extra: { ...(prev.extra || {}), tracks: list },
      }
    })
  }

  const handleTrackCoverUpload = async (idx, file) => {
    if (!file) return
    setTrackUploadMsg('')
    setUploadError('')
    if (!file.type.startsWith('image/')) {
      setUploadError('Pilih berkas gambar (JPG, PNG, atau WebP).')
      return
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setUploadError('Ukuran foto maksimal 5 MB.')
      return
    }

    if (isSupabaseConfigured) {
      setIsUploadingPhoto(true)
      setTrackUploadMsg(`Mengunggah foto Track ${idx + 1} ke cloud...`)
      try {
        const publicUrl = await uploadPhotoToCloud(file)
        updateSpotifyTrack(idx, 'cover', publicUrl)
        const note = `Foto Track ${idx + 1} tersimpan di cloud & siap dibuka di HP penerima.`
        setTrackUploadMsg(note)
        setUploadInfo(note)
        setIsUploadingPhoto(false)
        return
      } catch (err) {
        setUploadError(`Upload cloud gagal (${err.message}). Menggunakan pratinjau lokal.`)
        setIsUploadingPhoto(false)
      }
    }

    try {
      const compressed = await compressImageFile(file)
      const kb = Math.round((compressed.length / 1024) * 10) / 10
      updateSpotifyTrack(idx, 'cover', compressed)
      const note =
        compressed.length <= 28000
          ? `Foto Track ${idx + 1} diperbarui (${kb} KB) & ikut tertanam di link.`
          : `Foto Track ${idx + 1} tersimpan lokal (${kb} KB). Untuk lintas perangkat, gunakan foto lebih ringan.`
      setTrackUploadMsg(note)
      setUploadInfo(note)
    } catch (err) {
      setUploadError(err.message || 'Gagal memproses foto.')
    }
  }

  const handleTrackAudioUpload = async (idx, file) => {
    if (!file) return
    setAudioError('')
    setTrackUploadMsg('')
    if (!file.type.startsWith('audio/') && !/\.(mp3|m4a|wav|ogg|aac)$/i.test(file.name)) {
      setAudioError('Pilih berkas audio (MP3, M4A, WAV, atau OGG).')
      return
    }
    if (file.size > MAX_AUDIO_BYTES) {
      setAudioError('Ukuran file audio maksimal 15 MB.')
      return
    }

    if (isSupabaseConfigured) {
      setIsUploadingAudio(true)
      setTrackUploadMsg(`Mengunggah "${file.name}" ke cloud...`)
      try {
        const publicUrl = await uploadAudioToCloud(file)
        updateSpotifyTrackMulti(idx, {
          musicId: 'custom',
          customAudioUrl: publicUrl,
          customAudioName: file.name,
        })
        setTrackUploadMsg(`Lagu "${file.name}" berhasil disimpan & ikut terkirim ke link penerima!`)
        setIsUploadingAudio(false)
        return
      } catch (err) {
        setAudioError(`Upload audio gagal: ${err.message || 'coba lagi.'}`)
        setTrackUploadMsg('')
        setIsUploadingAudio(false)
        return
      }
    }

    const objUrl = URL.createObjectURL(file)
    updateSpotifyTrackMulti(idx, {
      musicId: 'custom',
      customAudioUrl: objUrl,
      customAudioName: file.name,
    })
    setTrackUploadMsg(`Lagu "${file.name}" dimuat untuk Track ${idx + 1} (aktif di perangkat ini).`)
  }

  const handleGlobalAudioUpload = async (file) => {
    if (!file) return
    setAudioError('')
    if (!file.type.startsWith('audio/') && !/\.(mp3|m4a|wav|ogg|aac)$/i.test(file.name)) {
      setAudioError('Pilih berkas audio (MP3, M4A, WAV, atau OGG).')
      return
    }
    if (file.size > MAX_AUDIO_BYTES) {
      setAudioError('Ukuran file audio maksimal 15 MB.')
      return
    }

    if (isSupabaseConfigured) {
      setIsUploadingAudio(true)
      setApplyAllMsg('Mengunggah audio ke cloud...')
      try {
        const publicUrl = await uploadAudioToCloud(file)
        onChangeCardData((prev) => ({
          ...prev,
          musicId: 'custom',
          customMusicUrl: publicUrl,
          customMusicName: file.name,
        }))
        setApplyAllMsg(`"${file.name}" siap diterapkan & dibagikan ke penerima!`)
        setPlayingTrackId(null)
        audioEngine.stop()
        setIsUploadingAudio(false)
        return
      } catch (err) {
        setAudioError(`Upload audio gagal: ${err.message || 'coba lagi.'}`)
        setApplyAllMsg('')
        setIsUploadingAudio(false)
        return
      }
    }

    const objUrl = URL.createObjectURL(file)
    onChangeCardData((prev) => ({
      ...prev,
      musicId: 'custom',
      customMusicUrl: objUrl,
      customMusicName: file.name,
    }))
    setPlayingTrackId(null)
    audioEngine.stop()
  }

  const handleApplyMusicToAllTracks = () => {
    setAudioError('')
    const globalUrl = (cardData.customMusicUrl || '').trim()
    if (!globalUrl) {
      setAudioError('Unggah file MP3/audio atau masukkan link lagu utama terlebih dahulu.')
      return
    }
    onChangeCardData((prev) => {
      const list = Array.isArray(prev.extra?.tracks)
        ? prev.extra.tracks.map((tr) => ({
            ...tr,
            musicId: 'custom',
            customAudioUrl: prev.customMusicUrl || '',
            customAudioName: prev.customMusicName || 'Audio Pilihan',
          }))
        : []
      return {
        ...prev,
        musicId: 'custom',
        extra: { ...(prev.extra || {}), tracks: list },
      }
    })
    setApplyAllMsg('Lagu berhasil diterapkan ke semua 4 track.')
    setTimeout(() => setApplyAllMsg(''), 3000)
  }

  const handleAuditionSpotifyTrack = async (idx) => {
    setAudioError('')
    setTrackUploadMsg('')
    if (playingSpotifyIdx === idx) {
      audioEngine.stop()
      setPlayingSpotifyIdx(null)
      return
    }
    const tr = extra.tracks?.[idx]
    if (!tr) return
    const cUrl = (tr.customAudioUrl || cardData.customMusicUrl || '').trim()
    const res = await audioEngine.play('custom', cUrl)
    if (!res.ok) {
      setAudioError(res.error || 'Unggah file MP3/audio untuk track ini terlebih dahulu.')
      setPlayingSpotifyIdx(null)
      return
    }
    audioEngine.setVolume(volume)
    setPlayingTrackId(null)
    setPlayingSpotifyIdx(idx)
  }

  const updateVoucher = (idx, field, value) => {
    onChangeCardData((prev) => {
      const list = Array.isArray(prev.extra?.vouchers) ? [...prev.extra.vouchers] : []
      if (!list[idx]) return prev
      list[idx] = { ...list[idx], [field]: value }
      return {
        ...prev,
        extra: { ...(prev.extra || {}), vouchers: list },
      }
    })
  }

  const updateField = (key, value) => {
    onChangeCardData((prev) => {
      const next = { ...prev, [key]: value }
      if (prev.extra) {
        const extraPatch = {}
        if (key === 'recipient') {
          extraPatch.albumLabel = value.trim() ? `Untuk ${value.trim()}` : ''
        }
        if (key === 'sender') {
          extraPatch.artistName = value
        }
        if (Object.keys(extraPatch).length > 0) {
          next.extra = { ...prev.extra, ...extraPatch }
        }
      }
      return next
    })
  }

  const updateExtraField = (key, value) => {
    onChangeCardData((prev) => ({
      ...prev,
      extra: { ...(prev.extra || {}), [key]: value },
    }))
  }

  const handleDateChange = (iso) => {
    onChangeCardData((prev) => ({
      ...prev,
      date: iso,
      dateLabel: formatIndonesianDate(iso),
    }))
  }

  const handleGenerateInspiration = () => {
    const categoryPool =
      MESSAGE_INSPIRATIONS[activeCategory?.id] ||
      MESSAGE_INSPIRATIONS[selectedTemplate.category] ||
      MESSAGE_INSPIRATIONS.Anniversary
    const chosen = categoryPool[inspirationIdx % categoryPool.length]
    setInspirationIdx((i) => i + 1)
    onChangeCardData((prev) => ({
      ...prev,
      title: chosen.title,
      coverNote: chosen.coverNote,
      message: chosen.message,
      closingQuote: chosen.closingQuote,
    }))
  }

  const handleToggleTrackPlay = async () => {
    setAudioError('')
    if (playingTrackId === 'custom') {
      audioEngine.stop()
      setPlayingTrackId(null)
      return
    }
    const res = await audioEngine.play('custom', cardData.customMusicUrl)
    if (!res.ok) {
      setAudioError(res.error || 'Tidak dapat memutar audio.')
      setPlayingTrackId(null)
      return
    }
    audioEngine.setVolume(volume)
    setPlayingSpotifyIdx(null)
    setPlayingTrackId('custom')
    updateField('musicId', 'custom')
  }

  const handleVolumeChange = (nextVal) => {
    const num = Number(nextVal)
    setVolume(num)
    audioEngine.setVolume(num)
  }

  const handleFileUpload = async (file) => {
    if (!file) return
    setUploadError('')
    setUploadInfo('')
    if (!file.type.startsWith('image/')) {
      setUploadError('Pilih berkas gambar (JPG, PNG, atau WebP).')
      return
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setUploadError('Ukuran foto maksimal 5 MB.')
      return
    }

    if (isSupabaseConfigured) {
      setIsUploadingPhoto(true)
      setUploadInfo('Mengunggah foto utama ke cloud...')
      try {
        const publicUrl = await uploadPhotoToCloud(file)
        onChangeCardData((prev) => {
          const list = Array.isArray(prev.extra?.tracks) ? [...prev.extra.tracks] : []
          if (list[0]) {
            list[0] = { ...list[0], cover: publicUrl }
          }
          return {
            ...prev,
            photoUrl: publicUrl,
            extra: prev.extra ? { ...prev.extra, tracks: list } : prev.extra,
          }
        })
        setUploadInfo('Foto utama & Track 1 tersimpan di cloud & siap dibuka di HP penerima.')
        setIsUploadingPhoto(false)
        return
      } catch (err) {
        setUploadError(`Upload cloud gagal (${err.message}). Menggunakan pratinjau lokal.`)
        setIsUploadingPhoto(false)
      }
    }

    try {
      const compressed = await compressImageFile(file)
      const kb = Math.round((compressed.length / 1024) * 10) / 10
      onChangeCardData((prev) => {
        const list = Array.isArray(prev.extra?.tracks) ? [...prev.extra.tracks] : []
        if (list[0]) {
          list[0] = { ...list[0], cover: compressed }
        }
        return {
          ...prev,
          photoUrl: compressed,
          extra: prev.extra ? { ...prev.extra, tracks: list } : prev.extra,
        }
      })
      if (compressed.length <= 28000) {
        setUploadInfo(`Foto utama & Track 1 dikompresi (${kb} KB) dan siap ikut tertanam di link unik.`)
      } else {
        setUploadInfo(
          `Foto tersimpan lokal (${kb} KB). Untuk tampil lintas perangkat di link unik, gunakan foto lebih ringan atau tautan gambar.`
        )
      }
    } catch (err) {
      setUploadError(err.message || 'Gagal memproses gambar.')
    }
  }

  const inputClass =
    'w-full rounded-2xl border border-[#DFCFD3] bg-white px-4 py-3 text-sm text-maroon-deep placeholder:text-[#9D858C] transition-colors focus:border-maroon-mauve focus:outline-none focus:ring-2 focus:ring-maroon-mauve/15'
  const labelClass =
    'mb-1.5 block font-display text-[11px] font-bold uppercase tracking-[0.12em] text-[#654B53]'

  return (
    <section
      id="studio"
      className="border-t border-[#F2E7E9] bg-white px-4 py-16 text-maroon-deep sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        {/* Studio Header */}
        <div className="mb-10 flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:items-end sm:text-left">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-maroon-mauve">
              Studio Interaktif
            </span>
            <h2 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-maroon-deep sm:text-4xl">
              Editor Kartu <span className="text-maroon-gradient">tertaut</span>
            </h2>
            <p className="mt-1.5 text-sm text-[#654B53] sm:text-base">
              Ubah teks, foto &amp; upload MP3 di sebelah kiri — hasil langsung tampil real-time di
              sebelah kanan.
            </p>
          </div>
          <span className="inline-flex w-fit items-center rounded-full border border-[#EED5DA] bg-[#FAF0F2] px-4 py-2 text-xs font-bold tabular-nums text-maroon-plum">
            Harga tetap {formatIDR(selectedTemplate.price)} · Bayar QRIS
          </span>
        </div>

        {/* Side-by-Side Editor Grid */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left Panel: Clean White Editor Card */}
          <div className="overflow-hidden rounded-3xl border border-[#ECE0E2] bg-white text-maroon-deep shadow-[0_8px_30px_rgba(36,10,19,0.05)] lg:col-span-5">
            {/* Template & Quick Style Switcher Strip */}
            <div className="space-y-3 border-b border-[#F2E7E9] bg-[#FCF9FA] p-5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-display text-[10px] font-bold uppercase tracking-[0.14em] text-[#7D6068]">
                    Kategori {activeCategory?.label || 'Umum'}
                  </p>
                  <p className="mt-0.5 font-display text-base font-extrabold text-maroon-deep">
                    {selectedTemplate.name}
                  </p>
                </div>
                <span className="rounded-full bg-[#FAF0F2] px-3 py-1 font-display text-[11px] font-bold text-maroon-plum tabular-nums">
                  {formatIDR(selectedTemplate.price)}
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Ganti gaya kartu">
                {visibleTemplates.map((tpl) => {
                  const isCurrent = tpl.id === selectedTemplate.id
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => (onSwitchStyle ? onSwitchStyle(tpl) : onSelectTemplate?.(tpl))}
                      className={`focus-brand rounded-full px-3.5 py-1.5 text-[11px] font-bold transition-all ${
                        isCurrent
                          ? 'bg-maroon-plum text-white shadow-xs'
                          : 'border border-[#E6D6D9] bg-white text-[#5E444C] hover:border-maroon-mauve hover:text-maroon-deep'
                      }`}
                    >
                      {tpl.shortName || tpl.name}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Editor Tabs */}
            <div
              role="tablist"
              aria-label="Bagian editor"
              className="grid grid-cols-3 gap-1 border-b border-[#F2E7E9] bg-[#F7EFF1] p-2"
            >
              {EDITOR_TABS.map((tab) => {
                const Icon = tab.icon
                const isActive = activeTab === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={`focus-ember relative flex items-center justify-center gap-1.5 rounded-2xl px-2 py-2.5 font-display text-[11px] font-bold uppercase tracking-[0.06em] transition-colors ${
                      isActive ? 'text-white' : 'text-[#654B53] hover:text-maroon-deep'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="studioTabPill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-2xl bg-maroon-plum shadow-xs"
                      />
                    )}
                    <Icon size={13} className="relative z-10 shrink-0" />
                    <span className="relative z-10 sm:hidden">{tab.shortLabel}</span>
                    <span className="relative z-10 hidden sm:inline whitespace-nowrap">{tab.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Tab Form Body */}
            <div className="space-y-5 p-5 sm:p-6">
              {activeTab === 'pesan' && (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="field-sender" className={labelClass}>
                        Nama Pengirim
                      </label>
                      <input
                        id="field-sender"
                        type="text"
                        value={cardData.sender}
                        onChange={(e) => updateField('sender', e.target.value)}
                        placeholder="Misal: Raka"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="field-recipient" className={labelClass}>
                        Nama Penerima
                      </label>
                      <input
                        id="field-recipient"
                        type="text"
                        value={cardData.recipient}
                        onChange={(e) => updateField('recipient', e.target.value)}
                        placeholder="Misal: Nadia"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="field-title" className={labelClass}>
                      Judul Ucapan
                    </label>
                    <input
                      id="field-title"
                      type="text"
                      value={cardData.title}
                      onChange={(e) => updateField('title', e.target.value)}
                      placeholder="Judul utama surat digitalmu"
                      className={inputClass}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="field-date" className={labelClass}>
                        Tanggal Spesial
                      </label>
                      <input
                        id="field-date"
                        type="date"
                        value={cardData.date || ''}
                        onChange={(e) => handleDateChange(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="field-datelabel" className={labelClass}>
                        Label Tanggal
                      </label>
                      <input
                        id="field-datelabel"
                        type="text"
                        value={cardData.dateLabel}
                        onChange={(e) => updateField('dateLabel', e.target.value)}
                        placeholder="Misal: Malam Ini"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label htmlFor="field-message" className="font-display text-[11px] font-bold uppercase tracking-[0.12em] text-[#654B53]">
                        Isi Pesan
                      </label>
                      <button
                        type="button"
                        onClick={handleGenerateInspiration}
                        className="focus-brand inline-flex items-center gap-1.5 rounded-full border border-[#EED5DA] bg-[#FAF0F2] px-3 py-1 font-display text-[10px] font-bold uppercase tracking-[0.08em] text-maroon-plum transition-colors hover:bg-maroon-plum hover:text-white"
                      >
                        <Sparkles size={11} />
                        Inspirasi Kata-kata
                      </button>
                    </div>
                    <textarea
                      id="field-message"
                      rows={6}
                      value={cardData.message}
                      onChange={(e) => updateField('message', e.target.value)}
                      placeholder="Tuangkan perasaan dan ceritamu di sini..."
                      className={`${inputClass} resize-y leading-relaxed`}
                    />
                  </div>

                  <div>
                    <label htmlFor="field-quote" className={labelClass}>
                      Kutipan Penutup
                    </label>
                    <input
                      id="field-quote"
                      type="text"
                      value={cardData.closingQuote}
                      onChange={(e) => updateField('closingQuote', e.target.value)}
                      placeholder="Satu kalimat manis di akhir surat"
                      className={inputClass}
                    />
                  </div>

                  {/* Pengaturan Khusus Template Spotify */}
                  {selectedTemplate.layout === 'spotify' && (
                    <div className="space-y-4 rounded-2xl border border-[#EDE0E2] bg-[#FCF9FA] p-4">
                      <p className="font-display text-[11px] font-bold uppercase tracking-[0.12em] text-maroon-plum">
                        Pengaturan Gaya Spotify Wrapped (6 Slide)
                      </p>

                      {/* Mini sub-tabs */}
                      <div className="grid grid-cols-3 gap-1 rounded-xl border border-[#EDE0E2] bg-white p-1">
                        {[
                          { id: 'tracks', label: '4 Track' },
                          { id: 'vouchers', label: 'Voucher' },
                          { id: 'wrapped', label: 'Wrapped' },
                        ].map((st) => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => setSpotifyEditTab(st.id)}
                            className={`focus-ember rounded-lg py-1.5 font-display text-[10px] font-bold uppercase tracking-[0.06em] transition-colors ${
                              spotifyEditTab === st.id
                                ? 'bg-maroon-plum text-white'
                                : 'text-[#654B53] hover:text-maroon-deep'
                            }`}
                          >
                            {st.label}
                          </button>
                        ))}
                      </div>

                      {spotifyEditTab === 'tracks' && Array.isArray(extra.tracks) && (
                        <div className="space-y-3">
                          <div className="flex flex-wrap gap-1.5">
                            {extra.tracks.map((tr, i) => (
                              <button
                                key={tr.id}
                                type="button"
                                onClick={() => setSpotifyTrackIdx(i)}
                                className={`focus-ember rounded-full px-3 py-1 text-[10px] font-bold uppercase ${
                                  spotifyTrackIdx === i
                                    ? 'bg-maroon-plum text-white'
                                    : 'border border-[#E6D6D9] bg-white text-[#654B53] hover:border-maroon-mauve'
                                }`}
                              >
                                Track {i + 1}
                              </button>
                            ))}
                          </div>

                          {extra.tracks[spotifyTrackIdx] && (
                            <div className="space-y-3 rounded-2xl border border-[#EDE0E2] bg-white p-3.5">
                              {/* Foto Cover Per Track (Upload + URL) */}
                              <div className="flex items-center gap-3">
                                <img
                                  src={
                                    extra.tracks[spotifyTrackIdx].cover ||
                                    cardData.photoUrl ||
                                    './images/tpl-anniversary.jpg'
                                  }
                                  alt={`Cover Track ${spotifyTrackIdx + 1}`}
                                  className="h-14 w-14 shrink-0 rounded-xl object-cover ring-1 ring-[#ECE0E2]"
                                />
                                <div className="min-w-0 flex-1 space-y-1.5">
                                  <input
                                    ref={trackCoverInputRef}
                                    type="file"
                                    accept="image/*"
                                    className="sr-only"
                                    onChange={(e) => {
                                      handleTrackCoverUpload(spotifyTrackIdx, e.target.files?.[0])
                                      e.target.value = ''
                                    }}
                                  />
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <button
                                      type="button"
                                      disabled={isUploadingPhoto}
                                      onClick={() => trackCoverInputRef.current?.click()}
                                      className="focus-ember inline-flex items-center gap-1 rounded-full bg-maroon-plum px-3 py-1.5 font-display text-[10px] font-bold uppercase tracking-[0.06em] text-white hover:bg-maroon-mauve disabled:opacity-60"
                                    >
                                      {isUploadingPhoto ? (
                                        <Loader2 size={11} className="animate-spin" />
                                      ) : (
                                        <Upload size={11} />
                                      )}
                                      {isUploadingPhoto ? 'Mengunggah...' : 'Ganti Foto'}
                                    </button>
                                    <span className="text-[10px] text-[#7D6068]">
                                      Cover Track {spotifyTrackIdx + 1}
                                    </span>
                                  </div>
                                  <input
                                    type="url"
                                    value={
                                      extra.tracks[spotifyTrackIdx].cover?.startsWith('data:')
                                        ? ''
                                        : extra.tracks[spotifyTrackIdx].cover || ''
                                    }
                                    onChange={(e) =>
                                      updateSpotifyTrack(spotifyTrackIdx, 'cover', e.target.value)
                                    }
                                    placeholder="Atau paste URL foto cover"
                                    aria-label="URL cover track"
                                    className="w-full rounded-xl border border-[#DFCFD3] bg-[#FCF9FA] px-3 py-1.5 text-xs text-maroon-deep placeholder:text-[#9D858C] focus:border-maroon-mauve focus:outline-none"
                                  />
                                </div>
                              </div>

                              <input
                                type="text"
                                value={extra.tracks[spotifyTrackIdx].title || ''}
                                onChange={(e) =>
                                  updateSpotifyTrack(spotifyTrackIdx, 'title', e.target.value)
                                }
                                placeholder="Judul Track"
                                aria-label="Judul track Spotify"
                                className={inputClass}
                              />

                              <textarea
                                rows={4}
                                value={extra.tracks[spotifyTrackIdx].lyrics || ''}
                                onChange={(e) =>
                                  updateSpotifyTrack(spotifyTrackIdx, 'lyrics', e.target.value)
                                }
                                placeholder="Tulis lirik / surat (enter untuk baris baru)"
                                aria-label="Lirik track Spotify"
                                className={`${inputClass} resize-y`}
                              />

                              {/* Upload Lagu Track Ini (Langsung dari File Pembeli) */}
                              <div className="space-y-2.5 rounded-xl border border-[#EFE2E4] bg-[#FCF9FA] p-3">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-display text-[10px] font-bold uppercase tracking-[0.1em] text-maroon-plum">
                                    Lagu Track {spotifyTrackIdx + 1} (Upload MP3)
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleAuditionSpotifyTrack(spotifyTrackIdx)}
                                    className="focus-ember inline-flex items-center gap-1 rounded-full bg-maroon-plum px-2.5 py-1 text-[10px] font-bold text-white hover:bg-maroon-mauve"
                                  >
                                    {playingSpotifyIdx === spotifyTrackIdx ? (
                                      <Pause size={10} />
                                    ) : (
                                      <Play size={10} />
                                    )}
                                    {playingSpotifyIdx === spotifyTrackIdx ? 'Jeda' : 'Tes Lagu'}
                                  </button>
                                </div>

                                <input
                                  ref={trackAudioInputRef}
                                  type="file"
                                  accept="audio/*,.mp3,.m4a,.wav,.ogg"
                                  className="sr-only"
                                  onChange={(e) => {
                                    handleTrackAudioUpload(spotifyTrackIdx, e.target.files?.[0])
                                    e.target.value = ''
                                  }}
                                />

                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <button
                                      type="button"
                                      disabled={isUploadingAudio}
                                      onClick={() => trackAudioInputRef.current?.click()}
                                      className="focus-ember inline-flex items-center gap-1.5 rounded-full border border-[#EED5DA] bg-white px-3 py-1.5 text-[10px] font-bold text-maroon-plum hover:bg-maroon-plum hover:text-white disabled:opacity-60"
                                    >
                                      {isUploadingAudio ? (
                                        <Loader2 size={11} className="animate-spin" />
                                      ) : (
                                        <Upload size={11} />
                                      )}
                                      {isUploadingAudio ? 'Mengunggah...' : 'Upload MP3 / Audio'}
                                    </button>
                                    {extra.tracks[spotifyTrackIdx].customAudioName && (
                                      <span className="max-w-[140px] truncate text-[10px] text-[#5E444C]">
                                        {extra.tracks[spotifyTrackIdx].customAudioName}
                                      </span>
                                    )}
                                    {extra.tracks[spotifyTrackIdx].customAudioUrl && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          if (playingSpotifyIdx === spotifyTrackIdx) {
                                            audioEngine.stop()
                                            setPlayingSpotifyIdx(null)
                                          }
                                          updateSpotifyTrackMulti(spotifyTrackIdx, {
                                            musicId: 'custom',
                                            customAudioUrl: '',
                                            customAudioName: '',
                                          })
                                          setTrackUploadMsg('')
                                        }}
                                        aria-label="Hapus audio track ini"
                                        className="rounded-full bg-[#EFE2E4] p-1 text-[#654B53] hover:bg-red-100 hover:text-red-700"
                                      >
                                        <Trash2 size={11} />
                                      </button>
                                    )}
                                  </div>

                                  <div className="flex items-center gap-1.5">
                                    <span className="text-[10px] text-[#7D6068]">Durasi (dtk):</span>
                                    <input
                                      type="number"
                                      min={15}
                                      max={600}
                                      value={extra.tracks[spotifyTrackIdx].durationSec || 48}
                                      onChange={(e) =>
                                        updateSpotifyTrack(
                                          spotifyTrackIdx,
                                          'durationSec',
                                          Number(e.target.value) || 48
                                        )
                                      }
                                      placeholder="48"
                                      aria-label="Durasi track detik"
                                      className="w-16 rounded-xl border border-[#DFCFD3] bg-white px-2.5 py-1.5 text-center text-xs text-maroon-deep focus:border-maroon-mauve focus:outline-none"
                                    />
                                  </div>
                                </div>

                                <input
                                  type="url"
                                  value={
                                    extra.tracks[spotifyTrackIdx].customAudioUrl?.startsWith('blob:')
                                      ? ''
                                      : extra.tracks[spotifyTrackIdx].customAudioUrl || ''
                                  }
                                  onChange={(e) =>
                                    updateSpotifyTrackMulti(spotifyTrackIdx, {
                                      musicId: 'custom',
                                      customAudioUrl: e.target.value,
                                      customAudioName: e.target.value ? 'Audio URL' : '',
                                    })
                                  }
                                  placeholder="Atau link langsung https://.../lagu.mp3"
                                  aria-label="URL audio track kustom"
                                  className="w-full rounded-xl border border-[#DFCFD3] bg-white px-3 py-2 text-xs text-maroon-deep placeholder:text-[#9D858C] focus:border-maroon-mauve focus:outline-none"
                                />
                                <p className="text-[10px] leading-relaxed text-[#7D6068]">
                                  Upload langsung file MP3/M4A/WAV/OGG (maks 15 MB) — otomatis ikut berbunyi di HP penerima.
                                </p>
                              </div>

                              {trackUploadMsg && (
                                <p className="rounded-xl border border-[#EED5DA] bg-[#FAF0F2] px-3 py-2 text-[11px] font-medium text-maroon-plum">
                                  {trackUploadMsg}
                                </p>
                              )}

                              {audioError && (
                                <p className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11px] text-red-700">
                                  <AlertCircle size={13} className="mt-0.5 shrink-0" />
                                  <span>{audioError}</span>
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {spotifyEditTab === 'vouchers' && Array.isArray(extra.vouchers) && (
                        <div className="space-y-2.5">
                          {extra.vouchers.map((vc, idx) => (
                            <div
                              key={vc.id}
                              className="space-y-2 rounded-xl border border-[#EDE0E2] bg-white p-3"
                            >
                              <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#7D6068]">
                                Voucher #{idx + 1}
                              </span>
                              <div className="grid grid-cols-2 gap-2">
                                <input
                                  type="text"
                                  value={vc.tag || ''}
                                  onChange={(e) => updateVoucher(idx, 'tag', e.target.value)}
                                  placeholder="Tag (Sweet Treat)"
                                  className={inputClass}
                                />
                                <input
                                  type="text"
                                  value={vc.title || ''}
                                  onChange={(e) => updateVoucher(idx, 'title', e.target.value)}
                                  placeholder="Judul voucher"
                                  className={inputClass}
                                />
                              </div>
                              <input
                                type="text"
                                value={vc.desc || ''}
                                onChange={(e) => updateVoucher(idx, 'desc', e.target.value)}
                                placeholder="Deskripsi singkat voucher"
                                className={inputClass}
                              />
                            </div>
                          ))}
                        </div>
                      )}

                      {spotifyEditTab === 'wrapped' && (
                        <div className="space-y-3">
                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                              <label htmlFor="field-pl-title" className={labelClass}>
                                Judul Playlist
                              </label>
                              <input
                                id="field-pl-title"
                                type="text"
                                value={extra.playlistTitle || ''}
                                onChange={(e) => updateExtraField('playlistTitle', e.target.value)}
                                placeholder="Our Story"
                                className={inputClass}
                              />
                            </div>
                            <div>
                              <label htmlFor="field-since-date" className={labelClass}>
                                Tanggal Jadian / Mulai
                              </label>
                              <input
                                id="field-since-date"
                                type="date"
                                value={extra.sinceDate || ''}
                                onChange={(e) => updateExtraField('sinceDate', e.target.value)}
                                className={inputClass}
                              />
                            </div>
                          </div>

                          <div>
                            <label htmlFor="field-pl-desc" className={labelClass}>
                              Deskripsi Playlist
                            </label>
                            <textarea
                              id="field-pl-desc"
                              rows={2}
                              value={extra.playlistDesc || ''}
                              onChange={(e) => updateExtraField('playlistDesc', e.target.value)}
                              className={`${inputClass} resize-y`}
                            />
                          </div>

                          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <input
                              type="text"
                              value={extra.topMood || ''}
                              onChange={(e) => updateExtraField('topMood', e.target.value)}
                              placeholder="Top Mood (Tenang & Nyaman)"
                              aria-label="Top Mood"
                              className={inputClass}
                            />
                            <input
                              type="text"
                              value={extra.topActivity || ''}
                              onChange={(e) => updateExtraField('topActivity', e.target.value)}
                              placeholder="Top Activity"
                              aria-label="Top Activity"
                              className={inputClass}
                            />
                          </div>

                          <div>
                            <label htmlFor="field-sp-wa" className={labelClass}>
                              Nomor WhatsApp Balasan
                            </label>
                            <input
                              id="field-sp-wa"
                              type="text"
                              value={extra.whatsappNumber || ''}
                              onChange={(e) => updateExtraField('whatsappNumber', e.target.value)}
                              placeholder="Contoh: 081234567890 atau 6281234567890"
                              className={inputClass}
                            />
                            <p className="mt-1 text-[11px] text-[#7D6068]">
                              Isi nomor WA kamu agar balasan pasangan di slide Wrapped langsung masuk ke WhatsApp-mu.
                            </p>
                          </div>

                          <div className="space-y-2.5 border-t border-[#EDE0E2] pt-3">
                            <span className={labelClass}>Teks Layar Pembuka Penerima</span>
                            <input
                              type="text"
                              value={extra.introEyebrow || ''}
                              onChange={(e) => updateExtraField('introEyebrow', e.target.value)}
                              placeholder="Special Wrapped • 2026"
                              aria-label="Label atas intro penerima"
                              className={inputClass}
                            />
                            <input
                              type="text"
                              value={extra.introTitle || ''}
                              onChange={(e) => updateExtraField('introTitle', e.target.value)}
                              placeholder="Happy Anniversary"
                              aria-label="Judul intro penerima"
                              className={inputClass}
                            />
                            <input
                              type="text"
                              value={extra.introSubtitle || ''}
                              onChange={(e) => updateExtraField('introSubtitle', e.target.value)}
                              placeholder="Sudah siap lihat Wrapped & playlist spesial kita?"
                              aria-label="Subjudul intro penerima"
                              className={inputClass}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Pengaturan Khusus Gaya Undangan Diantar Gojek */}
                  {selectedTemplate.layout === 'ojol' && (
                    <div className="space-y-3.5 rounded-2xl border border-[#CBEBD0] bg-[#F4FBF5] p-4">
                      <p className="font-display text-[11px] font-bold uppercase tracking-[0.12em] text-[#00880F]">
                        Pengaturan Cerita Driver Gojek
                      </p>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label htmlFor="field-driver-name" className={labelClass}>
                            Nama Driver
                          </label>
                          <input
                            id="field-driver-name"
                            type="text"
                            value={extra.driverName || ''}
                            onChange={(e) => updateExtraField('driverName', e.target.value)}
                            placeholder="Bang Jek"
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label htmlFor="field-driver-plate" className={labelClass}>
                            Plat Nomor Lucu
                          </label>
                          <input
                            id="field-driver-plate"
                            type="text"
                            value={extra.driverPlate || ''}
                            onChange={(e) => updateExtraField('driverPlate', e.target.value)}
                            placeholder="B 2026 NKH"
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="field-driver-chat1" className={labelClass}>
                          Chat Driver 1 (Saat Tiba)
                        </label>
                        <textarea
                          id="field-driver-chat1"
                          rows={2}
                          value={extra.driverChat1 || ''}
                          onChange={(e) => updateExtraField('driverChat1', e.target.value)}
                          placeholder="Permisi Kak, saya udah di depan rumah ya 👋"
                          className={`${inputClass} resize-y`}
                        />
                      </div>

                      <div>
                        <label htmlFor="field-driver-chat2" className={labelClass}>
                          Chat Driver 2 (Titipan Pesan)
                        </label>
                        <textarea
                          id="field-driver-chat2"
                          rows={2}
                          value={extra.driverChat2 || ''}
                          onChange={(e) => updateExtraField('driverChat2', e.target.value)}
                          placeholder="Katanya pengirim wajib datang & doain selalu 🛵💌"
                          className={`${inputClass} resize-y`}
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label htmlFor="field-ojol-loc" className={labelClass}>
                            Waktu / Lokasi Acara
                          </label>
                          <input
                            id="field-ojol-loc"
                            type="text"
                            value={extra.eventLocation || ''}
                            onChange={(e) => updateExtraField('eventLocation', e.target.value)}
                            placeholder="Sabtu, 24 Des · 10.00 WIB"
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label htmlFor="field-ojol-fee" className={labelClass}>
                            Catatan Ongkir Resi
                          </label>
                          <input
                            id="field-ojol-fee"
                            type="text"
                            value={extra.deliveryFeeNote || ''}
                            onChange={(e) => updateExtraField('deliveryFeeNote', e.target.value)}
                            placeholder="Gratis Ongkir · Dibayar Doa"
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="field-ojol-wa" className={labelClass}>
                          Nomor WhatsApp RSVP / Balasan
                        </label>
                        <input
                          id="field-ojol-wa"
                          type="text"
                          value={extra.whatsappNumber || ''}
                          onChange={(e) => updateExtraField('whatsappNumber', e.target.value)}
                          placeholder="Contoh: 081234567890"
                          className={inputClass}
                        />
                        <p className="mt-1 text-[11px] text-[#526957]">
                          Isi nomor WA kamu agar penerima bisa kirim konfirmasi hadir / balasan langsung.
                        </p>
                      </div>
                    </div>
                  )}
                </>
              )}

              {activeTab === 'tema' && (
                <>
                  <div>
                    <span className={labelClass}>Pilihan Tema Warna / Mood</span>
                    <div className="mt-2 grid grid-cols-2 gap-2.5">
                      {MOOD_THEMES.map((mood) => {
                        const selected = cardData.themeId === mood.id
                        return (
                          <button
                            key={mood.id}
                            type="button"
                            onClick={() => updateField('themeId', mood.id)}
                            className={`focus-ember flex items-center gap-3 rounded-2xl border p-3 text-left transition-all ${
                              selected
                                ? 'border-maroon-plum bg-[#FAF0F2] text-maroon-deep ring-1 ring-maroon-plum/20'
                                : 'border-[#EAE0E2] bg-white text-[#5E444C] hover:border-maroon-mauve/50 hover:text-maroon-deep'
                            }`}
                          >
                            <span
                              className="h-6 w-6 shrink-0 rounded-full border border-black/15"
                              style={{ backgroundColor: mood.swatch }}
                            />
                            <span className="truncate font-display text-xs font-semibold">
                              {mood.name}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div>
                    <span className={labelClass}>Upload Foto Kenangan</span>
                    <div
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault()
                        handleFileUpload(e.dataTransfer.files?.[0])
                      }}
                      className="rounded-2xl border border-dashed border-[#DFCFD3] bg-[#FCF9FA] p-5 text-center transition-colors hover:border-maroon-mauve"
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => handleFileUpload(e.target.files?.[0])}
                      />
                      <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#FAF0F2] text-maroon-plum">
                        <Upload size={18} />
                      </div>
                      <p className="mt-3 text-sm font-medium text-maroon-deep">
                        Tarik foto ke sini atau pilih dari perangkat
                      </p>
                      <p className="mt-1 text-xs text-[#7D6068]">
                        Pratinjau lokal instan · otomatis dikompresi agar ringan
                      </p>
                      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="focus-brand rounded-full bg-maroon-plum px-4 py-2 font-display text-[11px] font-bold uppercase tracking-[0.08em] text-white hover:bg-maroon-mauve"
                        >
                          Pilih Foto
                        </button>
                        {cardData.photoUrl && (
                          <button
                            type="button"
                            onClick={() => {
                              updateField('photoUrl', '')
                              setUploadInfo('')
                              setUploadError('')
                            }}
                            className="focus-ember inline-flex items-center gap-1.5 rounded-full border border-[#DFCFD3] bg-white px-3.5 py-2 font-display text-[11px] font-semibold uppercase tracking-[0.06em] text-[#654B53] hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 size={13} />
                            Hapus
                          </button>
                        )}
                      </div>
                    </div>

                    {uploadInfo && (
                      <p className="mt-2.5 flex items-start gap-2 rounded-2xl border border-[#EED5DA] bg-[#FAF0F2] p-3 text-xs text-maroon-plum">
                        <ImageIcon size={14} className="mt-0.5 shrink-0" />
                        <span>{uploadInfo}</span>
                      </p>
                    )}
                    {uploadError && (
                      <p className="mt-2.5 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                        <AlertCircle size={14} className="mt-0.5 shrink-0" />
                        <span>{uploadError}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="field-photo-url" className={labelClass}>
                      Atau Gunakan Link Foto (Opsional)
                    </label>
                    <input
                      id="field-photo-url"
                      type="url"
                      value={cardData.photoUrl?.startsWith('data:') ? '' : cardData.photoUrl || ''}
                      onChange={(e) => {
                        const url = e.target.value
                        setUploadInfo('')
                        onChangeCardData((prev) => {
                          const list = Array.isArray(prev.extra?.tracks) ? [...prev.extra.tracks] : []
                          if (list[0]) list[0] = { ...list[0], cover: url }
                          return {
                            ...prev,
                            photoUrl: url,
                            extra: prev.extra ? { ...prev.extra, tracks: list } : prev.extra,
                          }
                        })
                      }}
                      placeholder="https://contoh.com/foto-kita.jpg"
                      className={inputClass}
                    />
                  </div>

                  {/* Quick 4-Track Cover Swap Grid */}
                  {Array.isArray(extra.tracks) && (
                    <div>
                      <span className={labelClass}>Ganti Foto Cover Semua Track</span>
                      <input
                        ref={quickTrackPhotoInputRef}
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => {
                          handleTrackCoverUpload(quickTrackPhotoIdxRef.current, e.target.files?.[0])
                          e.target.value = ''
                        }}
                      />
                      <div className="mt-2 grid grid-cols-2 gap-2.5">
                        {extra.tracks.map((tr, i) => (
                          <button
                            key={tr.id}
                            type="button"
                            onClick={() => {
                              quickTrackPhotoIdxRef.current = i
                              quickTrackPhotoInputRef.current?.click()
                            }}
                            className="focus-ember group flex items-center gap-2.5 rounded-2xl border border-[#EDE0E2] bg-[#FCF9FA] p-2 text-left transition-colors hover:border-maroon-mauve"
                          >
                            <img
                              src={tr.cover || cardData.photoUrl || './images/tpl-anniversary.jpg'}
                              alt={`Cover Track ${i + 1}`}
                              className="h-11 w-11 shrink-0 rounded-xl object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate font-display text-xs font-bold text-maroon-deep">
                                Track {i + 1}
                              </p>
                              <p className="truncate text-[10px] font-semibold text-maroon-mauve group-hover:underline">
                                Ganti foto
                              </p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <label htmlFor="field-photo-caption" className={labelClass}>
                      Caption Foto
                    </label>
                    <input
                      id="field-photo-caption"
                      type="text"
                      value={cardData.photoCaption}
                      onChange={(e) => updateField('photoCaption', e.target.value)}
                      placeholder="Misal: Sore pertama kita di Bandung"
                      className={inputClass}
                    />
                  </div>
                </>
              )}

              {activeTab === 'musik' && (
                <>
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="font-display text-[11px] font-bold uppercase tracking-[0.12em] text-[#654B53]">
                        Upload Lagu Utama (MP3 / Audio)
                      </span>
                      <span className="flex items-center gap-1.5 text-[11px] text-[#7D6068] tabular-nums">
                        <Volume2 size={13} />
                        {Math.round(volume * 100)}%
                      </span>
                    </div>

                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={volume}
                      onChange={(e) => handleVolumeChange(e.target.value)}
                      aria-label="Volume musik latar"
                      className="ember-range mb-4 w-full"
                    />

                    <div className="space-y-3 rounded-2xl border border-[#EDE0E2] bg-[#FCF9FA] p-4">
                      <input
                        ref={globalAudioInputRef}
                        type="file"
                        accept="audio/*,.mp3,.m4a,.wav,.ogg"
                        className="sr-only"
                        onChange={(e) => {
                          handleGlobalAudioUpload(e.target.files?.[0])
                          e.target.value = ''
                        }}
                      />

                      <div className="flex items-center justify-between gap-3 rounded-xl border border-[#EDE0E2] bg-white p-3">
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-sm font-semibold text-maroon-deep">
                            {cardData.customMusicName ||
                              (cardData.customMusicUrl
                                ? 'Lagu Kustom Aktif'
                                : 'Belum ada lagu diunggah')}
                          </p>
                          <p className="truncate text-xs text-[#7D6068]">
                            {cardData.customMusicUrl
                              ? 'Siap diputar & dibagikan ke penerima'
                              : 'Unggah file MP3/M4A/WAV/OGG milikmu sendiri'}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={handleToggleTrackPlay}
                          aria-label={
                            playingTrackId === 'custom' ? 'Hentikan lagu utama' : 'Putar lagu utama'
                          }
                          className={`focus-ember flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors ${
                            playingTrackId === 'custom'
                              ? 'bg-maroon-plum text-white'
                              : 'bg-[#FAF0F2] text-maroon-plum hover:bg-maroon-plum hover:text-white'
                          }`}
                        >
                          {playingTrackId === 'custom' ? (
                            <Pause size={15} />
                          ) : (
                            <Play size={15} className="ml-0.5" />
                          )}
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={isUploadingAudio}
                          onClick={() => globalAudioInputRef.current?.click()}
                          className="focus-brand inline-flex items-center gap-1.5 rounded-full bg-maroon-plum px-4 py-2 font-display text-[10px] font-bold uppercase tracking-[0.08em] text-white hover:bg-maroon-mauve disabled:opacity-60"
                        >
                          {isUploadingAudio ? (
                            <Loader2 size={12} className="animate-spin" />
                          ) : (
                            <Upload size={12} />
                          )}
                          {isUploadingAudio ? 'Mengunggah...' : 'Upload MP3 / Audio'}
                        </button>
                        {cardData.customMusicUrl && (
                          <button
                            type="button"
                            onClick={() => {
                              audioEngine.stop()
                              setPlayingTrackId(null)
                              onChangeCardData((prev) => ({
                                ...prev,
                                musicId: 'custom',
                                customMusicUrl: '',
                                customMusicName: '',
                              }))
                              setApplyAllMsg('')
                            }}
                            className="focus-ember inline-flex items-center gap-1 rounded-full border border-[#DFCFD3] bg-white px-3 py-1.5 text-[10px] font-semibold text-[#654B53] hover:border-red-300 hover:text-red-700"
                          >
                            <Trash2 size={11} />
                            Hapus Lagu
                          </button>
                        )}
                      </div>

                      <div>
                        <label htmlFor="field-custom-music" className={labelClass}>
                          Atau Link Audio / MP3 Langsung
                        </label>
                        <input
                          id="field-custom-music"
                          type="url"
                          value={cardData.customMusicUrl?.startsWith('blob:') ? '' : cardData.customMusicUrl || ''}
                          onChange={(e) =>
                            onChangeCardData((prev) => ({
                              ...prev,
                              musicId: 'custom',
                              customMusicUrl: e.target.value,
                              customMusicName: e.target.value ? 'Audio URL' : '',
                            }))
                          }
                          placeholder="https://contoh.com/lagu-favorit.mp3"
                          className={inputClass}
                        />
                      </div>

                      <p className="text-[11px] text-[#7D6068]">
                        File MP3/M4A/WAV/OGG (maks 15 MB) langsung disimpan ke cloud &amp; otomatis ikut terkirim ke penerima link tanpa perlu menempel URL.
                      </p>
                    </div>

                    {selectedTemplate.layout === 'spotify' && (
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={handleApplyMusicToAllTracks}
                          className="focus-ember inline-flex items-center gap-1.5 rounded-full border border-[#EED5DA] bg-[#FAF0F2] px-3.5 py-2 font-display text-[10px] font-bold uppercase tracking-[0.08em] text-maroon-plum hover:bg-maroon-plum hover:text-white"
                        >
                          <Music2 size={12} />
                          Terapkan ke Semua Track
                        </button>
                      </div>
                    )}

                    {applyAllMsg && (
                      <p className="mt-3 rounded-xl border border-[#EED5DA] bg-[#FAF0F2] px-3 py-2 text-[11px] font-medium text-maroon-plum">
                        {applyAllMsg}
                      </p>
                    )}

                    {audioError && (
                      <p className="mt-3 flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                        <AlertCircle size={14} className="mt-0.5 shrink-0" />
                        <span>{audioError}</span>
                      </p>
                    )}
                  </div>

                  <div className="border-t border-[#F2E7E9] pt-5">
                    <label htmlFor="field-cover-note" className={labelClass}>
                      Pesan Singkat di Sampul Amplop
                    </label>
                    <textarea
                      id="field-cover-note"
                      rows={3}
                      value={cardData.coverNote}
                      onChange={(e) => updateField('coverNote', e.target.value)}
                      placeholder="Kalimat pembuka yang muncul sebelum amplop dibuka..."
                      className={`${inputClass} resize-y`}
                    />
                  </div>
                </>
              )}

              {/* Bottom Form Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F2E7E9] pt-5">
                <button
                  type="button"
                  onClick={onResetTemplate}
                  className="focus-ember inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-[#7D6068] transition-colors hover:text-maroon-deep"
                >
                  <RotateCcw size={13} />
                  Reset Contoh
                </button>
                <div className="text-right">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#7D6068]">
                    Estimasi Harga
                  </p>
                  <p className="font-display text-lg font-extrabold tabular-nums text-maroon-plum">
                    {formatIDR(selectedTemplate.price)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel: Sticky Live Preview */}
          <div className="lg:sticky lg:top-24 lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-[#ECE0E2] bg-white text-maroon-deep shadow-[0_8px_30px_rgba(36,10,19,0.06)]">
              {/* Preview Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F2E7E9] bg-[#FCF9FA] px-4 py-3 sm:px-5">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-maroon-mauve" />
                  <span className="font-display text-[11px] font-bold uppercase tracking-[0.12em] text-maroon-deep">
                    Live Preview · {selectedTemplate.name}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex rounded-full border border-[#E6D6D9] bg-white p-0.5">
                    <button
                      type="button"
                      onClick={() => setPreviewDevice('desktop')}
                      aria-pressed={previewDevice === 'desktop'}
                      className={`focus-ember inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        previewDevice === 'desktop'
                          ? 'bg-maroon-plum text-white'
                          : 'text-[#654B53] hover:text-maroon-deep'
                      }`}
                    >
                      <Monitor size={12} />
                      <span className="hidden sm:inline">Desktop</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewDevice('mobile')}
                      aria-pressed={previewDevice === 'mobile'}
                      className={`focus-ember inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        previewDevice === 'mobile'
                          ? 'bg-maroon-plum text-white'
                          : 'text-[#654B53] hover:text-maroon-deep'
                      }`}
                    >
                      <Smartphone size={12} />
                      <span className="hidden sm:inline">Mobile</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSparkleTick((t) => t + 1)}
                    className="focus-ember inline-flex items-center gap-1 rounded-full border border-[#EED5DA] bg-[#FAF0F2] px-3 py-1.5 font-display text-[10px] font-bold uppercase tracking-[0.06em] text-maroon-plum hover:bg-maroon-plum hover:text-white"
                  >
                    <Sparkles size={11} />
                    Efek Kilau
                  </button>

                  <button
                    type="button"
                    onClick={onTestRecipient}
                    className="focus-ember inline-flex items-center gap-1.5 rounded-full border border-[#E6D6D9] bg-white px-3 py-1.5 font-display text-[10px] font-semibold uppercase tracking-[0.08em] text-maroon-deep hover:border-maroon-mauve"
                  >
                    <Eye size={12} />
                    Buka Fullscreen
                  </button>
                </div>
              </div>

              {/* Preview Stage */}
              <div className="relative flex justify-center overflow-hidden bg-[#F7EFF1] p-4 sm:p-6">
                {sparkleTick > 0 && (
                  <div
                    key={sparkleTick}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
                  >
                    <div className="shimmer-overlay shimmer-active" />
                    {[12, 24, 38, 52, 66, 80, 90].map((leftPct, i) => (
                      <span
                        key={leftPct}
                        className="sparkle-particle text-maroon-mauve"
                        style={{
                          left: `${leftPct}%`,
                          top: `${20 + ((i * 19) % 58)}%`,
                          fontSize: `${12 + (i % 3) * 4}px`,
                          animationDelay: `${i * 0.06}s`,
                        }}
                      >
                        ✦
                      </span>
                    ))}
                  </div>
                )}
                <motion.div
                  layout
                  transition={{ type: 'spring', stiffness: 300, damping: 32 }}
                  className={
                    previewDevice === 'mobile'
                      ? 'w-full max-w-[390px] rounded-[2.5rem] border-[6px] border-[#2E141E] p-1 shadow-xl'
                      : 'w-full'
                  }
                >
                  <CardRenderer
                    data={cardData}
                    template={selectedTemplate}
                    compact={previewDevice === 'mobile'}
                  />
                </motion.div>
              </div>

              {/* Primary CTA Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F2E7E9] bg-[#FCF9FA] px-5 py-4">
                <div className="min-w-0">
                  <p className="font-display text-xs font-bold uppercase tracking-[0.1em] text-maroon-deep">
                    Siap dibagikan ke {cardData.recipient || 'pasanganmu'}?
                  </p>
                  <p className="text-xs text-[#654B53]">
                    Link &amp; QR Love aktif setelah pembayaran dikonfirmasi admin.{' '}
                    {onOpenCheckStatus && (
                      <button
                        type="button"
                        onClick={onOpenCheckStatus}
                        className="font-semibold text-maroon-mauve underline underline-offset-2 hover:text-maroon-deep"
                      >
                        Cek status pesanan
                      </button>
                    )}
                  </p>
                </div>
                <PillButton variant="brand" size="lg" onClick={onOpenCheckout}>
                  Bayar QRIS &amp; Kirim Bukti
                </PillButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
