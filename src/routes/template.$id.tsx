import { createFileRoute } from '@tanstack/react-router'
import Footer from '@/components/Footer'
import Navbar from '@/components/Navbar'
import FullScreenPreview from '@/components/preview/FullScreenPreview'
import RelatedTemplates from '@/components/preview/RelatedTemplates'
import ReviewSection from '@/components/preview/ReviewSection'
import TemplateFeatures from '@/components/preview/TemplateFeatures'
import TemplateSidebar from '@/components/preview/TemplateSidebar'
import TemplateTechStack from '@/components/preview/TemplateTechStack'
import PurchasePanel from '@/components/preview/PurchasePanel'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/contexts/AuthContext'
import { useCart } from '@/contexts/CartContext'
import { useToast } from '@/hooks/use-toast'
import { useAllAccessPass } from '@/hooks/useAllAccessPass'
import { useTemplate } from '@/hooks/useTemplates'
import { getTemplateDownloadUrl } from '@/server/functions/dashboard'
import { recordDownload } from '@/server/functions/downloads'
import { getDirectDownloadUrl } from '@/lib/utils'
import { resolveTemplateAction } from '@/lib/templateAction'
import { ArrowLeft, Download, Home, Maximize2, Monitor, Smartphone } from 'lucide-react'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from '@/lib/router'

