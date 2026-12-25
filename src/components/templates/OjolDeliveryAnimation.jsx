import React, { useId, useState, useEffect } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'

const PHASES = [
  { id: 'pickup', label: '1. Ambil Surat', short: 'Ambil' },
  { id: 'riding', label: '2. Di Jalan', short: 'Antar' },
  { id: 'arrived', label: '3. Sampai!', short: 'Sampai' },
]

export default function OjolDeliveryAnimation({
  sender = 'Pengirim',
  recipient = 'Penerima',
  driverName = 'Bang Jek',
  compact = false,
  autoLoop = false,
}) {
  const uid = useId().replace(/:/g, '')
  const roadGradId = `roadSurface_${uid}`
  const bodyGradId = `gojekGreenBody_${uid}`
  const shouldReduceMotion = useReducedMotion()
  const [phaseIdx, setPhaseIdx] = useState(shouldReduceMotion ? 2 : 0)
  const [runId, setRunId] = useState(0)

  useEffect(() => {
    if (shouldReduceMotion) {
      setPhaseIdx(2)
      return undefined
    }

    setPhaseIdx(0)
    const t1 = setTimeout(() => setPhaseIdx(1), 1350)
    const t2 = setTimeout(() => setPhaseIdx(2), 2950)
    let tLoop
    if (autoLoop) {
      tLoop = setTimeout(() => setRunId((k) => k + 1), 6200)
    }
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      if (tLoop) clearTimeout(tLoop)
    }
  }, [runId, shouldReduceMotion, autoLoop])

  const phase = PHASES[phaseIdx]?.id || 'arrived'

  const handleReplay = () => {
    if (shouldReduceMotion) {
      setPhaseIdx((prev) => (prev + 1) % PHASES.length)
      return
    }
    setPhaseIdx(0)
    setRunId((k) => k + 1)
  }

  // Exact horizontal scooter positions across viewBox (0..640)
  const scooterX = phase === 'pickup' ? 132 : phase === 'riding' ? 320 : 476

  const statusHeadline =
    phase === 'pickup'
      ? `${driverName} lagi ngambil surat titipan dari ${sender}...`
      : phase === 'riding'
        ? `${driverName} meluncur antar surat ke rumah ${recipient}!`
        : `Surat sudah sampai di depan rumah ${recipient}!`

  return (
    <div className="overflow-hidden rounded-2xl border border-[#CBEBD0] bg-white shadow-sm">
      {/* Mini Story Header & Interactive Replay / Step Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAF3EC] bg-[#F5FBF6] px-3 py-2">
        <div className="flex items-center gap-1" role="group" aria-label="Tahap animasi pengantaran">
          {PHASES.map((step, idx) => {
            const isCurrent = idx === phaseIdx
            const isDone = idx < phaseIdx
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => setPhaseIdx(idx)}
                className={`focus-brand rounded-full px-2.5 py-0.5 text-[10px] font-bold transition-colors ${
                  isCurrent
                    ? 'bg-[#00AA13] text-white'
                    : isDone
                      ? 'bg-[#E1F6E4] text-[#007D0E]'
                      : 'bg-white text-[#647A69] border border-[#DCEADF]'
                }`}
              >
                {compact ? step.short : step.label}
              </button>
            )
          })}
        </div>

        <button
          type="button"
          onClick={handleReplay}
          className="focus-brand inline-flex items-center gap-1 rounded-full border border-[#CBEBD0] bg-white px-2.5 py-0.5 text-[10px] font-bold text-[#007D0E] transition-colors hover:bg-[#00AA13] hover:text-white"
        >
          <RotateCcw size={10} />
          Putar Ulang
        </button>
      </div>

      {/* Responsive GPU-Animated SVG Scene */}
      <div className="relative bg-gradient-to-b from-[#EAF8ED] via-[#F5FBF6] to-[#FFFFFF]">
        <svg
          key={runId}
          viewBox="0 0 640 198"
          className={`block w-full select-none ${compact ? 'h-auto max-h-[168px]' : 'h-auto'}`}
          role="img"
          aria-label={statusHeadline}
        >
          <defs>
            <linearGradient id={roadGradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2B3D30" />
              <stop offset="100%" stopColor="#1D2B21" />
            </linearGradient>
            <linearGradient id={bodyGradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#17C92C" />
              <stop offset="100%" stopColor="#008E10" />
            </linearGradient>
          </defs>

          {/* Background Clouds */}
          <motion.g
            initial={{ x: 0 }}
            animate={shouldReduceMotion ? { x: 0 } : { x: phase === 'riding' ? -24 : 0 }}
            transition={{ duration: 1.5, ease: [0.23, 1, 0.32, 1] }}
            opacity="0.7"
          >
            <ellipse cx="185" cy="36" rx="28" ry="11" fill="#FFFFFF" />
            <ellipse cx="204" cy="33" rx="18" ry="9" fill="#FFFFFF" />
            <ellipse cx="445" cy="28" rx="32" ry="12" fill="#FFFFFF" />
            <ellipse cx="468" cy="26" rx="20" ry="9" fill="#FFFFFF" />
          </motion.g>

          {/* Decorative Sun */}
          <circle cx="322" cy="34" r="14" fill="#FFE082" opacity="0.85" />

          {/* Grass Horizon & Road */}
          <rect x="0" y="140" width="640" height="10" fill="#BCE8C3" />
          <rect x="0" y="150" width="640" height="48" fill={`url(#${roadGradId})`} />
          {/* Dashed Center Lane */}
          <motion.line
            x1="0"
            y1="173"
            x2="680"
            y2="173"
            stroke="#FFFFFF"
            strokeOpacity="0.65"
            strokeWidth="3"
            strokeDasharray="18 16"
            animate={
              shouldReduceMotion
                ? { x: 0 }
                : { x: phase === 'riding' ? [-34, 0] : 0 }
            }
            transition={
              phase === 'riding' && !shouldReduceMotion
                ? { duration: 0.45, repeat: Infinity, ease: 'linear' }
                : { duration: 0.3 }
            }
          />

          {/* LEFT COTTAGE: SENDER HOUSE (x ~ 22..96) */}
          <g aria-label="Rumah Pengirim">
            <rect x="24" y="88" width="66" height="54" rx="4" fill="#FFF7EE" stroke="#E7C8B5" strokeWidth="2" />
            <polygon points="16,90 57,54 98,90" fill="#7D2948" />
            <rect x="46" y="108" width="22" height="34" rx="3" fill="#4E162C" />
            <circle cx="63" cy="126" r="2" fill="#F7C5B8" />
            {/* Porch stand */}
            <rect x="88" y="122" width="12" height="20" rx="2" fill="#D5B29E" />
            {/* Sender Label Pill */}
            <rect x="14" y="158" width="90" height="22" rx="11" fill="#4E162C" />
            <text
              x="59"
              y="173"
              textAnchor="middle"
              fill="#FFF7F5"
              fontSize="10"
              fontWeight="700"
              fontFamily="Nunito, sans-serif"
            >
              {String(sender || 'Pengirim').slice(0, 12)}
            </text>
          </g>

          {/* RIGHT HOUSE: RECIPIENT HOUSE (x ~ 540..618) */}
          <g aria-label="Rumah Penerima">
            <rect x="546" y="84" width="70" height="58" rx="4" fill="#FFFFFF" stroke="#CBEBD0" strokeWidth="2" />
            <polygon points="538,86 581,48 624,86" fill="#00880F" />
            <rect x="569" y="106" width="24" height="36" rx="3" fill="#164020" />
            <rect x="553" y="96" width="12" height="12" rx="2" fill="#FFE8A3" />
            <rect x="598" y="96" width="12" height="12" rx="2" fill="#FFE8A3" />
            {/* Flag / Heart on roof when arrived */}
            <motion.circle
              cx="581"
              cy="40"
              r="7"
              fill="#F2A2A2"
              animate={{ scale: phase === 'arrived' ? [1, 1.25, 1] : 0.85, opacity: phase === 'arrived' ? 1 : 0.45 }}
              transition={{ duration: 0.9, repeat: phase === 'arrived' ? Infinity : 0 }}
            />
            {/* Recipient Label Pill */}
            <rect x="536" y="158" width="90" height="22" rx="11" fill="#00AA13" />
            <text
              x="581"
              y="173"
              textAnchor="middle"
              fill="#FFFFFF"
              fontSize="10"
              fontWeight="700"
              fontFamily="Nunito, sans-serif"
            >
              {String(recipient || 'Kamu').slice(0, 12)}
            </text>
          </g>

          {/* SCOOTER + GOJEK DRIVER GROUP */}
          <motion.g
            initial={{ x: shouldReduceMotion ? 476 : 74 }}
            animate={{ x: scooterX }}
            transition={{
              duration: shouldReduceMotion ? 0 : phase === 'pickup' ? 0.55 : 1.35,
              ease: [0.23, 1, 0.32, 1],
            }}
          >
            {/* Soft Ground Shadow */}
            <ellipse cx="0" cy="154" rx="44" ry="5" fill="#0B1910" opacity="0.32" />

            {/* Suspension Gentle Bounce while Riding */}
            <motion.g
              animate={
                shouldReduceMotion
                  ? { y: 0 }
                  : phase === 'riding'
                    ? { y: [0, -2.5, 0] }
                    : { y: 0 }
              }
              transition={
                phase === 'riding' && !shouldReduceMotion
                  ? { duration: 0.28, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 0.2 }
              }
            >
              {/* Wind Speed Lines */}
              {phase === 'riding' && (
                <g opacity="0.55" stroke="#00AA13" strokeWidth="2.2" strokeLinecap="round">
                  <line x1="-68" y1="112" x2="-48" y2="112" />
                  <line x1="-76" y1="124" x2="-52" y2="124" />
                  <line x1="-60" y1="135" x2="-44" y2="135" />
                </g>
              )}

              {/* Rear GoSend Delivery Box */}
              <rect x="-38" y="102" width="26" height="22" rx="5" fill="#00880F" stroke="#0A4512" strokeWidth="1.5" />
              <rect x="-34" y="106" width="18" height="4" rx="2" fill="#A6F0AE" />
              {/* Tiny envelope edge peeking when tucked inside bag during riding */}
              {phase === 'riding' && (
                <g>
                  <rect x="-33" y="94" width="16" height="11" rx="2" fill="#FFF7F5" stroke="#E5B9A8" strokeWidth="1.4" />
                  <polyline points="-33,95 -25,101 -17,95" fill="none" stroke="#7D2948" strokeWidth="1.3" />
                </g>
              )}

              {/* Driver Body (Jacket Hijau Gojek) */}
              <path d="M-12 104 C-12 88, 8 88, 12 106 L10 124 L-12 124 Z" fill="#00AA13" stroke="#0A4512" strokeWidth="1.6" />
              {/* Reflective Vest Stripe */}
              <rect x="-6" y="103" width="14" height="4" rx="2" fill="#E8FFE8" opacity="0.85" />

              {/* Driver Head & Iconic Helmet */}
              <circle cx="0" cy="79" r="13" fill="#00880F" stroke="#0A4512" strokeWidth="1.6" />
              <path d="M-12 77 C-8 64, 10 64, 13 77 Z" fill="#17C92C" />
              {/* Visor / Face */}
              <path d="M3 75 H13 C14 78, 14 84, 10 86 H3 Z" fill="#1D2B21" />
              <circle cx="7" cy="80" r="1.4" fill="#FFFFFF" opacity="0.7" />

              {/* Driver Arm reaching handlebar / greeting */}
              <motion.path
                d={phase === 'pickup' ? 'M2 102 L-14 110' : 'M4 102 L22 106'}
                stroke="#007D0E"
                strokeWidth="5.5"
                strokeLinecap="round"
                fill="none"
                transition={{ duration: 0.25 }}
              />

              {/* Scooter Chassis */}
              <path
                d="M-30 132 H16 L24 110 H30 L24 138 H-28 C-34 138, -36 132, -30 132 Z"
                fill={`url(#${bodyGradId})`}
                stroke="#0A4512"
                strokeWidth="1.6"
              />
              {/* Seat */}
              <path d="M-18 122 H6 C8 122, 9 126, 5 127 H-18 Z" fill="#1E2822" />
              {/* Handlebar & Headlight */}
              <line x1="22" y1="103" x2="29" y2="103" stroke="#1E2822" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="31" cy="117" r="4" fill="#FFF2A6" />

              {/* Rear Wheel */}
              <motion.g
                style={{ transformOrigin: '-22px 142px' }}
                animate={
                  phase === 'riding' && !shouldReduceMotion
                    ? { rotate: 360 }
                    : { rotate: 0 }
                }
                transition={
                  phase === 'riding' && !shouldReduceMotion
                    ? { duration: 0.4, repeat: Infinity, ease: 'linear' }
                    : { duration: 0.2 }
                }
              >
                <circle cx="-22" cy="142" r="12" fill="#1C241E" />
                <circle cx="-22" cy="142" r="5" fill="#D5E0D7" />
                <line x1="-22" y1="136" x2="-22" y2="148" stroke="#5A6B5D" strokeWidth="1.5" />
                <line x1="-28" y1="142" x2="-16" y2="142" stroke="#5A6B5D" strokeWidth="1.5" />
              </motion.g>

              {/* Front Wheel */}
              <motion.g
                style={{ transformOrigin: '24px 142px' }}
                animate={
                  phase === 'riding' && !shouldReduceMotion
                    ? { rotate: 360 }
                    : { rotate: 0 }
                }
                transition={
                  phase === 'riding' && !shouldReduceMotion
                    ? { duration: 0.4, repeat: Infinity, ease: 'linear' }
                    : { duration: 0.2 }
                }
              >
                <circle cx="24" cy="142" r="12" fill="#1C241E" />
                <circle cx="24" cy="142" r="5" fill="#D5E0D7" />
                <line x1="24" y1="136" x2="24" y2="148" stroke="#5A6B5D" strokeWidth="1.5" />
                <line x1="18" y1="142" x2="30" y2="142" stroke="#5A6B5D" strokeWidth="1.5" />
              </motion.g>
            </motion.g>
          </motion.g>

          {/* HERO ENVELOPE HANDOFF ANIMATION (Sender Porch -> Courier Box -> Recipient Porch!) */}
          {phase === 'pickup' && (
            <motion.g
              initial={{ x: 84, y: 112, scale: 1, rotate: -6, opacity: 1 }}
              animate={
                shouldReduceMotion
                  ? { x: 108, y: 98, scale: 0.85, rotate: 0, opacity: 1 }
                  : {
                      x: [84, 96, 110, 107],
                      y: [112, 74, 82, 104],
                      scale: [1, 1.15, 0.95, 0.8],
                      rotate: [-8, 12, -4, 0],
                      opacity: [1, 1, 1, 0.95],
                    }
              }
              transition={{ duration: 0.95, delay: 0.35, ease: [0.23, 1, 0.32, 1] }}
            >
              <rect x="-15" y="-10" width="30" height="20" rx="3" fill="#FFF7F5" stroke="#7D2948" strokeWidth="1.8" />
              <polyline points="-14,-9 0,2 14,-9" fill="none" stroke="#7D2948" strokeWidth="1.8" />
              <circle cx="0" cy="1" r="3.5" fill="#F2A2A2" />
            </motion.g>
          )}

          {phase === 'arrived' && (
            <g>
              {/* Pop-up Sparkles on Arrival */}
              <motion.g
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: [0, 1, 0.85], scale: [0.85, 1.1, 1] }}
                transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
              >
                <text x="508" y="64" fontSize="14" fill="#F5A623">✦</text>
                <text x="546" y="72" fontSize="12" fill="#00AA13">✦</text>
                <text x="524" y="54" fontSize="11" fill="#7D2948">♥</text>
              </motion.g>

              {/* Envelope Handed Out by Driver to Recipient */}
              <motion.g
                initial={{ x: 454, y: 102, scale: 0.78, rotate: 0 }}
                animate={
                  shouldReduceMotion
                    ? { x: 522, y: 88, scale: 1.28, rotate: -4 }
                    : {
                        x: [454, 488, 522],
                        y: [102, 70, 88],
                        scale: [0.78, 1.25, 1.32],
                        rotate: [0, -10, -4],
                      }
                }
                transition={{ duration: 0.65, ease: [0.23, 1, 0.32, 1] }}
              >
                <rect x="-17" y="-11" width="34" height="22" rx="4" fill="#FFF7F5" stroke="#7D2948" strokeWidth="1.8" />
                <polyline points="-16,-10 0,3 16,-10" fill="none" stroke="#7D2948" strokeWidth="1.8" />
                <circle cx="0" cy="2" r="4" fill="#F2A2A2" />
              </motion.g>
            </g>
          )}
        </svg>

        {/* Live Status Caption Bar Below Animation */}
        <div className="border-t border-[#EAF3EC] bg-white px-3.5 py-2 text-center text-[11px] font-semibold text-[#184B1F]">
          {statusHeadline}
        </div>
      </div>
    </div>
  )
}
