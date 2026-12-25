import { describe, expect, it } from 'vitest'
import { cartItemLicenseLabelKey, cartItemTotal, type CartItem } from '@/contexts/CartContext'

const base: CartItem = {
  id: 't1',
  title: 'Template',
  image: '',
  price: 49,
  sourcePrice: 49,
  license: 'regular',
}

describe('cart pricing: template files vs source add-on', () => {
  it('charges the template price for the base purchase', () => {
    expect(cartItemTotal(base)).toBe(49)
    expect(cartItemLicenseLabelKey('regular')).toBe('checkout.licenseRegular')
  })

  it('adds the source price on top for the extended purchase', () => {
    expect(cartItemTotal({ ...base, license: 'extended' })).toBe(98)
    expect(cartItemLicenseLabelKey('extended')).toBe('checkout.licenseExtended')
  })

  it('charges only the source price for the later add-on', () => {
    expect(cartItemTotal({ ...base, license: 'source' })).toBe(49)
    expect(cartItemLicenseLabelKey('source')).toBe('checkout.licenseSource')
  })
})
