import React, { useState } from 'react'
import { Plus, Minus, Check, ArrowRight } from 'lucide-react'
import { FIXED_PRICE_IDR } from '../utils/supabaseClient'
import { formatIDR } from '../utils/shareLink'

const SIMPLE_STEPS = [
  {
    step: '1',
    title: 'Pilih Kategori & Tema',
    desc: 'Tentukan momen spesialmu (Anniversary, Wedding, Ultah, Wisuda) lalu pilih gaya kartu favorit.',
  },
  {
    step: '2',
    title: 'Tulis Pesan & Lagu MP3',
    desc: 'Isi nama, rangkai kata-kata hangatmu, unggah foto kenangan & MP3, lalu lihat pratinjaunya langsung.',
  },
  {
    step: '3',
    title: 'Bagikan Tautan & QR Love',
    desc: 'Bayar praktis via QRIS Rp 15.000, lalu ambil tautan khusus & QR Code Love untuk dikirim lewat WhatsApp.',
  },
]

const INCLUDED_FEATURES = [
  'Semua 3 gaya desain: Spotify Wrapped (6 Slide), Surat Elegan & Scrapbook',
  'Upload foto kenangan & lagu MP3/audio sendiri',
  'Tautan kartu khusus & QR Code Bentuk Love siap scan',
  'Kartu Balasan PNG & ringkasan klaim voucher ke WhatsApp',
  'Aktif selamanya · Pembayaran satu kali praktis via QRIS',
]

const SIMPLE_FAQS = [
  {
    q: 'Apakah penerima harus install aplikasi?',
    a: 'Tidak perlu. Kartu ucapan tertaut terbuka langsung di browser HP maupun laptop dalam mode layar penuh.',
  },
  {
    q: 'Bagaimana cara mengganti kategori & gaya desain kartu?',
    a: 'Pilih kategori acaramu dulu (seperti Anniversary atau Wedding), lalu klik gaya desain yang diinginkan — Gaya Spotify Wrapped, Surat & Undangan Elegan, atau Scrapbook Polaroid.',
  },
  {
    q: 'Bagaimana cara memakai lagu sendiri?',
    a: 'Cukup unggah file MP3/M4A/WAV/OGG langsung di editor Studio agar otomatis ikut berputar saat penerima membuka kartu.',
  },
]

export default function HowItWorksSection({ onOpenStudio, onOpenCheckout }) {
  const [openFaq, setOpenFaq] = useState(0)

  return (
    <>
      {/* Cara Kerja: 3 Langkah Singkat */}
      <section className="border-t border-rosegold-start/15 px-4 py-16 text-cream-main sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-rosegold-start">
              Mudah &amp; Cepat
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-cream-main sm:text-4xl">
              Hanya 3 Langkah Singkat
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {SIMPLE_STEPS.map((item) => (
              <div key={item.step} className="glass-card rounded-3xl p-7 text-center">
                <div className="bg-rosegold-gradient mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl font-display text-xl font-extrabold text-maroon-deep shadow-brand">
                  {item.step}
                </div>
                <h3 className="font-display text-lg font-bold text-cream-main">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-cream-soft text-pretty">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Harga Transparan (Rp 15.000 via QRIS) + FAQ */}
      <section
        id="harga"
        className="border-t border-rosegold-start/15 px-4 py-16 text-cream-main sm:px-6 sm:py-24 lg:px-8"
      >
        <div className="mx-auto max-w-4xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-rosegold-start">
              Harga Transparan
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-cream-main sm:text-4xl">
              Satu Harga untuk Semua Momen
            </h2>
            <p className="mt-2.5 text-sm text-cream-soft sm:text-base">
              Tanpa biaya tersembunyi—nikmati seluruh template, musik kustom, dan QR Code Love cukup
              dengan satu kali pembayaran QRIS.
            </p>
          </div>

          {/* Highlighted Single Transparent Pricing Card */}
          <div className="relative mx-auto max-w-lg rounded-3xl border-2 border-rosegold-start bg-gradient-to-b from-maroon-mauve/40 to-maroon-deep/90 p-7 shadow-2xl shadow-rosegold-start/15 sm:p-9">
            <span className="bg-rosegold-gradient absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-1 text-xs font-bold text-maroon-deep shadow">
              Semua Fitur Termasuk
            </span>

            <div className="text-center">
              <h3 className="font-display text-xl font-bold text-cream-main">
                Paket Lengkap tertaut
              </h3>
              <p className="mt-1 text-sm text-cream-soft">
                Cocok untuk Anniversary, Wedding, Ultah, Wisuda &amp; Confess.
              </p>

              <div className="my-6 flex items-baseline justify-center gap-1.5">
                <span className="text-rosegold-gradient font-display text-4xl font-extrabold tabular-nums sm:text-5xl">
                  {formatIDR(FIXED_PRICE_IDR)}
                </span>
                <span className="text-xs text-cream-soft">/ kartu</span>
              </div>
            </div>

            <ul className="mb-8 space-y-3 text-sm text-cream-main">
              {INCLUDED_FEATURES.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-rosegold-start/20 text-rosegold-end">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              {onOpenStudio && (
                <button
                  type="button"
                  onClick={onOpenStudio}
                  className="focus-brand bg-rosegold-gradient inline-flex flex-1 items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold text-maroon-deep shadow-brand transition-all hover:brightness-105"
                >
                  <span>Edit di Studio</span>
                  <ArrowRight size={15} />
                </button>
              )}
              {onOpenCheckout && (
                <button
                  type="button"
                  onClick={onOpenCheckout}
                  className="focus-brand inline-flex flex-1 items-center justify-center rounded-2xl border border-rosegold-start/35 bg-white/5 px-6 py-3.5 text-sm font-semibold text-cream-main transition-colors hover:bg-rosegold-start/15"
                >
                  Bayar QRIS Sekarang
                </button>
              )}
            </div>
          </div>

          {/* FAQ Accordion */}
          <div className="glass-card mt-12 divide-y divide-rosegold-start/15 rounded-3xl px-6 py-2 shadow-glass">
            {SIMPLE_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx
              return (
                <div key={faq.q} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="focus-brand flex w-full items-center justify-between gap-4 text-left"
                  >
                    <span className="font-display text-sm font-bold text-cream-main sm:text-[15px]">
                      {faq.q}
                    </span>
                    <span
                      className={`flex size-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isOpen
                          ? 'bg-rosegold-gradient border-transparent text-maroon-deep'
                          : 'border-rosegold-start/30 bg-maroon-deep/60 text-cream-soft'
                      }`}
                    >
                      {isOpen ? <Minus size={13} /> : <Plus size={13} />}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 max-w-[65ch] text-xs leading-relaxed text-cream-soft text-pretty sm:text-sm">
                      {faq.a}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}
