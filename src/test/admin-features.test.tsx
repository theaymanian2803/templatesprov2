import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import TemplateAdminFeatures from '@/components/preview/TemplateAdminFeatures'
import { adminFeatureRows, adminFeaturesText } from '@/lib/adminFeatures'

describe('adminFeatureRows', () => {
  it('turns a record written as one paragraph into a single row', () => {
    expect(adminFeatureRows('Dashboard, CRUD, roles and analytics.')).toEqual([
      'Dashboard, CRUD, roles and analytics.',
    ])
  })

  it('splits one feature per line, trimming and dropping blank lines', () => {
    expect(adminFeatureRows('  Orders  \n\n Refunds \n')).toEqual(['Orders', 'Refunds'])
  })

  it('round-trips through the stored format', () => {
    const rows = ['Orders', 'Refunds', 'Coupons']
    expect(adminFeatureRows(adminFeaturesText(rows))).toEqual(rows)
  })

  it('stores nothing when every row is blank', () => {
    expect(adminFeaturesText(['', '   '])).toBeNull()
    expect(adminFeatureRows(null)).toEqual([])
  })
})

describe('TemplateAdminFeatures', () => {
  it('renders one table row per feature, in order, numbered', () => {
    const { container } = render(
      <TemplateAdminFeatures description={'Orders\nRefunds\nCoupons'} />,
    )

    const rows = container.querySelectorAll('tbody tr')
    expect(rows).toHaveLength(3)
    expect(rows[0]).toHaveTextContent('01')
    expect(rows[0]).toHaveTextContent('Orders')
    expect(rows[2]).toHaveTextContent('03')
    expect(rows[2]).toHaveTextContent('Coupons')
    // A rule between rows is the whole point of the table.
    expect(container.querySelector('tbody')?.className).toContain('divide-y')
  })

  it('renders nothing when there are no features', () => {
    const { container } = render(<TemplateAdminFeatures description={'  \n '} />)
    expect(container).toBeEmptyDOMElement()
  })
})
