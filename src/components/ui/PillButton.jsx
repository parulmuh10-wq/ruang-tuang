import React from 'react'
import { ArrowUpRight } from 'lucide-react'

const VARIANTS = {
  ember: {
    btn: 'bg-maroon-plum text-white hover:bg-maroon-mauve shadow-sm',
    circle: 'bg-rosegold-gradient text-maroon-deep',
  },
  brand: {
    btn: 'bg-maroon-plum text-white hover:bg-maroon-mauve shadow-sm',
    circle: 'bg-rosegold-gradient text-maroon-deep',
  },
  rosegold: {
    btn: 'bg-rosegold-gradient text-maroon-deep hover:brightness-105 shadow-brand',
    circle: 'bg-maroon-deep text-rosegold-end',
  },
  white: {
    btn: 'bg-white text-maroon-deep border border-[#E5D4D8] hover:bg-[#FAF5F6]',
    circle: 'bg-maroon-plum text-white',
  },
  glass: {
    btn: 'bg-white/10 text-cream-main border border-rosegold-start/30 hover:bg-rosegold-start/15 backdrop-blur-md',
    circle: 'bg-rosegold-start/20 text-rosegold-end',
  },
  dark: {
    btn: 'bg-maroon-deep text-cream-main border border-rosegold-start/25 hover:bg-maroon-plum',
    circle: 'bg-rosegold-gradient text-maroon-deep',
  },
}

export default function PillButton({
  children,
  variant = 'brand',
  icon: Icon = ArrowUpRight,
  size = 'md',
  className = '',
  onClick,
  href,
  target,
  rel,
  type = 'button',
  disabled = false,
  ...rest
}) {
  const styles = VARIANTS[variant] || VARIANTS.brand
  const sizeClasses =
    size === 'sm'
      ? 'pl-4 pr-1.5 py-1.5 text-xs gap-2.5'
      : size === 'lg'
        ? 'pl-6 pr-2 py-2 text-xs sm:text-sm gap-3.5'
        : 'pl-5 pr-1.5 py-1.5 text-xs sm:text-[13px] gap-3'
  const circleSize = size === 'sm' ? 'h-6 w-6' : size === 'lg' ? 'h-9 w-9' : 'h-8 w-8'
  const iconSize = size === 'sm' ? 13 : 15

  const inner = (
    <>
      <span className="font-display font-bold uppercase tracking-[0.06em] whitespace-nowrap">
        {children}
      </span>
      <span
        className={`flex items-center justify-center rounded-full transition-transform duration-300 ease-out group-hover:rotate-45 group-hover:scale-105 ${circleSize} ${styles.circle}`}
      >
        <Icon size={iconSize} strokeWidth={2.2} />
      </span>
    </>
  )

  const base = `group inline-flex items-center justify-between rounded-full transition-all duration-300 ease-out focus-brand active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none ${sizeClasses} ${styles.btn} ${className}`

  if (href) {
    return (
      <a href={href} target={target} rel={rel} className={base} {...rest}>
        {inner}
      </a>
    )
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={base} {...rest}>
      {inner}
    </button>
  )
}
