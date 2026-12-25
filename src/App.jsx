import React, { useState, useEffect, useCallback } from 'react'
import { MotionConfig } from 'framer-motion'
import Navbar from './components/Navbar'
import HeroSection from './components/HeroSection'
import MomentSection from './components/MomentSection'
import CatalogSection from './components/CatalogSection'
import StudioSection from './components/StudioSection'
import HowItWorksSection from './components/HowItWorksSection'
import CheckoutModal from './components/CheckoutModal'
import RecipientView from './components/RecipientView'
import AdminPanel from './components/AdminPanel'
import Footer from './components/Footer'
import {
  MOMENT_CARDS,
  TEMPLATES,
  OJOL_PRESETS,
  getTemplatesForCategory,
  buildCardDataForCategoryAndStyle,
} from './data/templates'
import { parseCardFromHash, parseSlugFromHash } from './utils/shareLink'
import { fetchCardFromCloud } from './utils/supabaseClient'
import { audioEngine } from './utils/audioEngine'

function makeCardDataFromTemplate(tpl) {
  const clonedExtra = tpl.defaults.extra
    ? {
        ...tpl.defaults.extra,
        ...(Array.isArray(tpl.defaults.extra.stickyNotes)
          ? { stickyNotes: tpl.defaults.extra.stickyNotes.map((n) => ({ ...n })) }
          : {}),
        ...(Array.isArray(tpl.defaults.extra.tracks)
          ? { tracks: tpl.defaults.extra.tracks.map((tr) => ({ ...tr })) }
          : {}),
        ...(Array.isArray(tpl.defaults.extra.vouchers)
          ? { vouchers: tpl.defaults.extra.vouchers.map((vc) => ({ ...vc })) }
          : {}),
      }
    : undefined

  return {
    ...tpl.defaults,
    ...(clonedExtra ? { extra: clonedExtra } : {}),
    customMusicUrl: '',
    customMusicName: '',
  }
}

