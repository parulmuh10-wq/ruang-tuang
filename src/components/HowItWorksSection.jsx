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
  'Semua gaya desain: Diantar Gojek, Spotify Wrapped (Anniversary), Surat Elegan & Scrapbook',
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
    a: 'Pilih kategori acaramu dulu. Untuk kategori Anniversary tersedia Gaya Spotify Wrapped (6 Slide), Diantar Driver Gojek, Surat Elegan, dan Scrapbook Polaroid. Untuk Wedding, Ulang Tahun, Wisuda, Confess & Apresiasi tersedia Gaya Diantar Driver Gojek, Surat Elegan, dan Scrapbook Polaroid.',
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
      <section className="border-t border-[#F2E7E9] bg-[#FCF9FA] px-4 py-16 text-maroon-deep sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-maroon-mauve">
              Mudah &amp; Cepat
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-maroon-deep sm:text-4xl">
              Hanya 3 Langkah Singkat
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {SIMPLE_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-3xl border border-[#ECE0E2] bg-white p-7 text-center shadow-[0_4px_16px_rgba(36,10,19,0.03)]"
              >
                <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-maroon-plum font-display text-xl font-extrabold text-rosegold-end shadow-xs">
                  {item.step}
                </div>
                <h3 className="font-display text-lg font-bold text-maroon-deep">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#654B53] text-pretty">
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
        className="border-t border-[#F2E7E9] bg-white px-4 py-16 text-maroon-deep sm:px-6 sm:py-24 lg:px-8"
      >
        <div className="mx-auto max-w-4xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-maroon-mauve">
              Harga Transparan
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-maroon-deep sm:text-4xl">
              Satu Harga untuk Semua Momen
            </h2>
            <p className="mt-2.5 text-sm text-[#654B53] sm:text-base">
              Tanpa biaya tersembunyi—nikmati seluruh template, musik kustom, dan QR Code Love cukup
              dengan satu kali pembayaran QRIS.
            </p>
          </div>

          {/* Highlighted Single Transparent Pricing Card on White */}
          <div className="relative mx-auto max-w-lg rounded-3xl border-2 border-maroon-plum bg-white p-7 shadow-[0_18px_50px_rgba(78,22,44,0.09)] sm:p-9">
            <span className="bg-rosegold-gradient absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-1 text-xs font-bold text-maroon-deep shadow">
              Semua Fitur Termasuk
            </span>

            <div className="text-center">
              <h3 className="font-display text-xl font-bold text-maroon-deep">
                Paket Lengkap tertaut
              </h3>
              <p className="mt-1 text-sm text-[#654B53]">
                Cocok untuk Anniversary, Wedding, Ultah, Wisuda &amp; Confess.
              </p>

              <div className="my-6 flex items-baseline justify-center gap-1.5">
                <span className="font-display text-4xl font-extrabold tabular-nums text-maroon-plum sm:text-5xl">
                  {formatIDR(FIXED_PRICE_IDR)}
                </span>
                <span className="text-xs text-[#755A62]">/ kartu</span>
              </div>
            </div>

            <ul className="mb-8 space-y-3 text-sm text-maroon-deep">
              {INCLUDED_FEATURES.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-[#FAF0F2] text-maroon-mauve">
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
                  className="focus-brand inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-maroon-plum px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-maroon-mauve"
                >
                  <span>Edit di Studio</span>
                  <ArrowRight size={15} />
                </button>
              )}
              {onOpenCheckout && (
                <button
                  type="button"
                  onClick={onOpenCheckout}
                  className="focus-brand inline-flex flex-1 items-center justify-center rounded-2xl border border-[#DFCFD3] bg-white px-6 py-3.5 text-sm font-semibold text-maroon-deep transition-colors hover:border-maroon-mauve hover:bg-[#FCF8F9]"
                >
                  Bayar QRIS Sekarang
                </button>
              )}
            </div>
          </div>

          {/* FAQ Accordion */}
          <div className="mt-12 divide-y divide-[#F0E4E6] rounded-3xl border border-[#ECE0E2] bg-white px-6 py-2 shadow-[0_4px_16px_rgba(36,10,19,0.03)]">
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
                    <span className="font-display text-sm font-bold text-maroon-deep sm:text-[15px]">
                      {faq.q}
                    </span>
                    <span
                      className={`flex size-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isOpen
                          ? 'border-maroon-plum bg-maroon-plum text-white'
                          : 'border-[#E6D6D9] bg-[#FAF6F7] text-[#654B53]'
                      }`}
                    >
                      {isOpen ? <Minus size={13} /> : <Plus size={13} />}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="mt-2.5 max-w-[65ch] text-xs leading-relaxed text-[#654B53] text-pretty sm:text-sm">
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
