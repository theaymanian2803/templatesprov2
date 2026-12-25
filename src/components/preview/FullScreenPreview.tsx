import { cn } from '@/lib/utils'
import type { TemplateSnapshot } from '@/lib/snapshot'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronDown, ChevronUp, ExternalLink, Loader2, X } from '@/components/ui/icons'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'

interface FullScreenPreviewProps {
  url: string
  title: string
  open: boolean
  mode?: 'desktop' | 'phone'
  snapshot?: TemplateSnapshot | null
  /** Mount the live iframe hidden ahead of time so opening the preview is instant. */
  warm?: boolean
  onClose: () => void
}

/*
  Lovable-style full-screen preview. Covers the entire window edge-to-edge with
  the template's demo site in an iframe. Minimal chrome: a single grouped,
  vertical dock running parallel to the viewport height on the left edge,
  holding the "open in new tab" and close actions stacked together, plus a hide
  control that collapses the dock to a small restore pill so the embedded site
  can be viewed unobstructed. Closes via Escape, or a backdrop click in phone
  mode; body scroll is locked while open. The iframe stays sandboxed (no
  top-navigation) so the embedded site can never take the parent page away.

  A single iframe is mounted for the lifetime of the preview (desktop, phone and
  hidden warm-up share it), so switching device sizes never reloads the site.
  While it loads, the static capture remains visible and the iframe crossfades
  in when ready.
*/

const DESKTOP_VIEWPORT = { width: 1440, height: 900 }
const PHONE_VIEWPORT = { width: 390, height: 844 }
const PHONE_SHELL = { width: 414, height: 900 }
const PHONE_BAR_HEIGHT = 50
const PHONE_BAR_GAP = 12

interface PhoneLayout {
  scale: number
  frameLeft: number
  frameTop: number
  barLeft: number
  barTop: number
  barWidth: number
}

const computePhoneLayout = (width: number, height: number): PhoneLayout => {
  const availableWidth = Math.max(0, width - 32)
  const availableHeight = Math.max(0, height - 96)
  const scale = Math.min(
    1,
    availableWidth / PHONE_SHELL.width,
    availableHeight / PHONE_SHELL.height,
  )
  const frameWidth = PHONE_VIEWPORT.width * scale
  const frameHeight = PHONE_VIEWPORT.height * scale
  const barWidth = Math.min(PHONE_SHELL.width, availableWidth)
  const totalHeight = PHONE_BAR_HEIGHT + PHONE_BAR_GAP + frameHeight
  const top = Math.max(16, (height - totalHeight) / 2)

  return {
    scale,
    frameLeft: Math.max(16, (width - frameWidth) / 2),
    frameTop: top + PHONE_BAR_HEIGHT + PHONE_BAR_GAP,
    barLeft: Math.max(16, (width - barWidth) / 2),
    barTop: top,
    barWidth,
  }
}

