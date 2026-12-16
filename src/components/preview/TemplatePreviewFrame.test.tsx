import { fireEvent, render, screen } from '@testing-library/react'
import { act } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import '@/i18n'
import TemplatePreviewFrame from './TemplatePreviewFrame'

describe('TemplatePreviewFrame', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('shows the fullscreen hint and a prominent fullscreen action', () => {
    render(
      <TemplatePreviewFrame
        url="https://example.com"
        title="My Template"
        imageUrl="/preview.jpg"
        onFullscreen={vi.fn()}
      />,
    )

    expect(screen.getByText('Cliquez pour voir le site en plein écran')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Voir en plein écran' })).toBeInTheDocument()
  })

  it('switches between fixed desktop and phone viewport widths', () => {
    render(
      <TemplatePreviewFrame
        url="https://example.com"
        title="My Template"
        imageUrl="/preview.jpg"
        onFullscreen={vi.fn()}
      />,
    )

    const iframe = screen.getByTitle(/My Template/)
    expect(iframe).toHaveStyle({ width: '1440px', height: '900px' })
    expect(screen.getByRole('button', { name: 'Aperçu bureau' })).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByRole('button', { name: 'Aperçu mobile' }))

    expect(screen.getByTitle(/My Template/)).toHaveStyle({ width: '390px', height: '844px' })
    expect(screen.getByRole('button', { name: 'Aperçu mobile' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('calls the fullscreen callback from the centered action', () => {
    const onFullscreen = vi.fn()
    render(
      <TemplatePreviewFrame
        url="https://example.com"
        title="My Template"
        imageUrl="/preview.jpg"
        onFullscreen={onFullscreen}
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
