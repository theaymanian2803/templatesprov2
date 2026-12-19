import { cn } from '@/lib/utils'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronDown, ChevronUp, ExternalLink, Loader2, X } from '@/components/ui/icons'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

interface FullScreenPreviewProps {
  url: string
  title: string
  open: boolean
  mode?: 'desktop' | 'phone'
  onClose: () => void
}

/*
  Lovable-style full-screen preview. Covers the entire window edge-to-edge with
  the template's demo site in an iframe. Minimal chrome: a single grouped,
  vertical dock running parallel to the viewport height on the left edge,
  holding the "open in new tab" and close actions stacked together, plus a hide
  control that collapses the dock to a small restore pill so the embedded site
  can be viewed unobstructed. Closes via —, Escape, or a backdrop click; body
  scroll is locked while open. The iframe stays sandboxed (no top-navigation)
  so the embedded site can never take the parent page away.
*/

const PHONE_VIEWPORT = { width: 390, height: 844 }
const PHONE_SHELL = { width: 414, height: 900 }

const FullScreenPreview = ({ url, title, open, mode = 'desktop', onClose }: FullScreenPreviewProps) => {
  const { t } = useTranslation()
  const [loaded, setLoaded] = useState(false)
  const [slowLoading, setSlowLoading] = useState(false)
  const [controlsVisible, setControlsVisible] = useState(true)
  const [phoneScale, setPhoneScale] = useState(0.5)
  const reduceMotion = useReducedMotion()
  const loadTimer = useRef<number | undefined>(undefined)
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  // Escape to close + lock body scroll while open
  useEffect(() => {
    if (!open) return
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const originalOverflow = document.body.style.overflow
    const getFocusableElements = () =>
      Array.from(
        dialogRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter(
        (element) =>
          !element.closest('[aria-hidden="true"]') &&
          window.getComputedStyle(element).visibility !== 'hidden',
      )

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
      if (!dialogRef.current?.contains(event.target as Node)) closeButtonRef.current?.focus()
    }

    window.addEventListener('keydown', onKey)
    document.addEventListener('focusin', onFocusIn)
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('focusin', onFocusIn)
      document.body.style.overflow = originalOverflow
      if (previousFocus?.isConnected) previousFocus.focus()
    }
  }, [open, onClose, mode])

  // reset the loading state each time the modal opens, with a safety timeout
  useEffect(() => {
    if (!open) return
    setLoaded(false)
    setSlowLoading(false)
    loadTimer.current = window.setTimeout(() => setSlowLoading(true), 8000)
    return () => {
      if (loadTimer.current !== undefined) clearTimeout(loadTimer.current)
    }
  }, [open, url, mode])

  useEffect(() => {
    if (!open || mode !== 'phone') return

    const updateScale = () => {
      const availableWidth = Math.max(0, window.innerWidth - 32)
      const availableHeight = Math.max(0, window.innerHeight - 96)
      setPhoneScale(
        Math.min(
          1,
          availableWidth / PHONE_SHELL.width,
          availableHeight / PHONE_SHELL.height,
        ),
      )
    }

    updateScale()
    window.addEventListener('resize', updateScale)
    return () => window.removeEventListener('resize', updateScale)
  }, [open, mode])

  const handleIframeLoad = () => {
    if (loadTimer.current !== undefined) clearTimeout(loadTimer.current)
    loadTimer.current = undefined
    setLoaded(true)
    setSlowLoading(false)
  }

  const loadingStatus = !loaded && (
    <div
      role="status"
      aria-live="polite"
      className="flex max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-xl border border-[#EAEAEA] bg-white/95 px-4 py-3 text-center text-sm font-medium text-[#55514c] shadow-lg backdrop-blur-md"
    >
      <Loader2 className="h-5 w-5 shrink-0 animate-spin text-[#e85a2d]" aria-hidden="true" />
      <span>{t(slowLoading ? 'previewUi.fsLoadingSlow' : 'previewUi.fsLoading')}</span>
      {slowLoading && (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-[#b83d18] underline underline-offset-2"
          onClick={(event) => event.stopPropagation()}
        >
          {t('previewUi.fsOpenTab')}
        </a>
      )}
    </div>
  )

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={false}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className={cn(
            'fixed inset-0 z-[100]',
            mode === 'phone'
              ? 'flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm'
              : 'bg-white',
          )}
          role="dialog"
          aria-modal="true"
          aria-label={t(mode === 'phone' ? 'previewUi.fsPhoneAria' : 'previewUi.fsAria', { title })}
          ref={dialogRef}
          onClick={onClose}>
          {mode === 'desktop' ? (
            <div className="absolute inset-0" onClick={(event) => event.stopPropagation()}>
              {loadingStatus && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/90 p-4">
                  {loadingStatus}
                </div>
              )}
              <motion.iframe
                initial={false}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                src={url}
                title={t('previewUi.fsIframeTitle', { title })}
                className="h-full w-full border-none bg-white"
                sandbox="allow-scripts allow-same-origin allow-forms"
                onLoad={handleIframeLoad}
              />
            </div>
          ) : (
            <div
              className="relative z-10 flex max-h-full min-w-0 flex-col items-center"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="mb-3 flex w-full max-w-[414px] items-center justify-between gap-3 rounded-xl border border-white/15 bg-white/95 px-4 py-2.5 shadow-lg">
                <h2 className="min-w-0 flex-1 truncate text-sm font-semibold text-[#171717] sm:text-base">
                  {title}
                </h2>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t('previewUi.fsOpenTab')}
                  title={t('previewUi.fsOpenTab')}
                  onClick={(event) => event.stopPropagation()}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#111111] transition-colors hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e85a2d]/50"
                >
                  <ExternalLink className="h-4 w-4" />
                </a>
                <button
                  type="button"
                  ref={closeButtonRef}
                  onClick={(event) => {
                    event.stopPropagation()
                    onClose()
                  }}
                  aria-label={t('previewUi.fsClose')}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#111111] transition-colors hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e85a2d]/50"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div
                className="relative shrink-0"
                style={{
                  width: `${PHONE_SHELL.width * phoneScale}px`,
                  height: `${PHONE_SHELL.height * phoneScale}px`,
                }}
              >
                <div
                  className="absolute left-0 top-0 overflow-hidden rounded-[48px] border-[12px] border-[#171717] bg-[#171717] shadow-[0_24px_70px_-20px_rgba(0,0,0,0.65)]"
                  style={{
                    width: `${PHONE_SHELL.width}px`,
                    height: `${PHONE_SHELL.height}px`,
                    transform: `scale(${phoneScale})`,
                    transformOrigin: 'top left',
                  }}
                >
                  <span
                    className="pointer-events-none absolute left-1/2 top-[11px] z-10 h-1.5 w-16 -translate-x-1/2 rounded-full bg-black"
                    aria-hidden="true"
                  />
                  <motion.iframe
                    initial={false}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    src={url}
                    title={t('previewUi.fsPhoneIframeTitle', { title })}
                    className="absolute left-0 top-6 block border-0 bg-white"
                    style={{ width: `${PHONE_VIEWPORT.width}px`, height: `${PHONE_VIEWPORT.height}px` }}
                    sandbox="allow-scripts allow-same-origin allow-forms"
                    onLoad={handleIframeLoad}
                  />
                </div>
                {loadingStatus && (
                  <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center p-6">
                    <div className="pointer-events-auto">{loadingStatus}</div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* control dock – vertical capsule, running parallel to the viewport height */}
          {mode === 'desktop' && <motion.div
            className="absolute top-1/2 z-20"
            style={{ left: 'calc(env(safe-area-inset-left, 0px) + 1rem)' }}
            initial={false}
            animate={{ opacity: 1, x: 0, y: '-50%' }}
            transition={{ delay: 0.15, duration: 0.25, ease: [0.16, 1, 0.3, 1] }}>
            {/* discovery indicator – breathing orange glow that draws the eye to the controls */}
            {controlsVisible && (
              <motion.span
                data-testid="dock-ping"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#e85a2d]/60 shadow-[0_0_22px_6px_rgba(232,90,45,0.25)]"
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
                'flex flex-col items-center gap-0.5 rounded-full border border-[#EAEAEA] bg-white/85 px-1.5 py-1.5 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.12)] backdrop-blur-md transition-all duration-200 ease-out',
                controlsVisible
                  ? 'translate-y-0 opacity-100'
                  : 'pointer-events-none invisible -translate-x-1.5 opacity-0',
              )}>
              {/* open in new tab – stacked with close */}
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('previewUi.fsOpenTab')}
                title={t('previewUi.fsOpenTab')}
                onClick={(e) => e.stopPropagation()}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#111111] transition-colors hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e85a2d]/50">
                <ExternalLink className="h-4 w-4" />
              </a>

              <span className="my-1 h-px w-4 bg-[#EAEAEA]" aria-hidden="true" />

              {/* close button */}
              <button
                type="button"
                ref={closeButtonRef}
                onClick={(e) => {
                  e.stopPropagation()
                  onClose()
                }}
                aria-label={t('previewUi.fsClose')}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#111111] transition-colors hover:bg-black/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e85a2d]/50">
                <X className="h-4 w-4" />
              </button>

              <span className="my-1 h-px w-4 bg-[#EAEAEA]" aria-hidden="true" />

              {/* hide controls */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setControlsVisible(false)
                }}
                aria-label={t('previewUi.fsHide')}
                title={t('previewUi.fsHide')}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#787774] transition-colors hover:bg-black/5 hover:text-[#111111] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e85a2d]/50">
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>

            {/* restore pill – overlays the dock's spot when the dock is hidden */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setControlsVisible(true)
              }}
              aria-label={t('previewUi.fsShow')}
              title={t('previewUi.fsShow')}
              aria-hidden={controlsVisible}
              className={cn(
                'absolute left-1/2 top-1/2 inline-flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#EAEAEA] bg-white/85 text-[#787774] shadow-[0_2px_10px_-4px_rgba(0,0,0,0.12)] backdrop-blur-md transition-all duration-200 ease-out hover:bg-white hover:text-[#111111] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e85a2d]/50',
                controlsVisible
                  ? 'pointer-events-none invisible scale-75 opacity-0'
                  : 'scale-100 opacity-100',
              )}>
              <ChevronUp className="h-4 w-4" />
            </button>
          </motion.div>}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default FullScreenPreview
