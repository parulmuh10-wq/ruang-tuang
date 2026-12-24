import React, { useState } from 'react'
import { ArrowRight, Eye, PenLine, QrCode, Volume2, X } from 'lucide-react'
import { TEMPLATES } from '../data/templates'
import { formatIDR } from '../utils/shareLink'
import CardRenderer from './CardRenderer'

export default function CatalogSection({
  onEditTemplate,
  onOpenCheckStatus,
  onPreviewRecipient,
}) {
  const [modalTemplate, setModalTemplate] = useState(null)
  const tpl = TEMPLATES[0]

  return (
    <section
      id="katalog"
      className="border-t border-[#E3ECE4] bg-[#F1F6F1] px-4 py-12 text-[#14261A] sm:px-6 sm:py-16"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-7 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#14261A] sm:text-3xl">
              Paket lengkap Our Soundtrack
            </h2>
            <p className="mt-1 text-sm text-[#4D6354]">
              Satu harga Rp 15.000 via QRIS — tonton panduannya atau langsung edit sesuka hati.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModalTemplate(tpl)}
            className="focus-brand inline-flex w-fit items-center gap-1.5 text-xs font-bold text-[#15803D] hover:underline sm:text-sm"
          >
            <Eye size={14} />
            Preview hasil interaktif
          </button>
        </div>

        {/* PAWZO-style Split Showcase: Left Highlight + Right 3 Stacked Feature Cards */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left Featured Deal + Tutorial Card */}
          <div
            id="tutorial"
            className="flex flex-col items-center gap-6 rounded-3xl border border-[#D4E2D6] bg-[#E3EDE4] p-5 sm:flex-row sm:p-7 lg:col-span-6"
          >
            <div className="shrink-0">
              <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#1DB954] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.06em] text-white">
                <Volume2 size={12} />
                Tutorial 2 Menit
              </div>
              <div className="aspect-[9/16] w-[180px] overflow-hidden rounded-2xl border border-black/10 bg-black shadow-lg sm:w-[195px]">
                <video
                  src="./videos/tutorial-ruang-tuang.mp4?v=3"
                  controls
                  playsInline
                  preload="metadata"
                  aria-label="Video tutorial cara membuat kartu ucapan di Ruang Tuang"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>

            <div className="min-w-0 flex-1 space-y-4">
              <span className="inline-block text-[11px] font-bold uppercase tracking-[0.1em] text-[#15803D]">
                Edisi Spotify 3-Tab
              </span>

              <div>
                <h3 className="font-display text-2xl font-extrabold tracking-tight text-[#14261A]">
                  {tpl.name} — Paket Full Custom
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-pretty text-[#425548] sm:text-sm">
                  Tonton panduan lengkap cara isi 4 track cerita, ganti foto cover, upload lagu MP3
                  sendiri, sampai cara bayar QRIS.
                </p>
              </div>

              <div className="flex items-baseline gap-2.5 pt-1">
                <span className="font-display text-3xl font-extrabold tabular-nums text-[#14261A]">
                  {formatIDR(tpl.price)}
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#15803D]">
                  Sekali bayar
                </span>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onEditTemplate(tpl, 'pesan')}
                  className="focus-brand inline-flex items-center gap-2 rounded-full bg-[#1DB954] px-5 py-2.5 text-xs font-extrabold text-white shadow-sm transition-colors hover:bg-[#169C46] sm:text-sm"
                >
                  Edit di Studio
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: 3 Compact White Feature / Action Cards */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-6">
            <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#E2EAE3] bg-white p-4 shadow-[0_2px_10px_rgba(16,40,24,0.03)]">
              <div className="flex min-w-0 items-center gap-4">
                <img
                  src="./images/tpl-anniversary.jpg"
                  alt="Upload lagu MP3 sendiri"
                  loading="lazy"
                  className="size-16 shrink-0 rounded-xl object-cover sm:size-20"
                />
                <div className="min-w-0">
                  <h4 className="truncate font-display text-sm font-bold text-[#14261A] sm:text-base">
                    Upload Lagu MP3 Sendiri
                  </h4>
                  <span className="mt-1 inline-block rounded-full bg-[#EAF4EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                    Per track / semua track
                  </span>
                  <p className="mt-1 truncate text-xs text-[#566A5D]">
                    Langsung berputar di HP penerima
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onEditTemplate(tpl, 'musik')}
                aria-label="Upload MP3 di tab Musik Studio"
                className="focus-brand flex size-10 shrink-0 items-center justify-center rounded-full bg-[#1DB954] text-white transition-colors hover:bg-[#169C46]"
              >
                <PenLine size={16} />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#E2EAE3] bg-white p-4 shadow-[0_2px_10px_rgba(16,40,24,0.03)]">
              <div className="flex min-w-0 items-center gap-4">
                <img
                  src="./images/tpl-apresiasi.jpg"
                  alt="3 Voucher Kencan dan Wrapped"
                  loading="lazy"
                  className="size-16 shrink-0 rounded-xl object-cover sm:size-20"
                />
                <div className="min-w-0">
                  <h4 className="truncate font-display text-sm font-bold text-[#14261A] sm:text-base">
                    3 Voucher Kencan &amp; Wrapped
                  </h4>
                  <span className="mt-1 inline-block rounded-full bg-[#EAF4EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#15803D]">
                    Plus Kartu Balasan WA
                  </span>
                  <p className="mt-1 truncate text-xs text-[#566A5D]">
                    Bisa diklaim pasangan dengan konfeti
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalTemplate(tpl)}
                aria-label="Lihat preview hasil penerima"
                className="focus-brand flex size-10 shrink-0 items-center justify-center rounded-full bg-[#1DB954] text-white transition-colors hover:bg-[#169C46]"
              >
                <Eye size={16} />
              </button>
            </div>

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
                    Aktif setelah bayar QRIS
                  </span>
                  <p className="mt-1 truncate text-xs text-[#566A5D]">
                    Siap scan kamera atau dibagikan di chat
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenCheckStatus}
                aria-label="Cek pesanan dan ambil QR Love"
                className="focus-brand flex size-10 shrink-0 items-center justify-center rounded-full bg-[#1DB954] text-white transition-colors hover:bg-[#169C46]"
              >
                <QrCode size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {modalTemplate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setModalTemplate(null)}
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
              onClick={() => setModalTemplate(null)}
              aria-label="Tutup pratinjau"
              className="focus-brand absolute right-4 top-4 flex size-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white hover:bg-white/20"
            >
              <X size={16} />
            </button>

            <h3 id="preview-modal-title" className="pr-10 font-display text-xl font-bold">
              {modalTemplate.name}
            </h3>

            <div className="mt-4">
              <CardRenderer data={modalTemplate.defaults} template={modalTemplate} compact />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="font-display text-lg font-bold tabular-nums text-[#5CEB8B]">
                {formatIDR(modalTemplate.price)}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const chosen = modalTemplate
                    setModalTemplate(null)
                    onPreviewRecipient(chosen)
                  }}
                  className="focus-brand inline-flex items-center gap-1.5 rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
                >
                  <Eye size={14} />
                  Uji Layar Penuh
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const chosen = modalTemplate
                    setModalTemplate(null)
                    onEditTemplate(chosen, 'pesan')
                  }}
                  className="focus-brand inline-flex items-center gap-1.5 rounded-full bg-[#1DB954] px-4 py-2 text-xs font-bold text-[#07110A] hover:bg-[#1ED760]"
                >
                  <PenLine size={14} />
                  Edit di Studio
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
