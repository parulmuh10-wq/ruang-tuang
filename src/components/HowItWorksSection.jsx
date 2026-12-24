import React, { useState } from 'react'
import { Plus, Minus } from 'lucide-react'

const SIMPLE_STEPS = [
  {
    step: '01',
    title: 'Edit di Studio',
    desc: 'Ubah nama, 4 track ucapan, foto cover, voucher kencan, dan upload lagu MP3 pilihanmu.',
  },
  {
    step: '02',
    title: 'Bayar QRIS Rp 15.000',
    desc: 'Scan QRIS, unggah bukti bayar, lalu kirim konfirmasi singkat ke WhatsApp admin.',
  },
  {
    step: '03',
    title: 'Kirim Link & QR Love',
    desc: 'Setelah dikonfirmasi, ambil Link Pendek atau QR Code bentuk Love di menu Cek Pesanan.',
  },
]

const SIMPLE_FAQS = [
  {
    q: 'Apakah penerima harus install aplikasi?',
    a: 'Tidak perlu. Kartu ucapan terbuka langsung di browser HP maupun laptop dalam mode layar penuh.',
  },
  {
    q: 'Bagaimana cara memakai lagu sendiri?',
    a: 'Cukup unggah file MP3/M4A/WAV/OGG langsung di editor (per track atau terapkan ke semua track) agar ikut berputar di HP penerima.',
  },
  {
    q: 'Kapan Link Pendek dan QR Love aktif?',
    a: 'Langsung aktif setelah admin mengonfirmasi pembayaranmu. Kamu bisa mengambilnya lewat menu Cek Pesanan.',
  },
]

export default function HowItWorksSection() {
  const [openFaq, setOpenFaq] = useState(0)

  return (
    <section className="px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {SIMPLE_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-white/10 bg-[#121212] p-5"
            >
              <span className="font-display text-xs font-bold tabular-nums text-[#1ED760]">
                {item.step}
              </span>
              <h3 className="mt-2 font-display text-base font-bold text-white">{item.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-pretty text-white/60 sm:text-sm">
                {item.desc}
              </p>
            </div>
          ))}
        </div>

        <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#121212] px-5 py-2">
          {SIMPLE_FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx
            return (
              <div key={faq.q} className="py-3.5">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  className="focus-brand flex w-full items-center justify-between gap-4 text-left"
                >
                  <span className="font-display text-sm font-semibold text-white sm:text-[15px]">
                    {faq.q}
                  </span>
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-white/15 text-white/70">
                    {isOpen ? <Minus size={13} /> : <Plus size={13} />}
                  </span>
                </button>
                {isOpen && (
                  <p className="mt-2.5 max-w-[65ch] text-xs leading-relaxed text-pretty text-white/65 sm:text-sm">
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
