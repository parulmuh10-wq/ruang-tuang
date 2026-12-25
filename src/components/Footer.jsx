import React from 'react'
import { BrandMark } from './Navbar'

export default function Footer({ onNavigate, onOpenCheckStatus, onOpenAdmin }) {
  return (
    <footer className="border-t border-rosegold-start/15 bg-[#19060D] px-4 py-12 text-cream-main sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 md:flex-row">
        <div className="flex flex-col items-center gap-2 md:items-start">
          <BrandMark compact />
          <p className="text-xs text-cream-soft">
            Tautkan Momen Spesial Lewat Ucapan Digital · QRIS Rp 15.000
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-medium text-cream-soft">
          <button
            type="button"
            onClick={() => onNavigate('beranda')}
            className="focus-brand transition-colors hover:text-cream-main"
          >
            Beranda
          </button>
          <button
            type="button"
            onClick={() => onNavigate('momen')}
            className="focus-brand transition-colors hover:text-cream-main"
          >
            Kategori
          </button>
          <button
            type="button"
            onClick={() => onNavigate('katalog')}
            className="focus-brand transition-colors hover:text-cream-main"
          >
            Katalog
          </button>
          <button
            type="button"
            onClick={() => onNavigate('studio')}
            className="focus-brand font-semibold text-rosegold-end transition-colors hover:text-cream-main"
          >
            Coba Kartu
          </button>
          <button
            type="button"
            onClick={() => onNavigate('harga')}
            className="focus-brand transition-colors hover:text-cream-main"
          >
            Harga
          </button>
          {onOpenCheckStatus && (
            <button
              type="button"
              onClick={onOpenCheckStatus}
              className="focus-brand transition-colors hover:text-cream-main"
            >
              Cek Pesanan
            </button>
          )}
          <button
            type="button"
            onClick={onOpenAdmin}
            className="focus-brand text-cream-soft/60 transition-colors hover:text-cream-main"
          >
            Admin
          </button>
        </div>

        <p className="text-xs text-cream-soft/75">&copy; 2026 tertaut. Semua hak dilindungi.</p>
      </div>
    </footer>
  )
}
