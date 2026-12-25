import { useTranslation } from 'react-i18next'

interface FreeGiftBadgeProps {
  className?: string
}

/**
 * "Free" pill with a gift-box icon, shown on every free template thumbnail.
 */
const FreeGiftBadge = ({ className = '' }: FreeGiftBadgeProps) => {
  const { t } = useTranslation()

  return (
    <span
      data-testid="free-gift-badge"
      className={`pointer-events-none inline-flex items-center gap-1.5 rounded-full bg-[#D1FE17] px-2.5 py-1 text-[11px] font-bold uppercase leading-none tracking-wide text-[#0f140b] shadow-[0_4px_12px_-4px_rgba(160,194,19,0.65)] ring-1 ring-[#0f140b]/15 ${className}`.trim()}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="h-3.5 w-3.5 shrink-0">
        <rect x="3" y="8" width="18" height="4" rx="1" />
        <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
        <path d="M12 8v13" />
        <path d="M12 8C10.5 4.5 6.5 4.2 6.5 6.5 6.5 8.5 9.7 8.2 12 8Z" />
        <path d="M12 8C13.5 4.5 17.5 4.2 17.5 6.5 17.5 8.5 14.3 8.2 12 8Z" />
      </svg>
      <span>{t('card.freeGift')}</span>
    </span>
  )
}

export default FreeGiftBadge
