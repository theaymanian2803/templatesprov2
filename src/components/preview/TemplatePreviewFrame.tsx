import { Loader2, Maximize2, Monitor, Smartphone } from '@/components/ui/icons'
import { cn } from '@/lib/utils'
import { shouldAutoWarmPreview } from '@/lib/previewWarm'
import type { TemplateSnapshot } from '@/lib/snapshot'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

interface TemplatePreviewFrameProps {
  url: string
  title: string
  imageUrl?: string
  snapshot?: TemplateSnapshot | null
  onWarmPreview?: () => void
  onFullscreen: () => void
  onMobilePreview: () => void
}

const DESKTOP_VIEWPORT = { width: 1440, height: 900 }
const PREVIEW_SIZES = '(min-width: 1024px) 760px, calc(100vw - 32px)'
const AUTO_WARM_DELAY_MS = 1200

const TemplatePreviewFrame = ({
  url,
  title,
  imageUrl,
  snapshot,
  onWarmPreview,
  onFullscreen,
  onMobilePreview,
}: TemplatePreviewFrameProps) => {
  const { t } = useTranslation()
  const viewportRef = useRef<HTMLDivElement>(null)
  const snapshotImgRef = useRef<HTMLImageElement>(null)
  const warmedRef = useRef(false)
  const loadTimer = useRef<number | undefined>(undefined)
  const [availableSize, setAvailableSize] = useState({ width: 0, height: 0 })
  const [loaded, setLoaded] = useState(false)
  const [slowLoading, setSlowLoading] = useState(false)
  const [snapshotLoaded, setSnapshotLoaded] = useState(false)
  const [snapshotFailed, setSnapshotFailed] = useState(false)

  const activeSnapshot = snapshot && !snapshotFailed ? snapshot : null
  const showSnapshot = activeSnapshot !== null
  const snapshotKey = snapshot ? `${snapshot.avif.w1440}|${snapshot.webp.w1440}` : ''

  useEffect(() => {
    setSnapshotLoaded(false)
    setSnapshotFailed(false)
  }, [snapshotKey])

  // A preloaded or cached image can finish before hydration attaches onLoad.
  useEffect(() => {
    if (!showSnapshot) return
    const img = snapshotImgRef.current
    if (img?.complete && img.naturalWidth > 0) {
      setSnapshotLoaded(true)
    }
  }, [snapshotKey, showSnapshot])

  // Warm the live demo once the capture is readable: immediately on pointer /
  // focus intent, or after a short idle delay for touch visitors. Network-aware
  // visitors on save-data or 2G wait for an explicit click instead.
  const warmFromIntent = () => {
    if (!showSnapshot || warmedRef.current || !onWarmPreview) return
    warmedRef.current = true
    onWarmPreview()
  }

  // Reset warm-up state when the demo changes (the route can reuse this frame).
  useEffect(() => {
    warmedRef.current = false
  }, [url, snapshotKey])

  useEffect(() => {
    if (!showSnapshot || !snapshotLoaded || !onWarmPreview || warmedRef.current) return
    if (!shouldAutoWarmPreview()) return

    let timer: number | undefined
    const warmWhenDue = () => {
      if (warmedRef.current || document.visibilityState === 'hidden') return
      warmedRef.current = true
      onWarmPreview()
    }
    const scheduleTimer = () => {
      if (warmedRef.current || document.visibilityState === 'hidden') return
      timer = window.setTimeout(warmWhenDue, AUTO_WARM_DELAY_MS)
    }
    const onVisibilityChange = () => {
      if (warmedRef.current) return
      if (document.visibilityState === 'hidden') {
        if (timer !== undefined) window.clearTimeout(timer)
        timer = undefined
      } else if (timer === undefined) {
        scheduleTimer()
      }
    }

    if (document.visibilityState === 'visible') scheduleTimer()
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      if (timer !== undefined) window.clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [showSnapshot, snapshotLoaded, onWarmPreview, url, snapshotKey])

  useEffect(() => {
    if (loadTimer.current !== undefined) window.clearTimeout(loadTimer.current)
    loadTimer.current = undefined
    setLoaded(false)
    setSlowLoading(false)
    if (showSnapshot) return
    loadTimer.current = window.setTimeout(() => setSlowLoading(true), 8000)
    return () => {
      if (loadTimer.current !== undefined) window.clearTimeout(loadTimer.current)
    }
  }, [url, showSnapshot])

  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport) return

    const updateSize = (width: number, height: number) => {
      setAvailableSize((current) =>
        current.width === width && current.height === height ? current : { width, height },
      )
    }

    updateSize(viewport.clientWidth, viewport.clientHeight)
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (entry) updateSize(entry.contentRect.width, entry.contentRect.height)
    })
    observer.observe(viewport)

    return () => observer.disconnect()
  }, [])

  const padding = availableSize.width >= 640 ? 20 : 12
  const usableWidth = Math.max(0, availableSize.width - padding * 2)
  const usableHeight = Math.max(0, availableSize.height - padding * 2)
  const scale =
    usableWidth > 0 && usableHeight > 0
      ? Math.min(usableWidth / DESKTOP_VIEWPORT.width, usableHeight / DESKTOP_VIEWPORT.height)
      : 0.5
  const frameWidth = DESKTOP_VIEWPORT.width * scale
  const frameHeight = DESKTOP_VIEWPORT.height * scale
  const iframeTitle = t('preview.previewTitle', { title })

  const controlsCard = (
    <div
      onPointerEnter={warmFromIntent}
      onPointerDown={warmFromIntent}
      onFocus={warmFromIntent}
      className="w-full rounded-2xl border border-[#e8e4df] bg-white/95 p-4 shadow-[0_4px_16px_-8px_rgba(17,17,17,0.12)] backdrop-blur-md sm:p-5">
      <p className="mb-3 text-center text-[13px] font-medium leading-5 text-[#55514c] sm:text-sm">
        {t('preview.previewFullscreenHint')}
      </p>

      <div
        role="group"
        aria-label={t('preview.deviceToggle')}
        className="mb-3 grid grid-cols-2 gap-2"
      >
        <button
          type="button"
          aria-pressed="true"
          aria-label={t('preview.deviceDesktop')}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#A0C213] bg-[#F1FFCD] px-3 text-sm font-semibold text-[#3F6212] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600] focus-visible:ring-offset-2"
        >
          <Monitor className="h-4 w-4" aria-hidden="true" />
          <span>{t('preview.deviceDesktopLabel')}</span>
        </button>
        <button
          type="button"
          onClick={onMobilePreview}
          aria-label={t('preview.deviceMobile')}
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#ece7e1] bg-[#faf9f7] px-3 text-sm font-semibold text-[#55514c] transition-colors hover:border-[#d9d2ca] hover:text-[#10140C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600] focus-visible:ring-offset-2"
        >
          <Smartphone className="h-4 w-4" aria-hidden="true" />
          <span>{t('preview.devicePhoneLabel')}</span>
        </button>
      </div>

      <button
        type="button"
        onClick={onFullscreen}
        className="btn-brand inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600] focus-visible:ring-offset-2 active:translate-y-0 sm:text-base"
      >
        <Maximize2 className="h-4 w-4" aria-hidden="true" />
        {t('preview.showFullscreen')}
      </button>
    </div>
  )

  return (
    <section className="relative flex h-[440px] min-w-0 flex-col overflow-hidden rounded-2xl border border-[#e8e4df] bg-[#f7f5f2] shadow-[0_4px_16px_-8px_rgba(17,17,17,0.12)] sm:h-[520px] lg:h-[560px]">
      <div className="flex h-12 shrink-0 items-center gap-3 border-b border-[#eae6e1] bg-white/90 px-4">
        <span className="flex shrink-0 gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff6058]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </span>
        <span className="min-w-0 flex-1 truncate rounded-full border border-[#efedea] bg-[#f8f7f5] px-3 py-1.5 font-mono text-[11px] text-[#77736e]">
          {url.replace(/^https?:\/\//, '')}
        </span>
      </div>

      <div ref={viewportRef} className="relative flex min-h-0 flex-1 overflow-hidden">
        {imageUrl && (
          <img
            src={imageUrl}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-[0.04]"
          />
        )}

        <div className="relative z-0 flex h-full w-full items-center justify-center gap-5 p-3 sm:p-5">
          <div
            data-testid="preview-scaled-frame"
            className="relative z-0 shrink-0"
            style={{ width: `${frameWidth}px`, height: `${frameHeight}px` }}
          >
            <div
              className="absolute left-0 top-0 overflow-hidden rounded-xl border border-black/10 bg-white shadow-[0_8px_20px_-12px_rgba(17,17,17,0.18)]"
              style={{
                width: `${DESKTOP_VIEWPORT.width}px`,
                height: `${DESKTOP_VIEWPORT.height}px`,
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
              }}
            >
              {activeSnapshot ? (
                <div className="relative h-full w-full overflow-hidden bg-[#f7f5f2]">
                  {imageUrl && (
                    <img
                      src={imageUrl}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover object-top opacity-70 blur-xl"
                    />
                  )}
                  <picture>
                    <source
                      type="image/avif"
                      srcSet={`${activeSnapshot.avif.w720} 720w, ${activeSnapshot.avif.w1440} 1440w`}
                      sizes={PREVIEW_SIZES}
                    />
                    <source
                      type="image/webp"
                      srcSet={`${activeSnapshot.webp.w720} 720w, ${activeSnapshot.webp.w1440} 1440w`}
                      sizes={PREVIEW_SIZES}
                    />
                    <img
                      ref={snapshotImgRef}
                      src={activeSnapshot.webp.w1440}
                      srcSet={`${activeSnapshot.webp.w720} 720w, ${activeSnapshot.webp.w1440} 1440w`}
                      sizes={PREVIEW_SIZES}
                      width={activeSnapshot.width}
                      height={activeSnapshot.height}
                      alt={t('preview.previewImageAlt', { title })}
                      decoding="async"
                      {...{ fetchpriority: 'high' }}
                      onLoad={() => setSnapshotLoaded(true)}
                      onError={() => setSnapshotFailed(true)}
                      className={cn(
                        'relative block h-full w-full object-cover object-top transition-opacity duration-500 ease-out motion-reduce:transition-none',
                        snapshotLoaded ? 'opacity-100' : 'opacity-0',
                      )}
                    />
                  </picture>
                </div>
              ) : (
                <iframe
                  src={url}
                  title={iframeTitle}
                  className="block border-0 bg-white"
                  style={{ width: `${DESKTOP_VIEWPORT.width}px`, height: `${DESKTOP_VIEWPORT.height}px` }}
                  sandbox="allow-scripts allow-same-origin allow-forms"
                  onLoad={() => {
                    if (loadTimer.current !== undefined) window.clearTimeout(loadTimer.current)
                    loadTimer.current = undefined
                    setLoaded(true)
                    setSlowLoading(false)
                  }}
                />
              )}
            </div>
          </div>

        </div>

        {!showSnapshot && !loaded && (
          <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex justify-center">
            <div
              role="status"
              aria-live="polite"
              className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-full border border-[#e8e4df] bg-white/95 px-3 py-2 text-center text-xs font-medium text-[#55514c] shadow-md backdrop-blur-md sm:px-4 sm:text-sm"
            >
              <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#3F6212]" aria-hidden="true" />
              <span>{t(slowLoading ? 'previewUi.fsLoadingSlow' : 'previewUi.fsLoading')}</span>
              {slowLoading && (
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pointer-events-auto font-semibold text-[#3F6212] underline underline-offset-2"
                >
                  {t('previewUi.fsOpenTab')}
                </a>
              )}
            </div>
          </div>
        )}

        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center p-3 sm:p-5">
          <div className="pointer-events-auto w-full max-w-[330px]">{controlsCard}</div>
        </div>
      </div>
    </section>
  )
}

export default TemplatePreviewFrame
