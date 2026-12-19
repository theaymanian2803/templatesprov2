import { fireEvent, render, screen } from '@testing-library/react'
import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import '@/i18n'
import enComponents from '@/i18n/locales/en.components'
import frComponents from '@/i18n/locales/fr.components'
import arComponents from '@/i18n/locales/ar.components'
import TemplatePreviewFrame from './TemplatePreviewFrame'

describe('TemplatePreviewFrame', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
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
