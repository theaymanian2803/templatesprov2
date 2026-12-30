import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ArrowRight, BadgeCheck, Download, Loader2, ShoppingBag } from '@/components/ui/icons'
import { Button } from '@/components/ui/button'
import { Link } from '@/lib/router'
import { formatPrice } from '@/lib/format'
import { SetupOfferPanel } from '@/components/setup/SetupPanels'

export type PurchaseAction = 'free' | 'download' | 'buy'
export type PurchaseLicense = 'regular' | 'extended'
export type DownloadKind = 'package' | 'source'

interface PurchasePanelProps {
  templateId: string
  price: number | string
  sourcePrice: number
  action: PurchaseAction
  downloading: DownloadKind | null
  allAccessPass: boolean
  ownedSource: boolean
  onBuy: (license: PurchaseLicense) => void
  onDownload: (kind: DownloadKind) => void
  onAddSource: () => void
}

/**
 * The product rail: price, the one action that matters, what the license
 * covers, then the managed-setup upsell. Deliberately a short list of facts
 * rather than cards stacked down the page.
 */
const PurchasePanel = ({
  templateId,
  price,
  sourcePrice,
  action,
  downloading,
  allAccessPass,
  ownedSource,
  onBuy,
  onDownload,
  onAddSource,
}: PurchasePanelProps) => {
  const { t, i18n } = useTranslation()
  const [includeSource, setIncludeSource] = useState(false)
  const format = (value: number) => formatPrice(value, { locale: i18n.language })
  const basePrice = Number(price)
  const addonPrice = Number(sourcePrice || 0)
  const totalWithSource = basePrice + addonPrice
  const shownPrice = action === 'buy' && includeSource ? totalWithSource : basePrice

  const specs = [
    { label: t('preview.specLicense'), value: t('preview.specLicenseValue') },
    { label: t('preview.specUpdates'), value: t('preview.specUpdatesValue') },
    {
      label: t('preview.specSource'),
      value: ownedSource
        ? t('preview.specSourceOwned')
        : t('preview.specSourceValue', { price: format(addonPrice) }),
    },
  ]

  return (
    <div className="rounded-xl border border-border/60 bg-card p-5 shadow-sm">
      <div className="flex items-end justify-between gap-3">
        <span className="text-3xl font-bold leading-none text-foreground">
          {action === 'free' ? t('preview.free', { defaultValue: 'Free' }) : format(shownPrice)}
        </span>
        {action !== 'free' && (
          <span className="pb-0.5 text-xs text-muted-foreground">{t('preview.oneTime')}</span>
        )}
      </div>

      {action === 'buy' && addonPrice > 0 && (
        <label className="mt-4 flex cursor-pointer items-start gap-2 rounded-lg border border-border/60 bg-muted/20 p-3 text-sm">
          <input
            type="checkbox"
            checked={includeSource}
            onChange={(e) => setIncludeSource(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-[#93BB00]"
          />
          <span className="flex-1">
            <span className="font-medium text-foreground">{t('preview.includeSource')}</span>
            <span className="ms-1 text-muted-foreground">
              (+{format(addonPrice)})
            </span>
            <span className="block text-xs text-muted-foreground">
              {t('preview.includeSourceHint')}
            </span>
          </span>
        </label>
      )}

      <div className="mt-4">
        {action === 'download' ? (
          <div className="space-y-2">
            <Button
              onClick={() => onDownload('package')}
              disabled={!!downloading}
              className="w-full gap-2"
            >
              {downloading === 'package' ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Download className="h-4 w-4" aria-hidden="true" />
              )}
              {t('preview.downloadPackage')}
            </Button>
            {ownedSource ? (
              <Button
                variant="outline"
                onClick={() => onDownload('source')}
                disabled={!!downloading}
                className="w-full gap-2"
              >
                {downloading === 'source' ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Download className="h-4 w-4" aria-hidden="true" />
                )}
                {t('preview.downloadSource')}
              </Button>
            ) : addonPrice > 0 ? (
              <Button
                variant="outline"
                onClick={onAddSource}
                className="w-full gap-2"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                {t('preview.addSource', { price: format(addonPrice) })}
              </Button>
            ) : null}
          </div>
        ) : (
          <Button
            onClick={() => onBuy(includeSource ? 'extended' : 'regular')}
            className="w-full gap-2"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            {action === 'free'
              ? t('preview.getForFree')
              : t('preview.buyFor', { price: format(shownPrice) })}
          </Button>
        )}
      </div>

      {action === 'download' && allAccessPass && (
        <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#3F6212]">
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
        className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#3F6212] hover:underline"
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
