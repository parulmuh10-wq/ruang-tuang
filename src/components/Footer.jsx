import React from 'react'
import { BrandMark } from './Navbar'

export default function Footer({ onNavigate, onOpenCheckStatus, onOpenAdmin }) {
  return (
    <footer className="border-t border-[#EFE2E4] bg-white px-4 py-12 text-maroon-deep sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 md:flex-row">
        <div className="flex flex-col items-center gap-2 md:items-start">
          <BrandMark compact tone="dark" />
          <p className="text-xs text-[#654B53]">
            Tautkan Momen Spesial Lewat Ucapan Digital · QRIS Rp 15.000
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-medium text-[#654B53]">
          <button
            type="button"
            onClick={() => onNavigate('beranda')}
            className="focus-brand transition-colors hover:text-maroon-deep"
          >
            Beranda
          </button>
          <button
            type="button"
            onClick={() => onNavigate('momen')}
            className="focus-brand transition-colors hover:text-maroon-deep"
          >
            Kategori
          </button>
          <button
            type="button"
            onClick={() => onNavigate('katalog')}
            className="focus-brand transition-colors hover:text-maroon-deep"
          >
            Katalog
          </button>
          <button
            type="button"
            onClick={() => onNavigate('studio')}
            className="focus-brand font-bold text-maroon-mauve transition-colors hover:text-maroon-deep"
          >
            Coba Kartu
          </button>
          <button
            type="button"
            onClick={() => onNavigate('harga')}
            className="focus-brand transition-colors hover:text-maroon-deep"
          >
            Harga
          </button>
          {onOpenCheckStatus && (
            <button
              type="button"
              onClick={onOpenCheckStatus}
              className="focus-brand transition-colors hover:text-maroon-deep"
            >
              Cek Pesanan
            </button>
          )}
          <button
            type="button"
            onClick={onOpenAdmin}
            className="focus-brand text-[#9B7D86] transition-colors hover:text-maroon-deep"
          >
            Admin
          </button>
        </div>

        <p className="text-xs text-[#8A6D76]">&copy; 2026 tertaut. Semua hak dilindungi.</p>
      </div>
    </footer>
  )
}
