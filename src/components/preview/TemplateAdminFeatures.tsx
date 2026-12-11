import { useTranslation } from 'react-i18next'
import { adminFeatureRows } from '@/lib/adminFeatures'

interface TemplateAdminFeaturesProps {
  /** One feature per line, as written in the admin. */
  description: string
}

/**
 * The "Admin features" block: the admin writes one feature per line, this
 * prints them as a table with a rule between rows so a long list stays
 * readable instead of collapsing into one paragraph.
 */
const TemplateAdminFeatures = ({ description }: TemplateAdminFeaturesProps) => {
  const { t } = useTranslation()

  const rows = adminFeatureRows(description)

  if (rows.length === 0) return null

  return (
    <section className="space-y-6">
      <h2 className="text-2xl font-display font-bold text-foreground">
        {t('preview.adminFeaturesTitle', { defaultValue: 'Admin features' })}
      </h2>

      <div className="overflow-hidden rounded-xl border border-border">
        <table className="w-full border-collapse text-start">
          <tbody className="divide-y divide-border">
            {rows.map((row, index) => (
              <tr key={`${index}-${row.slice(0, 24)}`} className="align-top">
                <td className="w-12 whitespace-nowrap bg-muted/40 px-4 py-3 text-xs font-semibold tabular-nums text-muted-foreground">
                  {String(index + 1).padStart(2, '0')}
                </td>
                <td className="px-4 py-3 text-sm leading-relaxed text-foreground">{row}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default TemplateAdminFeatures
