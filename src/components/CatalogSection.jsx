import React, { useState } from 'react'
import { ArrowRight, Bike, Eye, Heart, MapPin, PenLine, QrCode, Volume2, X } from 'lucide-react'
import {
  MOMENT_CARDS,
  OJOL_PRESETS,
  getTemplatesForCategory,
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
  const availableTemplates = getTemplatesForCategory(activeCategory.id)

  const spotifyTpl = availableTemplates.find((t) => t.layout === 'spotify')
  const ojolTpl = availableTemplates.find((t) => t.layout === 'ojol')
  const editorialTpl = availableTemplates.find((t) => t.layout === 'editorial')
  const scrapbookTpl = availableTemplates.find((t) => t.layout === 'scrapbook')
  const ojolPreset = OJOL_PRESETS[activeCategory.id] || OJOL_PRESETS.Wedding

  const openPreview = (tpl) => {
    const previewData = buildCardDataForCategoryAndStyle(activeCategory, tpl)
    setModalPreview({ template: tpl, data: previewData })
  }

  return (
    <section
      id="katalog"
      className="border-t border-[#F2E7E9] bg-white px-4 py-16 text-maroon-deep sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        {/* Header Katalog */}
        <div className="mb-10 text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-maroon-mauve">
            Inspirasi Desain · Langkah 2
          </span>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-maroon-deep sm:text-4xl">
            Gaya Kartu untuk{' '}
            <span className="text-maroon-gradient">{activeCategory.label}</span>
          </h2>
          <p className="mx-auto mt-2.5 max-w-2xl text-sm text-[#654B53] sm:text-base">
            {spotifyTpl
              ? 'Untuk Anniversary tersedia Gaya Spotify Wrapped (6 Slide), Undangan/Ucapan Diantar Gojek, Surat Elegan, hingga Scrapbook Polaroid.'
              : `Khusus kategori ${activeCategory.label}, pilih gaya Undangan/Ucapan Diantar Gojek, Surat & Undangan Elegan, atau Scrapbook Polaroid. (Spotify Wrapped khusus untuk kategori Anniversary).`}
          </p>

          {/* Filter Kategori */}
          <div
            className="mt-6 flex flex-wrap items-center justify-center gap-2"
            role="group"
            aria-label="Pilih kategori ucapan"
          >
            {MOMENT_CARDS.map((cat) => {
              const isActive = cat.id === activeCategory.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => onSelectCategory(cat, false)}
                  className={`focus-brand rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-maroon-plum text-white shadow-sm'
                      : 'border border-[#E6D6D9] bg-white text-[#5E444C] hover:border-maroon-mauve hover:text-maroon-deep'
                  }`}
                >
                  {cat.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Showcase Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* LEFT FEATURED SPOTLIGHT: Spotify Wrapped (Anniversary Only) OR Diantar Gojek (Other Categories) */}
          {spotifyTpl ? (
            <div
              id="tutorial"
              className="flex flex-col items-center gap-6 rounded-3xl border border-[#EDE0E2] bg-[#FCF9FA] p-6 shadow-[0_6px_24px_rgba(36,10,19,0.04)] sm:flex-row sm:p-8 lg:col-span-6"
            >
              <div className="shrink-0">
                <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-maroon-plum px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.06em] text-rosegold-end shadow-xs">
                  <Volume2 size={12} />
                  Panduan Spotify Wrapped
                </div>
                <div className="aspect-[9/16] w-[180px] overflow-hidden rounded-2xl border border-[#E6D5D9] bg-black shadow-lg sm:w-[195px]">
                  <video
                    src="./videos/tutorial-ruang-tuang.mp4?v=3"
                    controls
                    playsInline
                    preload="metadata"
                    poster={activeCategory.image}
                    aria-label="Video tutorial cara membuat kartu gaya Spotify Wrapped di tertaut"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              <div className="min-w-0 flex-1 space-y-4 text-center sm:text-left">
                <span className="inline-block rounded-full border border-[#EED5DA] bg-white px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-maroon-mauve">
                  Khusus Anniversary · 6 Slide Story
                </span>

                <div>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight text-maroon-deep">
                    {spotifyTpl.shortName} — {activeCategory.playlistTitle}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#5D434B] text-pretty sm:text-sm">
                    6 slide story interaktif ala <strong className="text-maroon-deep">Spotify Wrapped</strong>{' '}
                    khusus momen <strong className="text-maroon-deep">Anniversary</strong>: hitung
                    hari jadian, Top 4 momen &amp; foto, upload MP3 sendiri, Aura Mood, Voucher &amp;
                    Kartu Balasan.
                  </p>
                </div>

                <div className="flex items-baseline justify-center gap-2.5 pt-1 sm:justify-start">
                  <span className="font-display text-3xl font-extrabold tabular-nums text-maroon-plum">
                    {formatIDR(spotifyTpl.price)}
                  </span>
                  <span className="rounded-full border border-[#EDE0E2] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-maroon-mauve">
                    Bayar QRIS
                  </span>
                </div>

                <div className="flex flex-wrap justify-center gap-2.5 pt-1 sm:justify-start">
                  <button
                    type="button"
                    onClick={() => onUseCategoryAndStyle(activeCategory, spotifyTpl)}
                    className="focus-brand inline-flex items-center gap-2 rounded-full bg-maroon-plum px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-maroon-mauve active:scale-95 sm:text-sm"
                  >
                    Pakai Spotify Wrapped
                    <ArrowRight size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => openPreview(spotifyTpl)}
                    className="focus-brand inline-flex items-center gap-1.5 rounded-full border border-[#E2D0D4] bg-white px-4 py-2.5 text-xs font-semibold text-maroon-deep transition-colors hover:border-maroon-mauve"
                  >
                    <Eye size={14} />
                    Preview
                  </button>
                </div>
              </div>
            </div>
          ) : (
            ojolTpl && (
              <div className="flex flex-col justify-between gap-6 rounded-3xl border border-[#D4EBD7] bg-[#F4FBF5] p-6 shadow-[0_6px_24px_rgba(0,136,15,0.06)] sm:p-8 lg:col-span-6">
                {/* Interactive Mini Parcel Mockup */}
                <div className="overflow-hidden rounded-2xl border border-[#CEE8D1] bg-white shadow-sm">
                  <div className="flex items-center justify-between bg-gradient-to-r from-[#007D0E] to-[#00AA13] px-4 py-3 text-white">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.08em]">
                      <Bike size={14} />
                      {ojolPreset.driverName} · {ojolPreset.driverPlate}
                    </span>
                    <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold">
                      Di Depan Pagar
                    </span>
                  </div>
                  <div className="space-y-2.5 p-4 text-left">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#526957]">
                      <span className="inline-flex items-center gap-1 text-[#00880F]">
                        <MapPin size={12} />
                        Pengirim
                      </span>
                      <span className="h-0.5 flex-1 mx-2 bg-[#DCEADF]" />
                      <span className="rounded-full bg-[#E8F8EA] px-2 py-0.5 text-[10px] font-bold text-[#00880F]">
                        🛵 Titipan {activeCategory.label}
                      </span>
                    </div>
                    <div className="rounded-xl rounded-tl-sm bg-[#F2F7F3] px-3 py-2 text-xs leading-relaxed text-[#1B3320]">
                      “{ojolPreset.driverChat1}”
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <span className="inline-block rounded-full border border-[#CBEBD0] bg-white px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-[#00880F]">
                    Konsep Baru · {activeCategory.label}
                  </span>

                  <div>
                    <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#112416]">
                      {ojolTpl.name}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#46614C] text-pretty sm:text-sm">
                      {ojolTpl.summary}
                    </p>
                  </div>

                  <div className="flex items-baseline gap-2.5">
                    <span className="font-display text-3xl font-extrabold tabular-nums text-[#00880F]">
                      {formatIDR(ojolTpl.price)}
                    </span>
                    <span className="rounded-full border border-[#D4EBD7] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#00880F]">
                      Bayar QRIS
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => onUseCategoryAndStyle(activeCategory, ojolTpl)}
                      className="focus-brand inline-flex items-center gap-2 rounded-full bg-[#00AA13] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[#008F10] active:scale-95 sm:text-sm"
                    >
                      Pakai Gaya Diantar Gojek
                      <ArrowRight size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => openPreview(ojolTpl)}
                      className="focus-brand inline-flex items-center gap-1.5 rounded-full border border-[#CCE4CE] bg-white px-4 py-2.5 text-xs font-semibold text-[#112416] transition-colors hover:border-[#00AA13]"
                    >
                      <Eye size={14} />
                      Preview
                    </button>
                  </div>
                </div>
              </div>
            )
          )}

          {/* RIGHT COLUMN: Other Styles Available in This Category */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-6">
            {/* On Anniversary, also show Diantar Gojek right at top of Right Column */}
            {spotifyTpl && ojolTpl && (
              <article className="flex items-center justify-between gap-4 rounded-3xl border border-[#D4EBD7] bg-[#F7FCF7] p-4 shadow-[0_4px_14px_rgba(0,136,15,0.04)] transition-all hover:border-[#00AA13] sm:p-5">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex size-16 shrink-0 flex-col items-center justify-center gap-1 rounded-2xl bg-gradient-to-br from-[#00880F] to-[#00AA13] text-white sm:size-20">
                    <Bike size={22} />
                    <span className="font-display text-[9px] font-bold uppercase tracking-wider">
                      Driver Ojol
                    </span>
                  </div>
                  <div className="min-w-0">
                    <h4 className="truncate font-display text-sm font-bold text-maroon-deep sm:text-base">
                      {ojolTpl.name}
                    </h4>
                    <span className="mt-1 inline-block rounded-full bg-[#E8F8EA] px-2.5 py-0.5 text-[11px] font-semibold text-[#00880F]">
                      Baru · Chat Driver &amp; Paket Tiba
                    </span>
                    <p className="mt-1 truncate text-xs text-[#654B53]">
                      {formatIDR(ojolTpl.price)} · Foto bukti, Bintang 5 &amp; lagu MP3
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openPreview(ojolTpl)}
                    aria-label={`Preview ${ojolTpl.name}`}
                    className="focus-brand flex size-10 items-center justify-center rounded-full border border-[#CBEBD0] bg-white text-[#112416] transition-colors hover:border-[#00AA13]"
                  >
                    <Eye size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onUseCategoryAndStyle(activeCategory, ojolTpl)}
                    aria-label={`Pakai ${ojolTpl.name}`}
                    className="focus-brand flex size-10 items-center justify-center rounded-full bg-[#00AA13] text-white shadow-xs transition-all hover:bg-[#008F10]"
                  >
                    <ArrowRight size={16} />
                  </button>
                </div>
              </article>
            )}

            {/* Surat & Undangan Elegan */}
            {editorialTpl && (
              <article className="flex items-center justify-between gap-4 rounded-3xl border border-[#ECE0E2] bg-white p-4 shadow-[0_4px_14px_rgba(36,10,19,0.03)] transition-all hover:border-maroon-mauve/45 sm:p-5">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl border border-[#EFE2E4] sm:size-20">
                    <img
                      src={activeCategory.image}
                      alt={`${editorialTpl.name} - ${activeCategory.label}`}
                      loading="lazy"
                      className="h-full w-full object-cover object-center"
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="truncate font-display text-sm font-bold text-maroon-deep sm:text-base">
                      {editorialTpl.name}
                    </h4>
                    <span className="mt-1 inline-block rounded-full bg-[#FAF0F2] px-2.5 py-0.5 text-[11px] font-semibold text-maroon-mauve">
                      {activeCategory.id === 'Wedding'
                        ? 'Rekomendasi Wedding'
                        : 'Tipografi Serif + Segel Amplop'}
                    </span>
                    <p className="mt-1 truncate text-xs text-[#654B53]">
                      {formatIDR(editorialTpl.price)} · Surat panjang, foto &amp; MP3 latar
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openPreview(editorialTpl)}
                    aria-label={`Preview ${editorialTpl.name}`}
                    className="focus-brand flex size-10 items-center justify-center rounded-full border border-[#E6D6D9] bg-[#FAF6F7] text-maroon-deep transition-colors hover:border-maroon-mauve"
                  >
                    <Eye size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onUseCategoryAndStyle(activeCategory, editorialTpl)}
                    aria-label={`Pakai ${editorialTpl.name}`}
                    className="focus-brand flex size-10 items-center justify-center rounded-full bg-maroon-plum text-white shadow-xs transition-all hover:bg-maroon-mauve"
                  >
                    <ArrowRight size={16} />
                  </button>
                </div>
              </article>
            )}

            {/* Scrapbook Polaroid */}
            {scrapbookTpl && (
              <article className="flex items-center justify-between gap-4 rounded-3xl border border-[#ECE0E2] bg-white p-4 shadow-[0_4px_14px_rgba(36,10,19,0.03)] transition-all hover:border-maroon-mauve/45 sm:p-5">
                <div className="flex min-w-0 items-center gap-4">
                  <div
                    className="flex size-16 shrink-0 flex-col justify-between rounded-2xl border border-[#F2D5DC] p-2 sm:size-20"
                    style={{
                      background: 'linear-gradient(135deg, #FFF2F5 0%, #FADAE2 100%)',
                    }}
                  >
                    <span className="h-1.5 w-6 self-center rounded-full bg-maroon-mauve/40" />
                    <div className="rounded-lg bg-white p-1 text-center shadow-xs">
                      <p className="font-display text-[9px] font-extrabold text-maroon-deep">
                        Polaroid
                      </p>
                      <p className="text-[8px] font-semibold text-maroon-mauve">Notes</p>
                    </div>
                  </div>
                  <div className="min-w-0">
                    <h4 className="truncate font-display text-sm font-bold text-maroon-deep sm:text-base">
                      {scrapbookTpl.name}
                    </h4>
                    <span className="mt-1 inline-block rounded-full bg-[#FAF0F2] px-2.5 py-0.5 text-[11px] font-semibold text-maroon-mauve">
                      Kertas Kotak + Foto Polaroid
                    </span>
                    <p className="mt-1 truncate text-xs text-[#654B53]">
                      {formatIDR(scrapbookTpl.price)} · Selotip washi, sticky note &amp; MP3
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openPreview(scrapbookTpl)}
                    aria-label={`Preview ${scrapbookTpl.name}`}
                    className="focus-brand flex size-10 items-center justify-center rounded-full border border-[#E6D6D9] bg-[#FAF6F7] text-maroon-deep transition-colors hover:border-maroon-mauve"
                  >
                    <Eye size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onUseCategoryAndStyle(activeCategory, scrapbookTpl)}
                    aria-label={`Pakai ${scrapbookTpl.name}`}
                    className="focus-brand flex size-10 items-center justify-center rounded-full bg-maroon-plum text-white shadow-xs transition-all hover:bg-maroon-mauve"
                  >
                    <ArrowRight size={16} />
                  </button>
                </div>
              </article>
            )}

            {/* Included in All Styles: QR Code Love & Short Link */}
            <article className="flex items-center justify-between gap-4 rounded-3xl border border-[#ECE0E2] bg-white p-4 shadow-[0_4px_14px_rgba(36,10,19,0.03)] transition-all hover:border-maroon-mauve/45 sm:p-5">
              <div className="flex min-w-0 items-center gap-4">
                <div
                  className="flex size-16 shrink-0 flex-col items-center justify-center gap-1 rounded-2xl border border-maroon-mauve/30 sm:size-20"
                  style={{
                    background: 'linear-gradient(135deg, #240A13 0%, #4E162C 60%, #7D2948 100%)',
                  }}
                >
                  <Heart size={22} className="text-rosegold-end" fill="currentColor" />
                  <span className="font-display text-[9px] font-bold uppercase tracking-wider text-rosegold-start">
                    QR Love
                  </span>
                </div>
                <div className="min-w-0">
                  <h4 className="truncate font-display text-sm font-bold text-maroon-deep sm:text-base">
                    QR Code Bentuk Love &amp; Link Pendek
                  </h4>
                  <span className="mt-1 inline-block rounded-full bg-[#FAF0F2] px-2.5 py-0.5 text-[11px] font-semibold text-maroon-mauve">
                    Termasuk di Semua Gaya Kartu
                  </span>
                  <p className="mt-1 truncate text-xs text-[#654B53]">
                    Siap scan kamera setelah konfirmasi QRIS
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenCheckStatus}
                aria-label="Cek pesanan dan ambil QR Love"
                className="focus-brand flex size-10 shrink-0 items-center justify-center rounded-full bg-maroon-plum text-rosegold-end shadow-xs transition-all hover:bg-maroon-mauve"
              >
                <QrCode size={16} />
              </button>
            </article>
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
            className="glass-dark relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-rosegold-start/30 p-5 text-cream-main shadow-2xl sm:p-7"
          >
            <button
              type="button"
              onClick={() => setModalPreview(null)}
              aria-label="Tutup pratinjau"
              className="focus-brand absolute right-4 top-4 flex size-9 items-center justify-center rounded-full border border-rosegold-start/25 bg-white/10 text-cream-main hover:bg-rosegold-start/20"
            >
              <X size={16} />
            </button>

            <span className="inline-block rounded-full border border-rosegold-start/30 bg-rosegold-start/15 px-3 py-0.5 text-[11px] font-bold text-rosegold-end">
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
              <p className="text-rosegold-gradient font-display text-lg font-extrabold tabular-nums">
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
                  className="focus-brand inline-flex items-center gap-1.5 rounded-full border border-rosegold-start/35 px-4 py-2 text-xs font-semibold text-cream-main hover:bg-rosegold-start/15"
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
                  className="focus-brand bg-rosegold-gradient inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold text-maroon-deep shadow"
                >
                  <PenLine size={14} />
                  Gunakan Tema
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
