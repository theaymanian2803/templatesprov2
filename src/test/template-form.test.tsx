import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TemplateForm } from '@/components/admin/TemplateForm'
import type { Template } from '@/hooks/useTemplates'

vi.mock('@/server/db/client', () => ({ db: {}, client: {} }))
vi.mock('@/server/functions/admin', () => ({
  adminGetTemplateDownloadUrl: vi.fn().mockResolvedValue({
    package_file_url: 'https://files.example.com/template-files.zip',
    source_file_url: 'https://files.example.com/source.zip',
  }),
}))

const template = {
  id: 'tpl-1',
  title: 'Storefront',
  description: 'A storefront',
  admin_description: 'Orders dashboard\nRefund handling\nCoupon management',
  category: 'E-Commerce',
  price: 49,
  extended_price: null,
  source_price: 49,
  image_url: 'https://images.example.com/a.png',
  rating: 0,
  sales: 0,
  featured: true,
  features: ['Cart', 'Checkout'],
  demo_url: 'https://demo.example.com',
  youtube_id: null,
  license_product: null,
  created_at: new Date(),
  updated_at: new Date(),
  download_count: 0,
} as unknown as Template

const renderForm = (value: Template | null) =>
  render(<TemplateForm template={value} onSubmit={vi.fn()} onCancel={vi.fn()} />)

describe('TemplateForm', () => {
  it('no longer offers tech stack or gallery fields', () => {
    renderForm(template)

    expect(screen.queryByText('Technologies')).not.toBeInTheDocument()
    expect(screen.queryByText('Gallery images')).not.toBeInTheDocument()
  })

  it('loads admin features as one editable row per line', () => {
    renderForm(template)

    const rows = screen.getAllByPlaceholderText('e.g. Page controls — edit every homepage section live')
    expect(rows).toHaveLength(3)
    expect(rows.map((input) => (input as HTMLInputElement).value)).toEqual([
      'Orders dashboard',
      'Refund handling',
      'Coupon management',
    ])
  })

  it('adds a row for a new template', async () => {
    renderForm(null)

    expect(screen.getAllByPlaceholderText('e.g. Page controls — edit every homepage section live')).toHaveLength(1)

    fireEvent.click(screen.getByRole('button', { name: /add feature/i }))

    expect(screen.getAllByPlaceholderText('e.g. Page controls — edit every homepage section live')).toHaveLength(2)
  })

  it('loads and submits the category and subcategory', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(
      <TemplateForm
        template={{ ...template, subcategory: 'Pet Supplies' } as Template}
        onSubmit={onSubmit}
        onCancel={vi.fn()}
      />,
    )

    expect(screen.getByLabelText(/subcategory/i)).toHaveValue('Pet Supplies')

    fireEvent.click(screen.getByRole('button', { name: /update template/i }))

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ category: 'E-Commerce', subcategory: 'Pet Supplies' }),
      ),
    )
  })

  it('splits the website package from the source code and its price', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined)
    render(<TemplateForm template={template} onSubmit={onSubmit} onCancel={vi.fn()} />)

    await waitFor(() => {
      expect(screen.getByLabelText(/source code add-on price/i)).toHaveValue(49)
      expect((document.getElementById('packageFileUrl') as HTMLInputElement).value).toBe(
        'https://files.example.com/template-files.zip',
      )
      expect((document.getElementById('sourceFileUrl') as HTMLInputElement).value).toBe(
        'https://files.example.com/source.zip',
      )
    })
    expect(screen.getByLabelText(/template files price/i)).toHaveValue(49)
    expect(screen.getByText(/website template files/i)).toBeInTheDocument()
    expect(screen.getByText(/source code zip/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /update template/i }))

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          price: 49,
          source_price: 49,
          package_file_url: 'https://files.example.com/template-files.zip',
          source_file_url: 'https://files.example.com/source.zip',
        }),
      ),
    )
  })
})
