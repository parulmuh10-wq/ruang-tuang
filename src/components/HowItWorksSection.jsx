import React, { useState } from 'react'
import { Plus, Minus } from 'lucide-react'

const SIMPLE_STEPS = [
  {
    step: '01',
    title: 'Pilih Kategori & Gaya',
    desc: 'Pilih momenmu (Anniversary, Wedding, Ultah, Wisuda, dll) lalu tentukan gaya kartu favorit.',
  },
  {
    step: '02',
    title: 'Edit & Bayar QRIS Rp 15.000',
    desc: 'Isi ucapan, ganti foto & upload MP3 di Studio, lalu bayar praktis via QRIS & konfirmasi WA.',
  },
  {
    step: '03',
    title: 'Kirim Link & QR Love',
    desc: 'Setelah dikonfirmasi admin, ambil Link Pendek atau QR Code bentuk Love di Cek Pesanan.',
  },
]

const SIMPLE_FAQS = [
  {
    q: 'Apakah penerima harus install aplikasi?',
    a: 'Tidak perlu. Kartu ucapan terbuka langsung di browser HP maupun laptop dalam mode layar penuh.',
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

export default function HowItWorksSection() {
  const [openFaq, setOpenFaq] = useState(0)

  return (
    <section className="border-t border-[#E3ECE4] bg-[#F1F6F1] px-4 py-12 text-[#14261A] sm:px-6 sm:py-16">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {SIMPLE_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-[#DCE6DD] bg-white p-5 shadow-[0_2px_10px_rgba(16,40,24,0.03)]"
            >
              <span className="inline-flex rounded-full bg-[#EAF4EC] px-2.5 py-0.5 font-display text-xs font-extrabold tabular-nums text-[#15803D]">
                {item.step}
              </span>
              <h3 className="mt-3 font-display text-base font-bold text-[#14261A]">
                {item.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-pretty text-[#4F6356] sm:text-sm">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="divide-y divide-[#E7EFE8] rounded-2xl border border-[#DCE6DD] bg-white px-5 py-2 shadow-[0_2px_10px_rgba(16,40,24,0.03)]">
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
                  <span className="font-display text-sm font-bold text-[#14261A] sm:text-[15px]">
                    {faq.q}
                  </span>
                  <span
                    className={`flex size-7 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      isOpen
                        ? 'border-[#1DB954] bg-[#1DB954] text-white'
                        : 'border-[#D5E1D6] bg-[#F7FAF7] text-[#4A5E50]'
                    }`}
                  >
                    {isOpen ? <Minus size={13} /> : <Plus size={13} />}
                  </span>
                </button>
                {isOpen && (
                  <p className="mt-2.5 max-w-[65ch] text-xs leading-relaxed text-pretty text-[#4F6356] sm:text-sm">
                    {faq.a}
                  </p>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
