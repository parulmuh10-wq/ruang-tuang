import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowUpRight, Eye, PenLine, X, Music2, Sparkles, Check, Volume2 } from 'lucide-react'
import SectionBadge from './ui/SectionBadge'
import PillButton from './ui/PillButton'
import { MUSIC_TRACKS, TEMPLATES } from '../data/templates'
import { formatIDR } from '../utils/shareLink'
import CatalogCardPreview from './templates/CatalogCardPreview'
import CardRenderer from './CardRenderer'

const ease = [0.22, 1, 0.36, 1]

export default function CatalogSection({ onEditTemplate, onPreviewRecipient }) {
  const [modalTemplate, setModalTemplate] = useState(null)
  const tpl = TEMPLATES[0]
  const track = MUSIC_TRACKS.find((m) => m.id === tpl.defaults.musicId)

  return (
    <section id="katalog" className="px-4 py-16 sm:px-6 lg:py-24">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-10 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="space-y-4">
            <SectionBadge label="KATALOG TEMPLATE" />
            <h2 className="font-display text-3xl font-bold uppercase leading-[1.02] tracking-[-0.03em] text-white sm:text-5xl">
              Edisi spesial{' '}
              <span className="font-editorial italic font-semibold lowercase text-[#5CEB8B]">
                spotify
              </span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-white/70 sm:text-[15px]">
            Satu template interaktif bergaya aplikasi musik dengan 3 tab lengkap: Diputar,
            Playlist 4 track + Voucher Kencan, dan Wrapped otomatis.
          </p>
        </div>

        {/* Single Featured Bento Showcase Card */}
        <motion.article
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease }}
          className="glass-panel grid grid-cols-1 items-center gap-6 overflow-hidden rounded-3xl p-5 sm:p-8 lg:grid-cols-12 lg:gap-10"
        >
          {/* Left: Spotify Mini Visual Preview */}
          <div className="lg:col-span-6">
            <CatalogCardPreview template={tpl} />
          </div>

          {/* Right: Details & Actions */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-white px-3 py-1 font-display text-[10px] font-bold uppercase tracking-[0.12em] text-[#0A0A0A]">
                    {tpl.category}
                  </span>
                  <span className="rounded-full bg-[#1DB954]/20 px-3 py-1 text-[10px] font-bold text-[#6EE294]">
                    {tpl.tag}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setModalTemplate(tpl)}
                    title="Live Preview"
                    aria-label={`Live preview ${tpl.name}`}
                    className="focus-ember flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
                  >
                    <Eye size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onEditTemplate(tpl)}
                    title="Edit Template"
                    aria-label={`Edit template ${tpl.name}`}
                    className="focus-brand flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#07110A] transition-colors hover:bg-[#1DB954]"
                  >
                    <ArrowUpRight size={16} strokeWidth={2.2} />
                  </button>
                </div>
              </div>

              <div>
                <h3 className="font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
                  {tpl.name}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-white/75 sm:text-[15px]">
                  {tpl.summary}
                </p>
              </div>

              <ul className="space-y-2.5 pt-1 text-sm text-white/85">
                {[
                  '4 track pesan dengan perubahan warna tema ambient tiap lagu',
                  'Lirik tersinkronisasi + mode layar penuh & kontrol audio nyata',
                  '3 Voucher Kencan interaktif yang bisa diklaim dengan confetti',
                  'Halaman Wrapped otomatis + balasan langsung ke WhatsApp',
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1DB954]/20 text-[#1ED760]">
                      <Check size={12} strokeWidth={2.6} />
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-5">
              <div>
                <p className="font-display text-2xl font-bold tabular-nums text-[#5CEB8B]">
                  {formatIDR(tpl.price)}
                </p>
                <p className="flex items-center gap-1 text-xs text-white/60">
                  <Music2 size={12} />
                  {track ? track.name : 'Musik Kustom'} · Siap bagikan lewat link
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalTemplate(tpl)}
                  className="focus-ember inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2.5 font-display text-[11px] font-semibold uppercase tracking-[0.08em] text-white transition-colors hover:bg-white/20"
                >
                  <Eye size={13} />
                  Preview
                </button>
                <button
                  type="button"
                  onClick={() => onEditTemplate(tpl)}
                  className="focus-brand inline-flex items-center gap-1.5 rounded-full bg-[#1DB954] px-5 py-2.5 font-display text-[11px] font-bold uppercase tracking-[0.08em] text-[#07110A] shadow-brand transition-colors hover:bg-[#1ED760]"
                >
                  <PenLine size={13} />
                  Edit Template
                </button>
              </div>
            </div>
          </div>
        </motion.article>

        {/* Tutorial Video Bento Card inside Katalog */}
        <motion.div
          id="tutorial"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, ease }}
          className="mt-6 grid grid-cols-1 items-center gap-6 rounded-3xl border border-white/12 bg-[#111111] p-5 sm:p-8 lg:grid-cols-12 lg:gap-10"
        >
          {/* Left: Vertical 9:16 Video Player with Sound */}
          <div className="lg:col-span-5">
            <div className="mx-auto aspect-[9/16] w-full max-w-[290px] overflow-hidden rounded-3xl border border-[#5CEB8B]/30 bg-black shadow-brand sm:max-w-[310px]">
              <video
                src="./videos/tutorial-ruang-tuang.mp4"
                controls
                playsInline
                preload="metadata"
                aria-label="Video tutorial lengkap cara membuat kartu ucapan di Ruang Tuang"
                className="h-full w-full object-cover"
              />
            </div>
          </div>

          {/* Right: Tutorial Guide Summary */}
          <div className="space-y-5 lg:col-span-7">
            <SectionBadge label="VIDEO TUTORIAL • ADA SUARA" />

            <h3 className="font-display text-2xl font-bold uppercase leading-[1.05] tracking-[-0.02em] text-white sm:text-4xl">
              Cara edit ucapan &amp; lagu{' '}
              <span className="font-editorial italic font-semibold lowercase text-[#5CEB8B]">
                sampai jadi
              </span>
            </h3>

            <p className="max-w-xl text-sm leading-relaxed text-white/75 sm:text-[15px]">
              Tonton panduan lengkap 2 menit ini untuk melihat semua bagian yang bisa kamu ubah
              sendiri: dari tab Isi Surat, isi Track 1–4 (beda foto cover, lirik, durasi &amp;
              upload lagu MP3 sendiri), 3 Voucher Kencan, Tema Warna &amp; Wrapped, bayar QRIS Rp
              15.000, sampai QR Love &amp; Kartu Balasan di HP pasangan.
            </p>

            <div className="flex flex-wrap gap-2">
              {['Surat & 4 Track', 'Upload MP3 & Foto', 'Tema, Voucher & Wrapped', 'QRIS & QR Love'].map(
                (item) => (
                  <span
                    key={item}
                    className="rounded-full border border-white/12 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/85"
                  >
                    {item}
                  </span>
                )
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => onEditTemplate(tpl)}
                className="focus-brand inline-flex items-center gap-2 rounded-full bg-[#1DB954] px-6 py-3 font-display text-xs font-bold uppercase tracking-[0.08em] text-[#07110A] shadow-brand transition-colors hover:bg-[#1ED760]"
              >
                <PenLine size={14} />
                Langsung Coba di Studio
              </button>
              <span className="inline-flex items-center gap-1.5 text-xs text-white/60">
                <Volume2 size={14} className="text-[#5CEB8B]" />
                Nyalakan suara video untuk mendengar narasi panduan
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Live Preview Modal */}
      <AnimatePresence>
        {modalTemplate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
            onClick={() => setModalTemplate(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="preview-modal-title"
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.28, ease }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/15 bg-[#12100E] p-6 text-white shadow-glass sm:p-8"
            >
              <button
                type="button"
                onClick={() => setModalTemplate(null)}
                aria-label="Tutup pratinjau"
                className="focus-ember absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20"
              >
                <X size={16} />
              </button>

              <div className="flex flex-wrap items-center gap-2 pr-12">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1DB954] px-3 py-1 font-display text-[10px] font-bold uppercase tracking-[0.12em] text-[#0A0A0A]">
                  <Sparkles size={11} />
                  {modalTemplate.category}
                </span>
                <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-display text-[10px] font-semibold uppercase tracking-[0.1em] text-white/75">
                  {modalTemplate.tag}
                </span>
              </div>

              <h3
                id="preview-modal-title"
                className="mt-4 font-display text-2xl font-bold tracking-[-0.02em] sm:text-3xl"
              >
                {modalTemplate.name}
              </h3>

              <div className="mt-5">
                <CardRenderer data={modalTemplate.defaults} template={modalTemplate} compact />
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.1em] text-white/50">Harga</p>
                  <p className="font-display text-2xl font-bold tabular-nums text-[#5CEB8B]">
                    {formatIDR(modalTemplate.price)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <PillButton
                    variant="glass"
                    icon={Eye}
                    onClick={() => {
                      const chosen = modalTemplate
                      setModalTemplate(null)
                      onPreviewRecipient(chosen)
                    }}
                  >
                    Uji Mode Penerima
                  </PillButton>
                  <PillButton
                    variant="ember"
                    onClick={() => {
                      const chosen = modalTemplate
                      setModalTemplate(null)
                      onEditTemplate(chosen)
                    }}
                  >
                    Edit di Studio
                  </PillButton>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
