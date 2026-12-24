import React, { useState } from 'react'
import { Menu, X } from 'lucide-react'

const NAV_ITEMS = [
  { id: 'momen', label: 'Momen' },
  { id: 'katalog', label: 'Paket' },
  { id: 'tutorial', label: 'Tutorial' },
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
      <rect width="32" height="32" rx="9" fill="#5CEB8B" />
      <path
        d="M8 11.5L16 17.5L24 11.5"
        stroke="#0A2213"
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
        stroke="#0A2213"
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
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#14301E]/95 text-white backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:h-16 sm:px-6">
        <div className="flex items-center gap-8">
          <button
            type="button"
            onClick={() => handleLink('beranda')}
            className="focus-brand flex items-center gap-2.5 rounded-lg py-1 text-left"
          >
            <BrandMark size={26} />
            <span className="font-display text-sm font-extrabold tracking-[0.04em] text-white sm:text-base">
              RUANG <span className="text-[#5CEB8B]">TUANG</span>
            </span>
          </button>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-5 md:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLink(item.id)}
                  className={`focus-brand rounded-md px-1 py-1 text-xs font-semibold transition-colors sm:text-[13px] ${
                    isActive ? 'text-[#5CEB8B]' : 'text-white/75 hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {onOpenCheckStatus && (
            <button
              type="button"
              onClick={onOpenCheckStatus}
              className="focus-brand hidden rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-white/20 sm:inline-flex"
            >
              Cek Pesanan
            </button>
          )}

          <button
            type="button"
            onClick={() => handleLink('studio')}
            className="focus-brand hidden rounded-full bg-[#5CEB8B] px-4 py-1.5 text-xs font-extrabold text-[#072110] shadow-sm transition-colors hover:bg-[#7CF2A3] sm:inline-flex"
          >
            Buat Kartu
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileOpen}
            className="focus-brand flex size-9 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white md:hidden"
          >
            {mobileOpen ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#112618] px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLink(item.id)}
                  className={`focus-brand rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                    isActive ? 'bg-white/10 text-[#5CEB8B]' : 'text-white/85 hover:bg-white/5'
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
                  className="focus-brand w-full rounded-full border border-white/20 bg-white/5 py-2.5 text-xs font-semibold text-white"
                >
                  Cek Status Pesanan
                </button>
              )}
              <button
                type="button"
                onClick={() => handleLink('studio')}
                className="focus-brand w-full rounded-full bg-[#5CEB8B] py-2.5 text-xs font-extrabold text-[#072110]"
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
