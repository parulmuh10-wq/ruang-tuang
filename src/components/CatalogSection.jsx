import React, { useState } from 'react'
import { Check, Eye, PenLine, Volume2, X } from 'lucide-react'
import { TEMPLATES } from '../data/templates'
import { formatIDR } from '../utils/shareLink'
import CardRenderer from './CardRenderer'

export default function CatalogSection({ onEditTemplate, onPreviewRecipient }) {
  const [modalTemplate, setModalTemplate] = useState(null)
  const tpl = TEMPLATES[0]

  return (
    <section id="katalog" className="px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-5xl rounded-2xl border border-white/10 bg-[#121212] p-5 sm:p-8">
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-12 md:gap-8">
          {/* Left: Compact Tutorial Video */}
          <div id="tutorial" className="md:col-span-5">
            <div className="mx-auto aspect-[9/16] w-full max-w-[235px] overflow-hidden rounded-2xl border border-white/10 bg-black">
              <video
                src="./videos/tutorial-ruang-tuang.mp4?v=3"
                controls
                playsInline
                preload="metadata"
                aria-label="Video tutorial cara membuat kartu ucapan di Ruang Tuang"
                className="h-full w-full object-cover"
              />
            </div>
            <p className="mt-2.5 flex items-center justify-center gap-1.5 text-center text-xs text-white/55">
              <Volume2 size={13} className="text-[#1ED760]" />
              Video panduan 2 menit (nyalakan suara)
            </p>
          </div>

          {/* Right: Concise Feature Summary */}
          <div className="space-y-5 md:col-span-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {tpl.name}
              </h2>
              <span className="font-display text-xl font-bold tabular-nums text-[#1ED760]">
                {formatIDR(tpl.price)}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-pretty text-white/65">
              Satu template Spotify 3-tab lengkap (Diputar, Playlist, Wrapped) yang semua teks,
              foto cover, dan lagu MP3-nya bisa kamu ubah sendiri.
            </p>

            <ul className="space-y-2.5 text-sm text-white/85">
              {[
                '4 track ucapan dengan warna tema & foto masing-masing',
                'Upload file MP3 sendiri per track atau pakai 1 lagu bersama',
                '3 Voucher Kencan interaktif + Kartu Balasan ke WhatsApp',
                'Bayar via QRIS -> langsung dapat Link Pendek & QR Love',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <Check size={15} className="mt-0.5 shrink-0 text-[#1ED760]" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onEditTemplate(tpl)}
                className="focus-brand inline-flex items-center gap-2 rounded-full bg-[#1DB954] px-5 py-2.5 text-xs font-bold text-[#07110A] transition-colors hover:bg-[#1ED760] sm:text-sm"
              >
                <PenLine size={14} />
                Edit di Studio
              </button>

              <button
                type="button"
                onClick={() => setModalTemplate(tpl)}
                className="focus-brand inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-white/10 sm:text-sm"
              >
                <Eye size={14} />
                Preview Hasil
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Simple Preview Modal */}
      {modalTemplate && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setModalTemplate(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="preview-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/12 bg-[#121212] p-5 text-white sm:p-7"
          >
            <button
              type="button"
              onClick={() => setModalTemplate(null)}
              aria-label="Tutup pratinjau"
              className="focus-brand absolute right-4 top-4 flex size-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/15"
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
              <p className="font-display text-lg font-bold tabular-nums text-[#1ED760]">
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
                  className="focus-brand inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
                >
                  <Eye size={14} />
                  Uji Layar Penuh
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const chosen = modalTemplate
                    setModalTemplate(null)
                    onEditTemplate(chosen)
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