export default function App() {
  const [activeCategoryId, setActiveCategoryId] = useState(MOMENT_CARDS[0].id)
  const [selectedTemplate, setSelectedTemplate] = useState(TEMPLATES[0])
  const [cardData, setCardData] = useState(() => makeCardDataFromTemplate(TEMPLATES[0]))
  const [activeSection, setActiveSection] = useState('beranda')
  const [studioTabRequest, setStudioTabRequest] = useState(null)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [checkoutTab, setCheckoutTab] = useState('qris')
  const [adminOpen, setAdminOpen] = useState(() => window.location.hash === '#admin')
  const [cloudLoading, setCloudLoading] = useState(() => Boolean(parseSlugFromHash()))
  const [cloudError, setCloudError] = useState('')
  const [recipientState, setRecipientState] = useState(() => {
    const parsed = parseCardFromHash()
    if (!parsed) return null
    const matchedTpl = TEMPLATES.find((t) => t.id === parsed.templateId) || TEMPLATES[0]
    return {
      data: parsed,
      template: matchedTpl,
      isShareLink: true,
    }
  })

  // Load card from Supabase if #k=<slug> is present in URL hash
  const loadFromHash = useCallback(async () => {
    setCloudError('')
    if (window.location.hash === '#admin') {
      setAdminOpen(true)
      setRecipientState(null)
      return
    }
    setAdminOpen(false)
    const slug = parseSlugFromHash()
    if (slug) {
      setCloudLoading(true)
      const fetched = await fetchCardFromCloud(slug)
      setCloudLoading(false)
      if (fetched) {
        const matchedTpl = TEMPLATES.find((t) => t.id === fetched.templateId) || TEMPLATES[0]
        setRecipientState({
          data: fetched,
          template: matchedTpl,
          isShareLink: true,
        })
      } else {
        setCloudError(
          'Kartu belum aktif (masih menunggu konfirmasi pembayaran oleh admin) atau tautan tidak ditemukan.'
        )
        setRecipientState(null)
      }
      return
    }

    const parsed = parseCardFromHash()
    if (parsed) {
      const matchedTpl = TEMPLATES.find((t) => t.id === parsed.templateId) || TEMPLATES[0]
      setRecipientState({
        data: parsed,
        template: matchedTpl,
        isShareLink: true,
      })
    } else {
      setRecipientState(null)
    }
  }, [])

  useEffect(() => {
    if (parseSlugFromHash()) {
      loadFromHash()
    }
    window.addEventListener('hashchange', loadFromHash)
    return () => window.removeEventListener('hashchange', loadFromHash)
  }, [loadFromHash])

  // Track active navigation section while scrolling store mode
  useEffect(() => {
    if (recipientState) return
    const sectionIds = ['beranda', 'momen', 'katalog', 'studio', 'harga']
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]?.target?.id) {
          setActiveSection(visible[0].target.id)
        }
      },
      { rootMargin: '-30% 0px -45% 0px', threshold: [0.15, 0.4, 0.65] }
    )

    sectionIds.forEach((id) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })

    return () => observer.disconnect()
  }, [recipientState])

  const scrollToSection = useCallback((id) => {
    audioEngine.stop()
    setActiveSection(id)
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [])

  const activeCategory =
    MOMENT_CARDS.find((c) => c.id === activeCategoryId) || MOMENT_CARDS[0]

  const handleSelectCategory = useCallback(
    (categoryCard, scrollDown = true) => {
      audioEngine.stop()
      setActiveCategoryId(categoryCard.id)
      const allowed = getTemplatesForCategory(categoryCard.id)
      const nextTpl = allowed.some((t) => t.id === selectedTemplate.id)
        ? selectedTemplate
        : allowed[0]
      setSelectedTemplate(nextTpl)
      setCardData(buildCardDataForCategoryAndStyle(categoryCard, nextTpl))
      if (scrollDown) {
        scrollToSection('katalog')
      }
    },
    [scrollToSection, selectedTemplate]
  )

  const handleUseCategoryAndStyle = useCallback(
    (categoryCard, tpl, preferredTab = 'pesan') => {
      audioEngine.stop()
      setActiveCategoryId(categoryCard.id)
      setSelectedTemplate(tpl)
      setCardData(buildCardDataForCategoryAndStyle(categoryCard, tpl))
      setStudioTabRequest({ tab: preferredTab, ts: Date.now() })
      scrollToSection('studio')
    },
    [scrollToSection]
  )

  const handleSwitchStyleInStudio = useCallback(
    (tpl) => {
      audioEngine.stop()
      setSelectedTemplate(tpl)
      const ojolPreset = OJOL_PRESETS[activeCategoryId] || OJOL_PRESETS.Wedding
      setCardData((prev) => ({
        ...prev,
        templateId: tpl.id,
        themeId:
          tpl.layout === 'editorial'
            ? prev.themeId === 'spotify-dark'
              ? 'obsidian-gold'
              : prev.themeId
            : tpl.layout === 'scrapbook' || tpl.layout === 'ojol'
              ? 'ivory-paper'
              : 'spotify-dark',
        extra: {
          ...ojolPreset,
          ...(prev.extra || {}),
        },
      }))
    },
    [activeCategoryId]
  )

  const handleSelectTemplateKeepOrReset = useCallback((tpl) => {
    audioEngine.stop()
    setSelectedTemplate(tpl)
    setCardData(makeCardDataFromTemplate(tpl))
  }, [])

  const handleOpenRecipientPreview = useCallback((data, tpl, isShareLink = false) => {
    audioEngine.stop()
    setRecipientState({ data, template: tpl, isShareLink })
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [])

  const handleExitRecipient = useCallback(() => {
    audioEngine.stop()
    if (
      window.location.hash.includes('card=') ||
      window.location.hash.includes('k=') ||
      window.location.hash === '#admin'
    ) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
    }
    setCloudError('')
    setAdminOpen(false)
    setRecipientState(null)
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      {adminOpen ? (
        <AdminPanel onExit={handleExitRecipient} />
      ) : cloudLoading ? (
        <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-maroon-deep px-6 text-center text-cream-main">
          <div className="h-11 w-11 animate-spin rounded-full border-2 border-rosegold-start border-t-transparent" />
          <p className="mt-4 font-display text-sm font-semibold text-cream-soft">
            Membuka ucapan spesialmu...
          </p>
        </div>
      ) : recipientState ? (
        <RecipientView
          data={recipientState.data}
          template={recipientState.template}
          isShareLink={recipientState.isShareLink}
          onExit={handleExitRecipient}
        />
      ) : (
        <div className="min-h-screen bg-white text-maroon-deep">
          {cloudError && (
            <div className="glass-dark fixed inset-x-4 top-24 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-red-400/40 px-4 py-3 text-xs text-red-200 shadow-glass">
              <span>{cloudError}</span>
              <button
                type="button"
                onClick={handleExitRecipient}
                className="shrink-0 font-bold uppercase text-white underline"
              >
                Tutup
              </button>
            </div>
          )}
          <Navbar
            activeSection={activeSection}
            onNavigate={scrollToSection}
            onOpenCheckStatus={() => {
              setCheckoutTab('check')
              setCheckoutOpen(true)
            }}
          />

          <main>
            <HeroSection
              onExploreCategories={() => scrollToSection('momen')}
              onOpenStudio={() => scrollToSection('studio')}
              onNavigateTutorial={() => {
                handleSelectCategory(MOMENT_CARDS[0], false)
                setTimeout(() => scrollToSection('tutorial'), 80)
              }}
            />

            <MomentSection
              activeCategoryId={activeCategory.id}
              onSelectCategory={(cat) => handleSelectCategory(cat, true)}
            />

            <CatalogSection
              activeCategoryId={activeCategory.id}
              onSelectCategory={handleSelectCategory}
              onUseCategoryAndStyle={handleUseCategoryAndStyle}
              onOpenCheckStatus={() => {
                setCheckoutTab('check')
                setCheckoutOpen(true)
              }}
              onPreviewRecipient={(data, tpl) => handleOpenRecipientPreview(data, tpl, false)}
            />

            <StudioSection
              activeCategory={activeCategory}
              selectedTemplate={selectedTemplate}
              onSelectTemplate={handleSelectTemplateKeepOrReset}
              onSwitchStyle={handleSwitchStyleInStudio}
              cardData={cardData}
              onChangeCardData={setCardData}
              studioTabRequest={studioTabRequest}
              onResetTemplate={() =>
                setCardData(buildCardDataForCategoryAndStyle(activeCategory, selectedTemplate))
              }
              onOpenCheckout={() => {
                setCheckoutTab('qris')
                setCheckoutOpen(true)
              }}
              onOpenCheckStatus={() => {
                setCheckoutTab('check')
                setCheckoutOpen(true)
              }}
              onTestRecipient={() =>
                handleOpenRecipientPreview(cardData, selectedTemplate, false)
              }
            />

            <HowItWorksSection
              onOpenStudio={() => scrollToSection('studio')}
              onOpenCheckout={() => {
                setCheckoutTab('qris')
                setCheckoutOpen(true)
              }}
            />
          </main>

          <Footer
            onNavigate={scrollToSection}
            onOpenCheckStatus={() => {
              setCheckoutTab('check')
              setCheckoutOpen(true)
            }}
            onOpenAdmin={() => {
              audioEngine.stop()
              window.location.hash = '#admin'
              setAdminOpen(true)
              window.scrollTo({ top: 0, behavior: 'instant' })
            }}
          />

          <CheckoutModal
            isOpen={checkoutOpen}
            onClose={() => setCheckoutOpen(false)}
            template={selectedTemplate}
            cardData={cardData}
            initialTab={checkoutTab}
          />
        </div>
      )}
    </MotionConfig>
  )
}
