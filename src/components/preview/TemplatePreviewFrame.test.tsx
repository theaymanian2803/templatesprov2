import { fireEvent, render, screen } from '@testing-library/react'
import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import '@/i18n'
import enComponents from '@/i18n/locales/en.components'
import frComponents from '@/i18n/locales/fr.components'
import arComponents from '@/i18n/locales/ar.components'
import TemplatePreviewFrame from './TemplatePreviewFrame'

const snapshot = {
  avif: { w720: 'https://cdn.test/snap-720.avif', w1440: 'https://cdn.test/snap-1440.avif' },
  webp: { w720: 'https://cdn.test/snap-720.webp', w1440: 'https://cdn.test/snap-1440.webp' },
  width: 1440,
  height: 900,
}

describe('TemplatePreviewFrame', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('renders a static picture snapshot instead of the live iframe', () => {
    const { container } = render(
      <TemplatePreviewFrame
        url="https://example.com"
        title="My Template"
        imageUrl="/preview.jpg"
        snapshot={snapshot}
        onFullscreen={vi.fn()}
        onMobilePreview={vi.fn()}
      />,
    )

    expect(screen.queryByTitle(/My Template/)).not.toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    const img = screen.getByRole('img', { name: /My Template/ })
    expect(img).toHaveAttribute('src', snapshot.webp.w1440)
    expect(img).toHaveAttribute(
      'srcset',
      `${snapshot.webp.w720} 720w, ${snapshot.webp.w1440} 1440w`,
    )
    expect(img).toHaveAttribute('width', '1440')
    expect(img).toHaveAttribute('height', '900')
    const avif = container.querySelector('source[type="image/avif"]')
    const webp = container.querySelector('source[type="image/webp"]')
    expect(avif).toHaveAttribute(
      'srcset',
      `${snapshot.avif.w720} 720w, ${snapshot.avif.w1440} 1440w`,
    )
    expect(webp).toHaveAttribute(
      'srcset',
      `${snapshot.webp.w720} 720w, ${snapshot.webp.w1440} 1440w`,
    )
  })

  it('reveals a snapshot that finished loading before hydration', () => {
    vi.spyOn(window.HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true)
    vi.spyOn(window.HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(1440)
    render(
      <TemplatePreviewFrame
        url="https://example.com"
        title="My Template"
        imageUrl="/preview.jpg"
        snapshot={snapshot}
        onFullscreen={vi.fn()}
        onMobilePreview={vi.fn()}
      />,
    )

    expect(screen.getByRole('img', { name: /My Template/ }).className).toContain('opacity-100')
  })

  it('crossfades the snapshot in after it loads', () => {
    render(
      <TemplatePreviewFrame
        url="https://example.com"
        title="My Template"
        imageUrl="/preview.jpg"
        snapshot={snapshot}
        onFullscreen={vi.fn()}
        onMobilePreview={vi.fn()}
      />,
    )

    const img = screen.getByRole('img', { name: /My Template/ })
    expect(img.className).toContain('opacity-0')
    fireEvent.load(img)
    expect(img.className).toContain('opacity-100')
  })

  it('falls back to the live iframe when the snapshot fails to load', () => {
    render(
      <TemplatePreviewFrame
        url="https://example.com"
        title="My Template"
        imageUrl="/preview.jpg"
        snapshot={snapshot}
        onFullscreen={vi.fn()}
        onMobilePreview={vi.fn()}
      />,
    )

    fireEvent.error(screen.getByRole('img', { name: /My Template/ }))

    expect(screen.getByTitle(/My Template/)).toHaveStyle({ width: '1440px', height: '900px' })
    expect(screen.getByRole('status')).toHaveTextContent('Le site web est en cours de chargement')
  })

  it('keeps desktop, phone, and fullscreen controls working with a snapshot', () => {
    const onFullscreen = vi.fn()
    const onMobilePreview = vi.fn()
    render(
      <TemplatePreviewFrame
        url="https://example.com"
        title="My Template"
        imageUrl="/preview.jpg"
        snapshot={snapshot}
        onFullscreen={onFullscreen}
        onMobilePreview={onMobilePreview}
      />,
    )

    expect(screen.getByRole('button', { name: 'Aperçu bureau' })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('button', { name: 'Aperçu mobile' }))
    fireEvent.click(screen.getByRole('button', { name: /Voir en plein/ }))

    expect(onMobilePreview).toHaveBeenCalledTimes(1)
    expect(onFullscreen).toHaveBeenCalledTimes(1)
  })

  it('shows the fullscreen hint and a prominent fullscreen action', () => {
    render(
      <TemplatePreviewFrame
        url="https://example.com"
        title="My Template"
        imageUrl="/preview.jpg"
        onFullscreen={vi.fn()}
        onMobilePreview={vi.fn()}
      />,
    )

    expect(screen.getByText('Cliquez pour voir le site en plein écran')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Voir en plein écran' })).toBeInTheDocument()
  })

  it('calls mobile preview and leaves the inline iframe at desktop dimensions', () => {
    const onMobilePreview = vi.fn()
    render(
      <TemplatePreviewFrame
        url="https://example.com"
        title="My Template"
        imageUrl="/preview.jpg"
        onFullscreen={vi.fn()}
        onMobilePreview={onMobilePreview}
      />,
    )

    const iframe = screen.getByTitle(/My Template/)
    expect(iframe).toHaveStyle({ width: '1440px', height: '900px' })
    expect(screen.getByRole('button', { name: 'Aperçu bureau' })).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByRole('button', { name: 'Aperçu mobile' }))

    expect(onMobilePreview).toHaveBeenCalledTimes(1)
    expect(screen.getByTitle(/My Template/)).toHaveStyle({ width: '1440px', height: '900px' })
  })

  it('shows loading feedback until the desktop iframe loads', () => {
    render(
      <TemplatePreviewFrame
        url="https://example.com"
        title="My Template"
        onFullscreen={vi.fn()}
        onMobilePreview={vi.fn()}
      />,
    )

    const iframe = screen.getByTitle(/My Template/)
    expect(screen.getByRole('status')).toHaveTextContent('Le site web est en cours de chargement')

    fireEvent.load(iframe)

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('resets loading feedback when the demo URL changes', () => {
    const props = {
      title: 'My Template',
      onFullscreen: vi.fn(),
      onMobilePreview: vi.fn(),
    }
    const { rerender } = render(<TemplatePreviewFrame url="https://example.com" {...props} />)
    fireEvent.load(screen.getByTitle(/My Template/))
    expect(screen.queryByRole('status')).not.toBeInTheDocument()

    rerender(<TemplatePreviewFrame url="https://another-example.com" {...props} />)

    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('shows a slow-loading hint and open-in-new-tab link after eight seconds', () => {
    vi.useFakeTimers()
    render(
      <TemplatePreviewFrame
        url="https://example.com"
        title="My Template"
        onFullscreen={vi.fn()}
        onMobilePreview={vi.fn()}
      />,
    )

    act(() => vi.advanceTimersByTime(8000))

    expect(screen.getByRole('status')).toHaveTextContent('Le site met plus de temps que prévu')
    expect(screen.getByRole('link', { name: 'Ouvrir dans un nouvel onglet' })).toHaveAttribute(
      'href',
      'https://example.com',
    )
  })

  it('provides loading copy for English, French, and Arabic', () => {
    const locales = [enComponents, frComponents, arComponents]

    for (const locale of locales) {
      expect(locale.previewUi.fsLoading).toBeTruthy()
      expect(locale.previewUi.fsLoadingSlow).toBeTruthy()
      expect(locale.previewUi.fsLoading).not.toBe('previewUi.fsLoading')
      expect(locale.previewUi.fsLoadingSlow).not.toBe('previewUi.fsLoadingSlow')
    }
  })

  it('warms the live preview on hover or focus after the snapshot is visible', () => {
    const onWarmPreview = vi.fn()
    render(
      <TemplatePreviewFrame
        url="https://example.com"
        title="My Template"
        imageUrl="/preview.jpg"
        snapshot={snapshot}
        onWarmPreview={onWarmPreview}
        onFullscreen={vi.fn()}
        onMobilePreview={vi.fn()}
      />,
    )

    const fullscreen = screen.getByRole('button', { name: /Voir en plein/ })
    fireEvent.pointerEnter(fullscreen)
    expect(onWarmPreview).toHaveBeenCalledTimes(1)

    fireEvent.load(screen.getByRole('img', { name: /My Template/ }))
    fireEvent.focus(fullscreen)
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Aperçu mobile' }))

    expect(onWarmPreview).toHaveBeenCalledTimes(1)
  })

  it('auto-warms the live preview shortly after the snapshot settles', () => {
    vi.useFakeTimers()
    const onWarmPreview = vi.fn()
    render(
      <TemplatePreviewFrame
        url="https://example.com"
        title="My Template"
        imageUrl="/preview.jpg"
        snapshot={snapshot}
        onWarmPreview={onWarmPreview}
        onFullscreen={vi.fn()}
        onMobilePreview={vi.fn()}
      />,
    )

    fireEvent.load(screen.getByRole('img', { name: /My Template/ }))
    act(() => vi.advanceTimersByTime(1199))
    expect(onWarmPreview).not.toHaveBeenCalled()

    act(() => vi.advanceTimersByTime(1))
    expect(onWarmPreview).toHaveBeenCalledTimes(1)
  })

  it('warms again after the demo URL changes', () => {
    const onWarmPreview = vi.fn()
    const baseProps = {
      title: 'My Template',
      imageUrl: '/preview.jpg',
      snapshot,
      onWarmPreview,
      onFullscreen: vi.fn(),
      onMobilePreview: vi.fn(),
    }
    const { rerender } = render(
      <TemplatePreviewFrame url="https://example.com" {...baseProps} />,
    )

    fireEvent.load(screen.getByRole('img', { name: /My Template/ }))
    fireEvent.focus(screen.getByRole('button', { name: /Voir en plein/ }))
    expect(onWarmPreview).toHaveBeenCalledTimes(1)

    rerender(<TemplatePreviewFrame url="https://another.example.com" {...baseProps} />)
    fireEvent.focus(screen.getByRole('button', { name: /Voir en plein/ }))

    expect(onWarmPreview).toHaveBeenCalledTimes(2)
  })

  it('does not auto-warm while the tab is hidden and resumes when visible', () => {
    vi.useFakeTimers()
    let visibility: DocumentVisibilityState = 'hidden'
    vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => visibility)
    const onWarmPreview = vi.fn()
    render(
      <TemplatePreviewFrame
        url="https://example.com"
        title="My Template"
        imageUrl="/preview.jpg"
        snapshot={snapshot}
        onWarmPreview={onWarmPreview}
        onFullscreen={vi.fn()}
        onMobilePreview={vi.fn()}
      />,
    )

    fireEvent.load(screen.getByRole('img', { name: /My Template/ }))
    act(() => vi.advanceTimersByTime(2500))
    expect(onWarmPreview).not.toHaveBeenCalled()

    visibility = 'visible'
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'))
      vi.advanceTimersByTime(1200)
    })
    expect(onWarmPreview).toHaveBeenCalledTimes(1)
  })

  it('calls the fullscreen callback from the centered action', () => {
    const onFullscreen = vi.fn()
    render(
      <TemplatePreviewFrame
        url="https://example.com"
        title="My Template"
        imageUrl="/preview.jpg"
        onFullscreen={onFullscreen}
        onMobilePreview={vi.fn()}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: /Voir en plein/ }))

    expect(onFullscreen).toHaveBeenCalledTimes(1)
  })

  it('updates scale from the observed preview viewport and disconnects on unmount', () => {
    let observerCallback: ResizeObserverCallback | undefined
    const observe = vi.fn()
    const disconnect = vi.fn()
    class TestResizeObserver {
      constructor(callback: ResizeObserverCallback) {
        observerCallback = callback
      }
      observe = observe
      unobserve = vi.fn()
      disconnect = disconnect
    }
    vi.stubGlobal('ResizeObserver', TestResizeObserver)

    const { unmount } = render(
      <TemplatePreviewFrame
        url="https://example.com"
        title="My Template"
        imageUrl="/preview.jpg"
        onFullscreen={vi.fn()}
        onMobilePreview={vi.fn()}
      />,
    )

    expect(observe).toHaveBeenCalledTimes(1)
    act(() => {
      observerCallback?.(
        [{ contentRect: { width: 720, height: 480 } } as ResizeObserverEntry],
        {} as ResizeObserver,
      )
    })
    const scaledFrame = screen.getByTestId('preview-scaled-frame')
    expect(scaledFrame).toHaveStyle({ height: '425px' })
    expect(scaledFrame.firstElementChild?.getAttribute('style')).toContain('scale(0.472')

    unmount()
    expect(disconnect).toHaveBeenCalledTimes(1)
  })
})