const TemplatePreview = () => {
  const { id } = useParams<{ id: string }>()
  const { data: template, isLoading, error } = useTemplate(id || '')
  const { addToCart } = useCart()
  const { user } = useAuth()
  const { data: allAccessPass } = useAllAccessPass()
  const navigate = useNavigate()
  const { toast } = useToast()
  const { t } = useTranslation()
  const [previewOpen, setPreviewOpen] = useState(false)
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [downloading, setDownloading] = useState(false)

  const { data: downloadInfo } = useQuery({
    queryKey: ['template-download-url', id, user?.id],
    queryFn: async () => getTemplateDownloadUrl({ data: id! }),
    enabled: !!id && !!user,
  })

  const handleDownload = async () => {
    if (downloading) return
    setDownloading(true)
    try {
      const result = await recordDownload({ data: id! })
      if (!result.source_file_url) throw new Error(t('preview.fileUnavailable'))
      const cleanUrl = result.source_file_url.trim()
      window.open(getDirectDownloadUrl(cleanUrl), '_blank', 'noopener,noreferrer')
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : t('preview.downloadFailedDesc')
      toast({
        title: t('preview.downloadFailed'),
        description: message,
        variant: 'destructive',
      })
    } finally {
      setDownloading(false)
    }
  }

  const handleBuyClick = () => {
    addToCart({
      id: id || '',
      title: template?.title || t('preview.fallbackTitle'),
      image: template?.image_url || '',
      price: template ? Number(template.price) : 59,
      license: 'regular',
    })
    toast({
      title: t('preview.addedToCart'),
      description: t('preview.addedToCartDesc', {
        title: template?.title || t('preview.fallbackTitle'),
      }),
    })
    if (!user) {
      navigate('/auth?redirect=/cart')
    } else {
      navigate('/cart')
    }
  }

  if (isLoading) {
    return (
      <main className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-9 pb-16">
          <div className="container mx-auto max-w-[1200px]">
            <Skeleton className="mb-4 h-4 w-56" />
            <Skeleton className="mb-6 h-10 w-2/3 max-w-xl" />
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
              <div className="order-2 lg:order-1 lg:col-span-8">
                <Skeleton className="h-[420px] w-full rounded-xl sm:h-[480px] lg:h-[540px]" />
              </div>
              <div className="order-1 lg:order-2 lg:col-span-4">
                <Skeleton className="h-[420px] w-full rounded-xl" />
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </main>
    )
  }

  if (error || !template) {
    return (
      <main className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-9 pb-16">
          <div className="container mx-auto text-center">
            <Link
              to="/"
              className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-1 mb-8 justify-center">
              <ArrowLeft className="w-4 h-4" />
              {t('preview.backToTemplates')}
            </Link>
            <h1 className="text-3xl font-display font-bold text-foreground mb-4">
              {t('preview.notFoundTitle')}
            </h1>
            <p className="text-muted-foreground">
              {t('preview.notFoundDesc')}
            </p>
          </div>
        </div>
        <Footer />
      </main>
    )
  }

  const liveUrl = template.demo_url
  const action = resolveTemplateAction(template.price, !!downloadInfo?.source_file_url)

  return (
    <main className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-9 pb-16">
        <div className="container mx-auto max-w-[1200px]">
          {/* Breadcrumbs */}
          <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
            <Link to="/" className="flex items-center gap-1 hover:text-foreground">
              <Home className="h-3 w-3" />
            </Link>
            <span>›</span>
            <Link to="/templates" className="hover:text-foreground">
              {t('preview.templates')}
            </Link>
            <span>›</span>
            <span className="max-w-[220px] truncate font-medium text-foreground">
              {template.title}
            </span>
          </div>

          {/* Title + meta */}
          <div className="mb-6">
            <h1 className="mb-2 text-2xl font-bold leading-tight text-foreground sm:text-3xl">
              {template.title}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/20 text-xs font-bold text-primary">
                {template.title.charAt(0)}
              </div>
              <span>{t('preview.studioName')}</span>
              <span className="text-border">·</span>
              <span className="inline-flex items-center gap-1">
                <Download className="h-3.5 w-3.5" />
                {t('preview.downloadsCount', { count: (template.download_count ?? 0).toLocaleString() })}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Purchase rail: first on mobile, right column on desktop */}
            <div className="order-1 lg:order-2 lg:col-span-4">
              <div className="space-y-6 lg:sticky lg:top-24">
                <PurchasePanel
                  templateId={template.id}
                  price={template.price}
                  action={action}
                  downloading={downloading}
                  allAccessPass={!!allAccessPass}
                  onBuy={handleBuyClick}
                  onDownload={handleDownload}
                />
                <div className="hidden lg:block">
                  <TemplateSidebar />
                </div>
              </div>
            </div>

            {/* Compact preview, then the long-form content */}
            <div className="order-2 lg:order-1 lg:col-span-8">
              {liveUrl ? (
                <div className="relative flex h-[440px] flex-col overflow-hidden rounded-xl border border-border bg-muted shadow-sm sm:h-[520px] lg:h-[560px]">
                  <div className="flex h-9 shrink-0 items-center gap-2 border-b border-border bg-card px-3">
                    <span className="flex gap-1.5" aria-hidden="true">
                      <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
                    </span>
                    <span className="mx-2 min-w-0 flex-1 truncate rounded-full bg-muted px-3 py-1 font-mono text-[11px] text-muted-foreground">
                      {liveUrl.replace(/^https?:\/\//, '')}
                    </span>

                    <div className="hidden shrink-0 items-center rounded-md bg-muted p-0.5 sm:flex">
                      <button
                        type="button"
                        onClick={() => setDevice('desktop')}
                        aria-label={t('preview.deviceDesktop')}
                        aria-pressed={device === 'desktop'}
                        className={`rounded p-1.5 transition-colors ${
                          device === 'desktop'
                            ? 'bg-card text-foreground shadow-sm'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDevice('mobile')}
                        aria-label={t('preview.deviceMobile')}
                        aria-pressed={device === 'mobile'}
                        className={`rounded p-1.5 transition-colors ${
                          device === 'mobile'
                            ? 'bg-card text-foreground shadow-sm'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setPreviewOpen(true)}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-foreground"
                    >
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span className="hidden sm:inline">{t('preview.fullscreenPreview')}</span>
                    </button>
                  </div>

                  {device === 'desktop' ? (
                    <iframe
                      src={liveUrl}
                      className="w-full flex-1 border-none bg-background"
                      title={t('preview.previewTitle', { title: template.title })}
                      sandbox="allow-scripts allow-same-origin allow-forms"
                    />
                  ) : (
                    <div className="flex flex-1 items-center justify-center overflow-hidden bg-muted px-4 py-3">
                      {/* A real 390px-wide viewport, scaled into a phone shell, so the
                          demo really renders its own mobile layout. */}
                      <div className="relative h-[400px] w-[206px] overflow-hidden rounded-[2rem] border-[7px] border-[#171717] bg-black shadow-xl sm:h-[436px] sm:w-[226px] lg:h-[500px] lg:w-[258px]">
                        <span
                          className="pointer-events-none absolute left-1/2 top-1.5 z-10 h-1.5 w-16 -translate-x-1/2 rounded-full bg-black/50"
                          aria-hidden="true"
                        />
                        <iframe
                          src={liveUrl}
                          className="h-[780px] w-[390px] origin-top-left scale-[0.49] border-none bg-white sm:scale-[0.54] lg:scale-[0.62]"
                          title={t('preview.previewTitle', { title: template.title })}
                          sandbox="allow-scripts allow-same-origin allow-forms"
                        />
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="h-[440px] w-full overflow-hidden rounded-xl border border-border bg-muted shadow-sm sm:h-[520px] lg:h-[560px]">
                  <img
                    src={template.image_url || '/placeholder.svg'}
                    alt={t('preview.previewImageAlt', { title: template.title })}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="mt-10 space-y-12">
                <div className="prose prose-sm max-w-none md:prose-base">
                  <h2 className="text-2xl font-bold mb-4">
                    {t('preview.webTemplateTitle', { title: template.title })}
                  </h2>
                  <p className="text-muted-foreground leading-relaxed mb-6 whitespace-pre-line">
                    {template.description || t('preview.fallbackDescription')}
                  </p>
                  <h3 className="text-lg font-bold mb-3">{t('preview.keyFeatures')}</h3>
                  <ul className="space-y-2 mb-8 list-disc pl-5">
                    <li>{t('preview.feature1')}</li>
                    <li>{t('preview.feature2')}</li>
                    <li>{t('preview.feature3')}</li>
                  </ul>
                </div>

                <TemplateFeatures features={template.features || []} />

                {template.admin_description && (
                  <div className="prose prose-sm max-w-none md:prose-base">
                    <h2 className="text-2xl font-bold mb-4">
                      {t('preview.adminFeaturesTitle', { defaultValue: 'Admin features' })}
                    </h2>
                    <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                      {template.admin_description}
                    </p>
                  </div>
                )}

                <TemplateTechStack techStack={template.tech_stack || []} />
                <ReviewSection templateId={id || ''} />
              </div>
            </div>
          </div>

          {/* Mobile: the rail's side facts sit under the content, not before the preview */}
          <div className="mt-10 lg:hidden">
            <TemplateSidebar />
          </div>

          <RelatedTemplates />
        </div>
      </div>

      <Footer />

      {liveUrl && (
        <FullScreenPreview
          url={liveUrl}
          title={template.title}
          open={previewOpen}
          onClose={() => setPreviewOpen(false)}
        />
      )}
    </main>
  )
}

export const Route = createFileRoute('/template/$id')({ component: TemplatePreview })
