import { useTranslation } from 'react-i18next'
import { ArrowRight, BadgeCheck, Download, Loader2, ShoppingBag } from '@/components/ui/icons'
import { Button } from '@/components/ui/button'
import { Link } from '@/lib/router'
import { formatPrice } from '@/lib/format'
import { SetupOfferPanel } from '@/components/setup/SetupPanels'

export type PurchaseAction = 'free' | 'download' | 'buy'

interface PurchasePanelProps {
  templateId: string
  price: number | string
  action: PurchaseAction
  downloading: boolean
  allAccessPass: boolean
  onBuy: () => void
  onDownload: () => void
}

/**
 * The product rail: price, the one action that matters, what the license
 * covers, then the managed-setup upsell. Deliberately a short list of facts
 * rather than cards stacked down the page.
 */
const PurchasePanel = ({
  templateId,
  price,
  action,
  downloading,
  allAccessPass,
  onBuy,
  onDownload,
}: PurchasePanelProps) => {
  const { t } = useTranslation()

  const specs = [
    { label: t('preview.specLicense'), value: t('preview.specLicenseValue') },
    { label: t('preview.specUpdates'), value: t('preview.specUpdatesValue') },
    { label: t('preview.specSource'), value: t('preview.specSourceValue') },
  ]

  return (
    <div className="rounded-xl border border-border/60 bg-card p-5 shadow-sm">
      <div className="flex items-end justify-between gap-3">
        <span className="text-3xl font-bold leading-none text-foreground">
          {action === 'free' ? t('preview.free', { defaultValue: 'Free' }) : formatPrice(price)}
        </span>
        {action !== 'free' && (
          <span className="pb-0.5 text-xs text-muted-foreground">{t('preview.oneTime')}</span>
        )}
      </div>

      <div className="mt-4">
        {action === 'download' ? (
          <Button
            onClick={onDownload}
            disabled={downloading}
            className="w-full gap-2 border-none bg-[#e85a2d] text-white hover:bg-[#ef7a52]"
          >
            {downloading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="h-4 w-4" aria-hidden="true" />
            )}
            {t('preview.downloadNow')}
          </Button>
        ) : (
          <Button
            onClick={onBuy}
            className="w-full gap-2 border-none bg-blue-600 text-white hover:bg-blue-700"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            {action === 'free' ? t('preview.getForFree') : t('preview.buyFor', { price })}
          </Button>
        )}
      </div>

      {action === 'download' && allAccessPass && (
        <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#e85a2d]">
          <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {t('preview.includedInPass')}
        </p>
      )}

      <dl className="mt-5 space-y-2 border-t border-border/60 pt-4">
        {specs.map((spec) => (
          <div key={spec.label} className="flex items-center justify-between gap-3 text-xs">
            <dt className="text-muted-foreground">{spec.label}</dt>
            <dd className="text-end font-medium text-foreground">{spec.value}</dd>
          </div>
        ))}
      </dl>

      <Link
        to="/license"
        className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#e85a2d] hover:underline"
      >
        {t('preview.licenseLink')}
        <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
      </Link>

      <div className="mt-5 border-t border-border/60 pt-4">
        <p className="mb-2 text-sm font-semibold text-foreground">{t('hosting.proTitle')}</p>
        <SetupOfferPanel templateId={templateId} />
      </div>
    </div>
  )
}

export default PurchasePanel
