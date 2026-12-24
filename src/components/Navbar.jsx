import React, { useState } from 'react'
import { Menu, X } from 'lucide-react'

const NAV_ITEMS = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'katalog', label: 'Tutorial' },
  { id: 'studio', label: 'Studio' },
]

export function BrandMark({ size = 26 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="32" height="32" rx="9" fill="#1DB954" />
      <path
        d="M8 11.5L16 17.5L24 11.5"
        stroke="#0A0A0A"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="8"
        y="10.5"
        width="16"
        height="11.5"
        rx="2.6"
        stroke="#0A0A0A"
        strokeWidth="2.2"
      />
    </svg>
  )
}

export default function Navbar({ activeSection, onNavigate, onOpenCheckStatus }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLink = (id) => {
    setMobileOpen(false)
    onNavigate(id)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0A0A0A]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:h-16 sm:px-6">
        <button
          type="button"
          onClick={() => handleLink('beranda')}
          className="focus-brand flex items-center gap-2.5 rounded-lg py-1 text-left"
        >
          <BrandMark size={26} />
          <span className="font-display text-sm font-bold tracking-tight text-white sm:text-base">
            Ruang <span className="text-[#1ED760]">Tuang</span>
          </span>
        </button>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-6 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLink(item.id)}
                className={`focus-brand rounded-md px-1 py-1 text-sm font-medium transition-colors ${
                  isActive ? 'text-[#1ED760]' : 'text-white/65 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          {onOpenCheckStatus && (
            <button
              type="button"
              onClick={onOpenCheckStatus}
              className="focus-brand hidden rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-medium text-white/80 transition-colors hover:border-white/30 hover:text-white sm:inline-flex"
            >
              Cek Pesanan
            </button>
          )}

          <button
            type="button"
            onClick={() => handleLink('studio')}
            className="focus-brand hidden rounded-full bg-[#1DB954] px-4 py-1.5 text-xs font-bold text-[#07110A] transition-colors hover:bg-[#1ED760] sm:inline-flex"
          >
            Buat Kartu
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileOpen}
            className="focus-brand flex size-9 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white md:hidden"
          >
            {mobileOpen ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#111111] px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLink(item.id)}
                  className={`focus-brand rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                    isActive ? 'bg-white/10 text-[#1ED760]' : 'text-white/80 hover:bg-white/5'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
            <div className="mt-2 flex flex-col gap-2 border-t border-white/10 pt-3">
              {onOpenCheckStatus && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false)
                    onOpenCheckStatus()
                  }}
                  className="focus-brand w-full rounded-full border border-white/15 py-2.5 text-xs font-semibold text-white"
                >
                  Cek Status Pesanan
                </button>
              )}
              <button
                type="button"
                onClick={() => handleLink('studio')}
                className="focus-brand w-full rounded-full bg-[#1DB954] py-2.5 text-xs font-bold text-[#07110A]"
              >
                Buat Kartu Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
