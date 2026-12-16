import { Maximize2, Monitor, Smartphone } from '@/components/ui/icons'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

interface TemplatePreviewFrameProps {
  url: string
  title: string
  imageUrl?: string
  onFullscreen: () => void
}

type Device = 'desktop' | 'phone'

const DESKTOP_VIEWPORT = { width: 1440, height: 900 }
const PHONE_VIEWPORT = { width: 390, height: 844 }
const PHONE_SHELL = { width: 414, height: 900 }
const SIDE_BY_SIDE_MIN_WIDTH = 560
const SIDE_BY_SIDE_CONTROLS_WIDTH = 300
const STACKED_CONTROLS_RESERVE = 196

const TemplatePreviewFrame = ({ url, title, imageUrl, onFullscreen }: TemplatePreviewFrameProps) => {
  const { t } = useTranslation()
  const viewportRef = useRef<HTMLDivElement>(null)
  const [device, setDevice] = useState<Device>('desktop')
  const [availableSize, setAvailableSize] = useState({ width: 0, height: 0 })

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

  const isPhone = device === 'phone'
  const frameSize = isPhone ? PHONE_SHELL : DESKTOP_VIEWPORT
  const sideBySide = isPhone && availableSize.width >= SIDE_BY_SIDE_MIN_WIDTH
  const stackedPhone = isPhone && !sideBySide
  const padding = availableSize.width >= 640 ? 20 : 12
  const usableWidth = Math.max(
    0,
    availableSize.width -
      padding * 2 -
      (sideBySide ? SIDE_BY_SIDE_CONTROLS_WIDTH + 20 : 0),
  )
  const usableHeight = Math.max(
    0,
    availableSize.height - padding * 2 - (stackedPhone ? STACKED_CONTROLS_RESERVE : 0),
  )
  const scale =
    usableWidth > 0 && usableHeight > 0
      ? Math.min(usableWidth / frameSize.width, usableHeight / frameSize.height)
      : 0.5
  const frameWidth = frameSize.width * scale
  const frameHeight = frameSize.height * scale
  const iframeTitle = t('preview.previewTitle', { title })

  const controlsCard = (
    <div className="w-full rounded-2xl border border-[#e8e4df] bg-white/95 p-4 shadow-[0_18px_50px_-18px_rgba(17,17,17,0.4)] backdrop-blur-md sm:p-5">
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
          onClick={() => setDevice('desktop')}
          aria-pressed={device === 'desktop'}
          aria-label={t('preview.deviceDesktop')}
          className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e85a2d] focus-visible:ring-offset-2 ${
            device === 'desktop'
              ? 'border-[#e85a2d] bg-[#fff4ef] text-[#e85a2d] shadow-[0_4px_12px_-6px_rgba(232,90,45,0.5)]'
              : 'border-[#ece7e1] bg-[#faf9f7] text-[#55514c] hover:border-[#d9d2ca] hover:text-[#111111]'
          }`}
        >
          <Monitor className="h-4 w-4" aria-hidden="true" />
          <span>{t('preview.deviceDesktopLabel')}</span>
        </button>
        <button
          type="button"
          onClick={() => setDevice('phone')}
          aria-pressed={device === 'phone'}
          aria-label={t('preview.deviceMobile')}
          className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e85a2d] focus-visible:ring-offset-2 ${
            device === 'phone'
              ? 'border-[#e85a2d] bg-[#fff4ef] text-[#e85a2d] shadow-[0_4px_12px_-6px_rgba(232,90,45,0.5)]'
              : 'border-[#ece7e1] bg-[#faf9f7] text-[#55514c] hover:border-[#d9d2ca] hover:text-[#111111]'
          }`}
        >
          <Smartphone className="h-4 w-4" aria-hidden="true" />
          <span>{t('preview.devicePhoneLabel')}</span>
        </button>
      </div>

      <button
        type="button"
        onClick={onFullscreen}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#e85a2d] to-[#f07842] px-5 py-3 text-sm font-bold text-white shadow-[0_10px_24px_-10px_rgba(232,90,45,0.8)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-10px_rgba(232,90,45,0.75)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e85a2d] focus-visible:ring-offset-2 active:translate-y-0 sm:text-base"
      >
        <Maximize2 className="h-4 w-4" aria-hidden="true" />
        {t('preview.showFullscreen')}
      </button>
    </div>
  )

  return (
    <section className="relative flex h-[440px] min-w-0 flex-col overflow-hidden rounded-2xl border border-[#e8e4df] bg-[#f7f5f2] shadow-[0_18px_50px_-28px_rgba(17,17,17,0.35)] sm:h-[520px] lg:h-[560px]">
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

        <div
          className="relative z-0 flex h-full w-full items-center justify-center gap-5 p-3 sm:p-5"
          style={stackedPhone ? { paddingBottom: `${STACKED_CONTROLS_RESERVE}px` } : undefined}
        >
          <div
            data-testid="preview-scaled-frame"
            className="relative z-0 shrink-0"
            style={{ width: `${frameWidth}px`, height: `${frameHeight}px` }}
          >
            {device === 'desktop' ? (
              <div
                className="absolute left-0 top-0 overflow-hidden rounded-xl border border-black/10 bg-white shadow-[0_20px_50px_-24px_rgba(17,17,17,0.45)]"
                style={{
                  width: `${DESKTOP_VIEWPORT.width}px`,
                  height: `${DESKTOP_VIEWPORT.height}px`,
                  transform: `scale(${scale})`,
                  transformOrigin: 'top left',
                }}
              >
                <iframe
                  src={url}
                  title={iframeTitle}
                  className="block border-0 bg-white"
                  style={{ width: `${DESKTOP_VIEWPORT.width}px`, height: `${DESKTOP_VIEWPORT.height}px` }}
                  sandbox="allow-scripts allow-same-origin allow-forms"
                />
              </div>
            ) : (
              <div
                className="absolute left-0 top-0 overflow-hidden rounded-[48px] border-[12px] border-[#171717] bg-[#171717] shadow-[0_24px_55px_-20px_rgba(17,17,17,0.55)]"
                style={{
                  width: `${PHONE_SHELL.width}px`,
                  height: `${PHONE_SHELL.height}px`,
                  transform: `scale(${scale})`,
                  transformOrigin: 'top left',
                }}
              >
                <span
                  className="pointer-events-none absolute left-1/2 top-[11px] z-10 h-1.5 w-16 -translate-x-1/2 rounded-full bg-black"
                  aria-hidden="true"
                />
                <iframe
                  src={url}
                  title={iframeTitle}
                  className="absolute left-0 top-6 block border-0 bg-white"
                  style={{ width: `${PHONE_VIEWPORT.width}px`, height: `${PHONE_VIEWPORT.height}px` }}
                  sandbox="allow-scripts allow-same-origin allow-forms"
                />
              </div>
            )}
          </div>

          {sideBySide && <div className="w-[300px] shrink-0">{controlsCard}</div>}
        </div>

        {!sideBySide && (
          <div
            className={`pointer-events-none absolute inset-0 z-10 flex justify-center p-3 sm:p-5 ${
              stackedPhone ? 'items-end' : 'items-center'
            }`}
          >
            <div className="pointer-events-auto w-full max-w-[330px]">{controlsCard}</div>
          </div>
        )}
      </div>
    </section>
  )
}

export default TemplatePreviewFrame
