import { createFileRoute } from '@tanstack/react-router'
import BuyerLicenses from '@/components/BuyerLicenses'
import Footer from '@/components/Footer'
import HostingWizard from '@/components/HostingWizard'
import Navbar from '@/components/Navbar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/hooks/use-toast'
import { useAllAccessPass } from '@/hooks/useAllAccessPass'
import { usePurchasedTemplates } from '@/hooks/useDashboard'
import { removePurchasedTemplate } from '@/server/functions/orders'
import { recordDownload } from '@/server/functions/downloads'
import { getDirectDownloadUrl } from '@/lib/utils'
import { Crown, Download, FileArchive, Loader2, Package, Rocket, Search, Star, Trash2 } from '@/components/ui/icons'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from '@/lib/router'
import { useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { formatPrice } from '@/lib/format'

const Downloads = () => {
  const { t, i18n } = useTranslation()
  const fmt = (amount: number) => formatPrice(amount, { locale: i18n.language })
  const { user, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { data: purchased, isLoading } = usePurchasedTemplates()
  const { data: allAccessPass } = useAllAccessPass()
  const { toast } = useToast()
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [hostingOpen, setHostingOpen] = useState(false)
  const [hostingTitle, setHostingTitle] = useState('')

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth')
  }, [user, authLoading, navigate])

  const handleDownload = async (templateId: string, kind: 'package' | 'source') => {
    const key = `${templateId}:${kind}`
    setDownloadingKey(key)

    try {
      const result = await recordDownload({ data: { templateId, kind } })
      const cleanUrl = (result.url || '').trim()
      if (!cleanUrl) throw new Error(t('downloads.fileUnavailable'))
      queryClient.invalidateQueries({ queryKey: ['admin-download-stats'] })

      if (cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://')) {
        const directUrl = getDirectDownloadUrl(cleanUrl)
        window.open(directUrl, '_blank', 'noopener,noreferrer')
        return
      }

      window.open(cleanUrl, '_blank', 'noopener,noreferrer')
    } catch (error: unknown) {
      toast({
        title: t('downloads.downloadFailed'),
        description: error instanceof Error ? error.message : t('downloads.downloadFailedDesc'),
        variant: 'destructive',
      })
    } finally {
      setDownloadingKey(null)
    }
  }

  const handleRemove = async (itemId: string, title: string) => {
    if (!confirm(t('downloads.confirmRemove', { title }))) return
    setDeletingId(itemId)
    try {
      await removePurchasedTemplate({ data: itemId })

      queryClient.invalidateQueries({ queryKey: ['purchased-templates'] })
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] })
      toast({ title: t('downloads.removedTitle'), description: t('downloads.removedDesc', { title }) })
    } catch (error: unknown) {
      toast({ title: t('downloads.errorTitle'), description: error instanceof Error ? error.message : t('downloads.removeFailed'), variant: 'destructive' })
    } finally {
      setDeletingId(null)
    }
  }

  const filtered = (purchased || []).filter((t) =>
    t.template_title.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <main className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-9 pb-16">
        <div className="container mx-auto max-w-4xl">
          <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">
              {t('downloads.title')}
            </h1>
            <p className="text-muted-foreground mt-1">
              {t('downloads.subtitle')}
            </p>
          </div>

          <BuyerLicenses />

          {/* All-Access Pass banner */}
          {allAccessPass && (
            <div className="mb-6 rounded-xl border border-[#B4E000] bg-[#D1FE17] text-[#0f140b] p-5 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="w-11 h-11 rounded-lg bg-[#0f140b]/10 text-[#0f140b] flex items-center justify-center shrink-0">
                <Crown className="w-6 h-6" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold font-slab">{t('downloads.passActive')}</p>
                <p className="text-sm text-[#0f140b]/75">
                  {t('downloads.passDesc')}
                </p>
              </div>
              <Link to="/templates">
                <Button size="sm" variant="outline" className="font-semibold shrink-0 bg-white/90">
                  {t('downloads.browseCatalog')}
                </Button>
              </Link>
            </div>
          )}

          {/* Search */}
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder={t('downloads.searchPlaceholder')}
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-24" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <Card className="border-border/50">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <Package className="w-12 h-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {search ? t('downloads.noTemplate') : t('downloads.noPurchases')}
                </h3>
                <p className="text-sm text-muted-foreground mb-4">
                  {search
                    ? t('downloads.noTemplateHint')
                    : t('downloads.noPurchasesHint')}
                </p>
                {!search && (
                  <Link to="/templates">
                    <Button>{t('downloads.browse')}</Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {filtered.map((item) => (
                <Card key={`${item.order_id}-${item.template_id}`} className="border-border/50">
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <FileArchive className="w-5 h-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <Link
                          to={`/template/${item.template_id}`}
                          className="text-sm font-semibold text-foreground hover:text-primary transition-colors truncate block">
                          {item.template_title}
                        </Link>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Badge variant="outline" className={`text-[10px] capitalize ${item.license_type === 'pass' ? 'border-[#A0C213]/60 bg-[#D1FE17]/15 text-[#3F6212]' : ''}`}>
                            {item.license_type === 'pass'
                              ? t('downloads.passLabel')
                              : item.has_source
                                ? t('downloads.licenseExtended')
                                : t('downloads.licenseTemplate')}
                          </Badge>
                          <span>·</span>
                          {item.license_type === 'pass' ? (
                            <span className="text-[#3F6212] font-semibold">{t('downloads.included')}</span>
                          ) : (
                            <>
                              <span>{new Date(item.purchased_at).toLocaleDateString()}</span>
                              <span>·</span>
                              <span>{fmt(Number(item.price))}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {!item.has_review && (
                        <Link to={`/template/${item.template_id}`}>
                          <Button variant="ghost" size="sm" className="gap-1">
                            <Star className="w-3 h-3" /> {t('downloads.review')}
                          </Button>
                        </Link>
                      )}
                      {item.package_file_url ? (
                        <>
                          <Button
                            size="sm"
                            onClick={() => handleDownload(item.template_id, 'package')}
                            disabled={downloadingKey === `${item.template_id}:package`}
                            className="gap-1">
                            {downloadingKey === `${item.template_id}:package` ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <Download className="w-3 h-3" />
                            )}
                            {t('downloads.downloadPackage')}
                          </Button>
                          {item.has_source && item.source_file_url ? (
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1"
                              onClick={() => handleDownload(item.template_id, 'source')}
                              disabled={downloadingKey === `${item.template_id}:source`}>
                              {downloadingKey === `${item.template_id}:source` ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Download className="w-3 h-3" />
                              )}
                              {t('downloads.downloadSource')}
                            </Button>
                          ) : item.source_price > 0 ? (
                            <Link to={`/template/${item.template_id}`}>
                              <Button size="sm" variant="outline" className="gap-1">
                                {t('downloads.addSource', { price: fmt(Number(item.source_price)) })}
                              </Button>
                            </Link>
                          ) : null}
                          <Button
                            size="sm"
                            variant="ghost"
                            className="gap-1"
                            onClick={() => {
                              setHostingTitle(item.template_title)
                              setHostingOpen(true)
                            }}>
                            <Rocket className="w-3 h-3" /> {t('downloads.host')}
                          </Button>
                        </>
                      ) : (
                        <span className="text-xs text-muted-foreground">{t('downloads.fileUnavailable')}</span>
                      )}
                      {item.license_type !== 'pass' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="gap-1 text-muted-foreground hover:text-destructive"
                          onClick={() => handleRemove(item.id, item.template_title)}
                          disabled={deletingId === item.id}>
                          {deletingId === item.id ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Trash2 className="w-3 h-3" />
                          )}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <Footer />
      <HostingWizard
        open={hostingOpen}
        onOpenChange={setHostingOpen}
        templateTitle={hostingTitle}
      />
    </main>
  )
}

export const Route = createFileRoute('/downloads')({ component: Downloads })
