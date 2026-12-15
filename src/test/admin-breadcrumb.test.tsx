import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { AdminBreadcrumb } from '@/components/admin/AdminBreadcrumb'

describe('AdminBreadcrumb', () => {
  it('returns to the template list without submitting when an edit form is open', () => {
    const onNavigateTemplates = vi.fn()

    render(
      <AdminBreadcrumb
        activeTab="templates"
        showForm
        editingTemplate
        onNavigateTemplates={onNavigateTemplates}
      />,
    )

    expect(screen.getByText('Edit template')).toHaveAttribute('aria-current', 'page')
    fireEvent.click(screen.getByRole('button', { name: 'Templates' }))

    expect(onNavigateTemplates).toHaveBeenCalledOnce()
    expect(screen.getByText('Edit template').closest('button')).toBeNull()
  })

  it('lets the administration breadcrumb return to the default templates list', () => {
    const onNavigateTemplates = vi.fn()

    render(
      <AdminBreadcrumb
        activeTab="orders"
        showForm={false}
        editingTemplate={false}
        onNavigateTemplates={onNavigateTemplates}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Administration' }))

    expect(onNavigateTemplates).toHaveBeenCalledOnce()
  })
})