const FullScreenPreview = ({
  url,
  title,
  open,
  mode = 'desktop',
  snapshot,
  warm = false,
  onClose,
}: FullScreenPreviewProps) => {
  const { t } = useTranslation()
  const [loaded, setLoaded] = useState(false)
  const [slowLoading, setSlowLoading] = useState(false)
  const [controlsVisible, setControlsVisible] = useState(true)
  const [activated, setActivated] = useState(false)
  const [snapshotFailed, setSnapshotFailed] = useState(false)
  const [phoneLayout, setPhoneLayout] = useState<PhoneLayout>(() =>
    computePhoneLayout(1024, 768),
  )
  const reduceMotion = useReducedMotion()
  const dialogRef = useRef<HTMLDivElement>(null)
  const layerRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const restoreButtonRef = useRef<HTMLButtonElement>(null)
  const hideButtonRef = useRef<HTMLButtonElement>(null)
  const controlsVisibleRef = useRef(true)
  const wasControlsVisibleRef = useRef(true)
  controlsVisibleRef.current = controlsVisible

  // Escape to close + lock body scroll while open
  useEffect(() => {
    if (!open) return
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const originalOverflow = document.body.style.overflow
    const getFocusableElements = () => {
      const dialogElements = Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      )
      const frame = layerRef.current?.querySelector<HTMLElement>('iframe')
      const allElements = frame ? [frame, ...dialogElements] : dialogElements
      return allElements.filter(
        (element) =>
          !element.closest('[aria-hidden="true"]') &&
          window.getComputedStyle(element).visibility !== 'hidden',
      )
    }

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
        return
      }
      if (event.key !== 'Tab') return

      const focusableElements = getFocusableElements()
      const first = focusableElements[0]
      const last = focusableElements[focusableElements.length - 1]
      if (!first || !last) {
        event.preventDefault()
        closeButtonRef.current?.focus()
        return
      }

      const focusOutsideDialog = !dialogRef.current?.contains(document.activeElement)
      if (event.shiftKey && (document.activeElement === first || focusOutsideDialog)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && (document.activeElement === last || focusOutsideDialog)) {
        event.preventDefault()
        first.focus()
      }
    }

    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as Node
      const insideDialog = dialogRef.current?.contains(target)
      const insideFrameLayer = layerRef.current?.contains(target)
      if (!insideDialog && !insideFrameLayer) closeButtonRef.current?.focus()
    }

    window.addEventListener('keydown', onKey)
    document.addEventListener('focusin', onFocusIn)
    document.body.style.overflow = 'hidden'
    const initialFocus =
      mode === 'phone' || controlsVisibleRef.current
        ? closeButtonRef.current
        : restoreButtonRef.current
    initialFocus?.focus()
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('focusin', onFocusIn)
      document.body.style.overflow = originalOverflow
      if (previousFocus?.isConnected) previousFocus.focus()
    }
  }, [open, onClose, mode])

  // Reset the desktop dock when the modal closes so reopening starts in a
  // predictable state.
  useEffect(() => {
    if (!open) {
      setControlsVisible(true)
      wasControlsVisibleRef.current = true
    }
  }, [open])

  // Keep keyboard focus on a visible control when the dock is hidden or restored.
  useEffect(() => {
    if (!open || mode === 'phone') {
      wasControlsVisibleRef.current = controlsVisible
      return
    }
    if (!controlsVisible) {
      restoreButtonRef.current?.focus()
    } else if (!wasControlsVisibleRef.current) {
      hideButtonRef.current?.focus()
    }
    wasControlsVisibleRef.current = controlsVisible
  }, [controlsVisible, open, mode])

  // Keep the shared iframe mounted after the first open so closing and reopening
  // (or switching desktop/phone) never downloads the demo again.
  useEffect(() => {
    if (open) setActivated(true)
  }, [open])

  // A URL change starts a fresh load cycle.
  useEffect(() => {
    setLoaded(false)
    setSlowLoading(false)
    setActivated(false)
  }, [url])

  useEffect(() => {
    setSnapshotFailed(false)
  }, [snapshot?.webp.w1440])

  // Show a slow-loading hint only while the iframe is actually still loading.
  useEffect(() => {
    if (!open || loaded) {
      setSlowLoading(false)
      return
    }
    setSlowLoading(false)
    const timer = window.setTimeout(() => setSlowLoading(true), 8000)
    return () => window.clearTimeout(timer)
  }, [open, loaded, url])

  useEffect(() => {
    if (!open || mode !== 'phone') return

    const updateScale = () => {
      setPhoneLayout(computePhoneLayout(window.innerWidth, window.innerHeight))
    }

    updateScale()
    window.addEventListener('resize', updateScale)
    return () => window.removeEventListener('resize', updateScale)
  }, [open, mode])

  const handleIframeLoad = () => {
    setLoaded(true)
    setSlowLoading(false)
  }

  const phoneOpen = open && mode === 'phone'
  const desktopOpen = open && mode !== 'phone'
  const shouldMountFrame = Boolean(url) && (open || warm || activated)
  const layerSnapshot = snapshot && !snapshotFailed ? snapshot : null
  const fadeTransition = reduceMotion ? undefined : 'opacity 350ms ease-out'

  const layerStyle: CSSProperties = phoneOpen
    ? {
        position: 'fixed',
        left: `${phoneLayout.frameLeft}px`,
        top: `${phoneLayout.frameTop}px`,
        width: `${PHONE_VIEWPORT.width * phoneLayout.scale}px`,
        height: `${PHONE_VIEWPORT.height * phoneLayout.scale}px`,
        zIndex: 105,
        overflow: 'hidden',
        background: '#fff',
        opacity: 1,
        pointerEvents: 'auto',
        borderRadius: `${Math.max(18, 42 * phoneLayout.scale)}px`,
        boxShadow: '0 0 0 10px #171717, 0 24px 70px -20px rgba(0,0,0,0.65)',
      }
    : desktopOpen
      ? {
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          width: '100vw',
          height: '100vh',
          zIndex: 105,
          overflow: 'hidden',
          background: '#fff',
          opacity: 1,
          pointerEvents: 'auto',
        }
      : {
          position: 'fixed',
          left: 0,
          top: 0,
          width: `${DESKTOP_VIEWPORT.width}px`,
          height: `${DESKTOP_VIEWPORT.height}px`,
          zIndex: -1,
          overflow: 'hidden',
          background: '#fff',
          opacity: 0,
          pointerEvents: 'none',
        }

  const iframeStyle: CSSProperties = phoneOpen
    ? {
        width: `${PHONE_VIEWPORT.width}px`,
        height: `${PHONE_VIEWPORT.height}px`,
        transform: `scale(${phoneLayout.scale})`,
        transformOrigin: 'top left',
        opacity: loaded ? 1 : 0,
        transition: fadeTransition,
      }
    : desktopOpen
      ? {
          width: '100%',
          height: '100%',
          opacity: loaded ? 1 : 0,
          transition: fadeTransition,
        }
      : {
          width: `${DESKTOP_VIEWPORT.width}px`,
          height: `${DESKTOP_VIEWPORT.height}px`,
          opacity: 1,
        }

  const iframeTitle = t(
    phoneOpen ? 'previewUi.fsPhoneIframeTitle' : 'previewUi.fsIframeTitle',
    { title },
  )

  const loadingStatus = open && !loaded && (
    <div
      role="status"
      aria-live="polite"
      className="flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-xl border border-[#E4E8DA] bg-white/95 px-4 py-3 text-center text-sm font-medium text-[#55514c] shadow-lg backdrop-blur-md"
    >
      <Loader2 className="h-5 w-5 shrink-0 animate-spin text-[#3F6212]" aria-hidden="true" />
      <span>{t(slowLoading ? 'previewUi.fsLoadingSlow' : 'previewUi.fsLoading')}</span>
      {slowLoading && (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#3F6212] underline underline-offset-2"
          onClick={(event) => event.stopPropagation()}
        >
          {t('previewUi.fsOpenTab')}
        </a>
      )}
    </div>
  )

  return (
    <>
      {phoneOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[100] bg-black/55 backdrop-blur-sm"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {shouldMountFrame && (
        <div
          ref={layerRef}
          data-testid="live-preview-layer"
          aria-hidden={!open || undefined}
          style={layerStyle}
        >
          {layerSnapshot && (
            <picture className="pointer-events-none absolute inset-0 z-0 block h-full w-full">
              <source
                type="image/avif"
                srcSet={`${layerSnapshot.avif.w720} 720w, ${layerSnapshot.avif.w1440} 1440w`}
                sizes="100vw"
              />
              <source
                type="image/webp"
                srcSet={`${layerSnapshot.webp.w720} 720w, ${layerSnapshot.webp.w1440} 1440w`}
                sizes="100vw"
              />
              <img
                src={layerSnapshot.webp.w1440}
                srcSet={`${layerSnapshot.webp.w720} 720w, ${layerSnapshot.webp.w1440} 1440w`}
                sizes="100vw"
                alt=""
                aria-hidden="true"
                className="absolute inset-0 h-full w-full object-cover object-top"
                onError={() => setSnapshotFailed(true)}
              />
            </picture>
          )}
          <iframe
            key={url}
            src={url}
            title={iframeTitle}
            tabIndex={open ? undefined : -1}
            className="relative z-10 block border-0 bg-white"
            style={iframeStyle}
            sandbox="allow-scripts allow-same-origin allow-forms"
            onLoad={handleIframeLoad}
          />
        </div>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            key="preview-dialog"
            initial={false}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none fixed inset-0 z-[120]"
            role="dialog"
            aria-modal="true"
            aria-label={t(phoneOpen ? 'previewUi.fsPhoneAria' : 'previewUi.fsAria', { title })}
            ref={dialogRef}
          >
            {phoneOpen ? (
              <div
                className="pointer-events-auto fixed flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-white/95 px-4 py-2.5 shadow-lg"
                style={{
                  left: `${phoneLayout.barLeft}px`,
                  top: `${phoneLayout.barTop}px`,
                  width: `${phoneLayout.barWidth}px`,
                  height: `${PHONE_BAR_HEIGHT}px`,
                }}
              >
                <h2 className="min-w-0 flex-1 truncate text-sm font-semibold text-[#171717] sm:text-base">
                  {title}
                </h2>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t('previewUi.fsOpenTab')}
                  title={t('previewUi.fsOpenTab')}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#10140C] transition-colors hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/60"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
                <button
                  type="button"
                  ref={closeButtonRef}
                  onClick={onClose}
                  aria-label={t('previewUi.fsClose')}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#10140C] transition-colors hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/60"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              /* control dock — vertical capsule, running parallel to the viewport height */
              <motion.div
                className="absolute top-1/2 z-20"
                style={{ left: 'calc(env(safe-area-inset-left, 0px) + 1rem)' }}
                initial={false}
                animate={{ opacity: 1, x: 0, y: '-50%' }}
                transition={{ delay: 0.15, duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              >
                {controlsVisible && (
                  <motion.span
                    data-testid="dock-ping"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#A0C213]/60 shadow-[0_0_22px_6px_rgba(160,194,19,0.25)]"
                    initial={reduceMotion ? { opacity: 0.4, scale: 1 } : { opacity: 0.65, scale: 1 }}
                    animate={
                      reduceMotion
                        ? { opacity: 0.4, scale: 1 }
                        : { opacity: [0.65, 0.15], scale: [1, 1.26] }
                    }
                    transition={
                      reduceMotion
                        ? undefined
                        : {
                            duration: 2.2,
                            delay: 0.4,
                            repeat: Infinity,
                            repeatType: 'mirror',
                            ease: 'easeInOut',
                          }
                    }
                  />
                )}
                <div
                  role="group"
                  aria-label={t('previewUi.fsControls')}
                  aria-hidden={!controlsVisible}
                  className={cn(
                    'pointer-events-auto flex flex-col items-center gap-0.5 rounded-full border border-[#E4E8DA] bg-white/85 px-1.5 py-1.5 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.12)] backdrop-blur-md transition-all duration-200 ease-out',
                    controlsVisible
                      ? 'translate-y-0 opacity-100'
                      : 'pointer-events-none invisible -translate-x-1.5 opacity-0',
                  )}
                >
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t('previewUi.fsOpenTab')}
                    title={t('previewUi.fsOpenTab')}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#10140C] transition-colors hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/60"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>

                  <span className="my-1 h-px w-4 bg-[#E4E8DA]" aria-hidden="true" />

                  <button
                    type="button"
                    ref={closeButtonRef}
                    onClick={onClose}
                    aria-label={t('previewUi.fsClose')}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#10140C] transition-colors hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/60"
                  >
                    <X className="h-4 w-4" />
                  </button>

                  <span className="my-1 h-px w-4 bg-[#E4E8DA]" aria-hidden="true" />

                  <button
                    type="button"
                    ref={hideButtonRef}
                    onClick={(e) => {
                      e.stopPropagation()
                      setControlsVisible(false)
                    }}
                    aria-label={t('previewUi.fsHide')}
                    title={t('previewUi.fsHide')}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#626A5B] transition-colors hover:bg-black/5 hover:text-[#10140C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/60"
                  >
                    <ChevronDown className="h-4 w-4" />
                  </button>
                </div>

                <button
                  type="button"
                  ref={restoreButtonRef}
                  onClick={(e) => {
                    e.stopPropagation()
                    setControlsVisible(true)
                  }}
                  aria-label={t('previewUi.fsShow')}
                  title={t('previewUi.fsShow')}
                  aria-hidden={controlsVisible}
                  className={cn(
                    'pointer-events-auto absolute left-1/2 top-1/2 inline-flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#E4E8DA] bg-white/85 text-[#626A5B] shadow-[0_2px_10px_-4px_rgba(0,0,0,0.12)] backdrop-blur-md transition-all duration-200 ease-out hover:bg-white hover:text-[#10140C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/60',
                    controlsVisible
                      ? 'pointer-events-none invisible scale-75 opacity-0'
                      : 'scale-100 opacity-100',
                  )}
                >
                  <ChevronUp className="h-4 w-4" />
                </button>
              </motion.div>
            )}

            {loadingStatus && (
              <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[130] flex justify-center px-4">
                <div className="pointer-events-auto max-w-full">{loadingStatus}</div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default FullScreenPreview
