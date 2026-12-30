import { ArrowRight } from '@/components/ui/icons'
import { BotanicalCorner } from '@/components/botanical/Botanical'
import { useNavigate } from '@/lib/router'
import { useCart } from '@/contexts/CartContext'
import { useTranslation } from 'react-i18next'
import { ALL_ACCESS_PRICE } from '@/lib/pricing'
import { formatPrice } from '@/lib/format'

const ShopPromoBanner = () => {
  const { t, i18n } = useTranslation()
  const { setAllAccess } = useCart()
  const navigate = useNavigate()

  const handleGetAllTemplates = () => {
    setAllAccess(true)
    navigate('/checkout')
  }

  return (
    <div className="relative overflow-hidden rounded-lg border border-[#D1FE17]/30 bg-gradient-to-br from-[#0f140b] via-[#1b2910] to-[#2f4a0d] text-white">
      <div className="absolute inset-0 opacity-20" aria-hidden="true">
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-[#D1FE17] blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 w-72 h-72 rounded-full bg-[#A0C213] blur-3xl" />
      </div>
      <BotanicalCorner
        art="sprig"
        position="top-right"
        className="pointer-events-none hidden w-[150px] opacity-70 sm:block"
      />
      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-5 p-6 md:px-8">
        <div className="max-w-xl">
          <h3 className="text-xl md:text-2xl font-bold tracking-tight leading-tight">
            {t('shopPromo.heading')}
          </h3>
          <p className="text-lg md:text-xl font-bold text-white/85 mt-4">
            {t('shopPromo.priceLine')}<span className="text-[#D1FE17]">{t('shopPromo.priceHighlight', { price: formatPrice(ALL_ACCESS_PRICE, { locale: i18n.language }) })}</span>
          </p>
        </div>
        <button
          onClick={handleGetAllTemplates}
          className="btn-brand shrink-0 inline-flex items-center gap-2 h-11 px-6 rounded-lg font-semibold text-sm group whitespace-nowrap cursor-pointer">
          {t('shopPromo.cta')}
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  )
}

export default ShopPromoBanner
