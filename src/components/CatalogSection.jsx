import React, { useState } from 'react'
import { ArrowRight, Eye, PenLine, QrCode, Volume2, X } from 'lucide-react'
import {
  MOMENT_CARDS,
  TEMPLATES,
  buildCardDataForCategoryAndStyle,
} from '../data/templates'
import { formatIDR } from '../utils/shareLink'
import CardRenderer from './CardRenderer'

export default function CatalogSection({
  activeCategoryId,
  onSelectCategory,
  onUseCategoryAndStyle,
  onOpenCheckStatus,
  onPreviewRecipient,
}) {
  const [modalPreview, setModalPreview] = useState(null)

  const activeCategory =
    MOMENT_CARDS.find((c) => c.id === activeCategoryId) || MOMENT_CARDS[0]
  const spotifyTpl = TEMPLATES[0]
  const editorialTpl = TEMPLATES[1]
  const scrapbookTpl = TEMPLATES[2]

  const openPreview = (tpl) => {
    const previewData = buildCardDataForCategoryAndStyle(activeCategory, tpl)
    setModalPreview({ template: tpl, data: previewData })
  }

  return (
    <section
      id="katalog"
      className="border-t border-[#E3ECE4] bg-[#F1F6F1] px-4 py-12 text-[#14261A] sm:px-6 sm:py-16"
    >
      <div className="mx-auto max-w-7xl">
        {/* Tier 3 Header: Style Picker INSIDE Selected Category */}
        <div className="mb-7 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <span className="font-display text-[11px] font-bold uppercase tracking-[0.12em] text-[#15803D]">
              Langkah 2 · Pilihan Gaya Desain
            </span>
            <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#14261A] sm:text-3xl">
              Gaya kartu untuk{' '}
              <span className="text-[#15803D]">{activeCategory.label}</span>
            </h2>
            <p className="mt-1 text-sm text-[#4D6354]">
              Di dalam kategori {activeCategory.label}, kamu bisa pilih Gaya Spotify Wrapped, Surat
              Elegan, atau Scrapbook Polaroid.
            </p>
          </div>

          {/* Quick Category Pills right inside Katalog */}
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Pilih kategori ucapan">
            {MOMENT_CARDS.map((cat) => {
              const isActive = cat.id === activeCategory.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat, false)}
                  className={`focus-brand rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                    isActive
                      ? 'bg-[#14301E] text-white'
                      : 'border border-[#D4E1D6] bg-white text-[#4A5E50] hover:border-[#1DB954] hover:text-[#14261A]'
                  }`}
                >
                  {cat.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* PAWZO-style Split Showcase: Left Highlighted Spotify Style + Tutorial | Right Stacked Styles */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left Featured Style: Gaya Spotify + Video Tutorial */}
          <div
            id="tutorial"
            className="flex flex-col items-center gap-6 rounded-3xl border border-[#D4E2D6] bg-[#E3EDE4] p-5 sm:flex-row sm:p-7 lg:col-span-6"
          >
            <div className="shrink-0">
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#1DB954] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.06em] text-white">
                <Volume2 size={12} />
                Panduan Spotify Wrapped
              </div>
              <div className="aspect-[9/16] w-[180px] overflow-hidden rounded-2xl border border-black/10 bg-black shadow-lg sm:w-[195px]">
                <video
                  src="./videos/tutorial-ruang-tuang.mp4?v=3"
                  controls
                  playsInline
                  preload="metadata"
                  aria-label="Video tutorial cara membuat kartu gaya Spotify di Ruang Tuang"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="min-w-0 flex-1 space-y-4">
              <span className="inline-block rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#15803D]">
                Katalog Terpopuler · {activeCategory.label}
              </span>

              <div>
                <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#14261A]">
                  {spotifyTpl.shortName} — {activeCategory.playlistTitle}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-pretty text-[#425548] sm:text-sm">
                  6 slide story interaktif ala <strong>Spotify Wrapped</strong> khusus momen{' '}
                  <strong>{activeCategory.label}</strong>: hitung hari kebersamaan, Top 4 momen
                  &amp; foto, upload MP3 sendiri, Aura Mood, Voucher &amp; Kartu Balasan.
                </p>
              </div>

              <div className="flex items-baseline gap-2.5 pt-1">
                <span className="font-display text-3xl font-extrabold tabular-nums text-[#14261A]">
                  {formatIDR(spotifyTpl.price)}
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#15803D]">
                  Bayar QRIS
                </span>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onUseCategoryAndStyle(activeCategory, spotifyTpl)}
                  className="focus-brand inline-flex items-center gap-2 rounded-full bg-[#1DB954] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm transition-colors hover:bg-[#169C46] sm:text-sm"
                >
                  Pakai Spotify Wrapped
                  <ArrowRight size={14} />
                </button>
                <button
                  type="button"
                  onClick={() => openPreview(spotifyTpl)}
                  className="focus-brand inline-flex items-center gap-1.5 rounded-full border border-[#B8CEBC] bg-white px-4 py-2.5 text-xs font-bold text-[#14261A] hover:border-[#1DB954]"
                >
                  <Eye size={14} />
                  Preview
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Other Styles inside the Category + Love QR */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-6">
            {/* Style 2: Surat & Undangan Elegan */}
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#E2EAE3] bg-white p-4 shadow-[0_2px_10px_rgba(16,40,24,0.03)]">
              <div className="flex min-w-0 items-center gap-4">
                <img
                  src={activeCategory.image}
                  alt={`${editorialTpl.name} - ${activeCategory.label}`}
                  loading="lazy"
                  className="size-16 shrink-0 rounded-xl object-cover sm:size-20"
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h4 className="truncate font-display text-sm font-bold text-[#14261A] sm:text-base">
                      {editorialTpl.name}
                    </h4>
                  </div>
                  <span className="mt-1 inline-block rounded-full bg-[#EAF4EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                    {activeCategory.id === 'Wedding'
                      ? 'Rekomendasi Wedding'
                      : 'Tipografi Serif + Segel Amplop'}
                  </span>
                  <p className="mt-1 truncate text-xs text-[#566A5D]">
                    {formatIDR(editorialTpl.price)} · Surat panjang, foto &amp; MP3 latar
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => openPreview(editorialTpl)}
                  aria-label={`Preview ${editorialTpl.name}`}
                  className="focus-brand flex size-10 items-center justify-center rounded-full border border-[#DCE6DD] bg-[#F7FAF7] text-[#14261A] transition-colors hover:border-[#1DB954]"
                >
                  <Eye size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => onUseCategoryAndStyle(activeCategory, editorialTpl)}
                  aria-label={`Pakai ${editorialTpl.name}`}
                  className="focus-brand flex size-10 items-center justify-center rounded-full bg-[#1DB954] text-white transition-colors hover:bg-[#169C46]"
                >
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>

            {/* Style 3: Scrapbook Polaroid */}
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#E2EAE3] bg-white p-4 shadow-[0_2px_10px_rgba(16,40,24,0.03)]">
              <div className="flex min-w-0 items-center gap-4">
                <img
                  src="./images/tpl-confess.jpg"
                  alt={`${scrapbookTpl.name} - ${activeCategory.label}`}
                  loading="lazy"
                  className="size-16 shrink-0 rounded-xl object-cover sm:size-20"
                />
                <div className="min-w-0">
                  <h4 className="truncate font-display text-sm font-bold text-[#14261A] sm:text-base">
                    {scrapbookTpl.name}
                  </h4>
                  <span className="mt-1 inline-block rounded-full bg-[#EAF4EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                    Kertas Kotak + Foto Polaroid
                  </span>
                  <p className="mt-1 truncate text-xs text-[#566A5D]">
                    {formatIDR(scrapbookTpl.price)} · Selotip washi, sticky note &amp; MP3
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => openPreview(scrapbookTpl)}
                  aria-label={`Preview ${scrapbookTpl.name}`}
                  className="focus-brand flex size-10 items-center justify-center rounded-full border border-[#DCE6DD] bg-[#F7FAF7] text-[#14261A] transition-colors hover:border-[#1DB954]"
                >
                  <Eye size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => onUseCategoryAndStyle(activeCategory, scrapbookTpl)}
                  aria-label={`Pakai ${scrapbookTpl.name}`}
                  className="focus-brand flex size-10 items-center justify-center rounded-full bg-[#1DB954] text-white transition-colors hover:bg-[#169C46]"
                >
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>

            {/* Included in All Styles: QR Code Love & Short Link */}
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#E2EAE3] bg-white p-4 shadow-[0_2px_10px_rgba(16,40,24,0.03)]">
              <div className="flex min-w-0 items-center gap-4">
                <img
                  src="./images/hero-envelope.jpg"
                  alt="QR Code bentuk Love dan Link Pendek"
                  loading="lazy"
                  className="size-16 shrink-0 rounded-xl object-cover sm:size-20"
                />
                <div className="min-w-0">
                  <h4 className="truncate font-display text-sm font-bold text-[#14261A] sm:text-base">
                    QR Code Bentuk Love &amp; Link Pendek
                  </h4>
                  <span className="mt-1 inline-block rounded-full bg-[#EAF4EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                    Termasuk di Semua Gaya Kartu
                  </span>
                  <p className="mt-1 truncate text-xs text-[#566A5D]">
                    Siap scan kamera setelah konfirmasi QRIS
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenCheckStatus}
                aria-label="Cek pesanan dan ambil QR Love"
                className="focus-brand flex size-10 shrink-0 items-center justify-center rounded-full bg-[#14301E] text-[#5CEB8B] transition-colors hover:bg-[#1D462C]"
              >
                <QrCode size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {modalPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setModalPreview(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="preview-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/15 bg-[#121613] p-5 text-white shadow-2xl sm:p-7"
          >
            <button
              type="button"
              onClick={() => setModalPreview(null)}
              aria-label="Tutup pratinjau"
              className="focus-brand absolute right-4 top-4 flex size-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20"
            >
              <X size={16} />
            </button>

            <span className="inline-block rounded-full bg-[#1DB954]/20 px-3 py-0.5 text-[11px] font-bold text-[#6EE294]">
              Kategori {activeCategory.label}
            </span>

            <h3 id="preview-modal-title" className="mt-2 pr-10 font-display text-xl font-bold">
              {modalPreview.template.name}
            </h3>

            <div className="mt-4">
              <CardRenderer
                data={modalPreview.data}
                template={modalPreview.template}
                compact
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="font-display text-lg font-bold tabular-nums text-[#5CEB8B]">
                {formatIDR(modalPreview.template.price)}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const { data, template } = modalPreview
                    setModalPreview(null)
                    onPreviewRecipient(data, template)
                  }}
                  className="focus-brand inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
                >
                  <Eye size={14} />
                  Uji Layar Penuh
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const chosenTpl = modalPreview.template
                    setModalPreview(null)
                    onUseCategoryAndStyle(activeCategory, chosenTpl)
                  }}
                  className="focus-brand inline-flex items-center gap-1.5 rounded-full bg-[#1DB954] px-4 py-2 text-xs font-bold text-[#07110A] hover:bg-[#1ED760]"
                >
                  <PenLine size={14} />
                  Edit Gaya Ini
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
