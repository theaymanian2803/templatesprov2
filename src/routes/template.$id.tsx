import { createFileRoute } from '@tanstack/react-router'
import Footer from '@/components/Footer'
import Navbar from '@/components/Navbar'
import FullScreenPreview from '@/components/preview/FullScreenPreview'
import RelatedTemplates from '@/components/preview/RelatedTemplates'
import ReviewSection from '@/components/preview/ReviewSection'
import TemplateAdminFeatures from '@/components/preview/TemplateAdminFeatures'
import TemplateFeatures from '@/components/preview/TemplateFeatures'
import TemplatePreviewFrame from '@/components/preview/TemplatePreviewFrame'
import TemplateSidebar from '@/components/preview/TemplateSidebar'
import PurchasePanel, { type DownloadKind, type PurchaseLicense } from '@/components/preview/PurchasePanel'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuth } from '@/contexts/AuthContext'
import { useCart } from '@/contexts/CartContext'
import { useToast } from '@/hooks/use-toast'
import { useAllAccessPass } from '@/hooks/useAllAccessPass'
import { useTemplate } from '@/hooks/useTemplates'
import { getTemplate } from '@/server/functions/templates'
import { getTemplateDownloadUrl } from '@/server/functions/dashboard'
import { recordDownload } from '@/server/functions/downloads'
import { getDirectDownloadUrl } from '@/lib/utils'
import { pickTemplate } from '@/lib/templateView'
import { resolveTemplateAction } from '@/lib/templateAction'
import { ArrowLeft, Download, Home } from '@/components/ui/icons'
import { useCallback, useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate, useParams } from '@/lib/router'

const TemplatePreview = () => {
  const { id } = useParams<{ id: string }>()
  const loaderData = Route.useLoaderData()
  const { data: queryTemplate, isLoading: queryLoading } = useTemplate(id || '')
  const template = pickTemplate(queryTemplate, loaderData?.template)
  const isLoading = !template && queryLoading
  const { addToCart } = useCart()
  const { user } = useAuth()
  const { data: allAccessPass } = useAllAccessPass()
  const navigate = useNavigate()
  const { toast } = useToast()
  const { t } = useTranslation()
  const [previewOpen, setPreviewOpen] = useState(false)
  const [previewMode, setPreviewMode] = useState<'desktop' | 'phone'>('desktop')
  const [previewWarm, setPreviewWarm] = useState(false)
  const [downloading, setDownloading] = useState<DownloadKind | null>(null)

  const warmPreview = useCallback(() => setPreviewWarm(true), [])

  useEffect(() => {
    setPreviewWarm(false)
    setPreviewOpen(false)
  }, [id])

  const openDesktopPreview = () => {
    setPreviewMode('desktop')
    setPreviewOpen(true)
  }

  const openPhonePreview = () => {
    setPreviewMode('phone')
    setPreviewOpen(true)
  }

  const { data: downloadInfo } = useQuery({
    queryKey: ['template-download-url', id, user?.id],
    queryFn: async () => getTemplateDownloadUrl({ data: id! }),
    enabled: !!id && !!user,
  })

  const handleDownload = async (kind: DownloadKind) => {
    if (downloading) return
    setDownloading(kind)
    try {
      const result = await recordDownload({ data: { templateId: id!, kind } })
      const cleanUrl = result.url.trim()
      if (!cleanUrl) throw new Error(t('preview.fileUnavailable'))
      window.open(getDirectDownloadUrl(cleanUrl), '_blank', 'noopener,noreferrer')
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : t('preview.downloadFailedDesc')
      toast({
        title: t('preview.downloadFailed'),
        description: message,
        variant: 'destructive',
      })
    } finally {
      setDownloading(null)
    }
  }

  const goToCart = () => {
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

  const handleBuyClick = (license: PurchaseLicense) => {
    addToCart({
      id: id || '',
      title: template?.title || t('preview.fallbackTitle'),
      image: template?.image_url || '',
      price: template ? Number(template.price) : 49,
      sourcePrice: template ? Number(template.source_price ?? 0) : 0,
      license,
    })
    goToCart()
  }

  const handleAddSource = () => {
    addToCart({
      id: id || '',
      title: template?.title || t('preview.fallbackTitle'),
      image: template?.image_url || '',
      price: template ? Number(template.price) : 49,
      sourcePrice: template ? Number(template.source_price ?? 0) : 0,
      license: 'source',
    })
    goToCart()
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

  if (!template) {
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
  const action = resolveTemplateAction(template.price, !!downloadInfo)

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
                  sourcePrice={Number(template.source_price ?? 0)}
                  action={action}
                  downloading={downloading}
                  allAccessPass={!!allAccessPass}
                  ownedSource={!!downloadInfo?.has_source}
                  onBuy={handleBuyClick}
                  onDownload={handleDownload}
                  onAddSource={handleAddSource}
                />
                <div className="hidden lg:block">
                  <TemplateSidebar />
                </div>
              </div>
            </div>

            {/* Compact preview, then the long-form content */}
            <div className="order-2 lg:order-1 lg:col-span-8">
              {liveUrl ? (
                <TemplatePreviewFrame
                  url={liveUrl}
                  title={template.title}
                  imageUrl={template.image_url || undefined}
                  snapshot={template.snapshot}
                  onWarmPreview={warmPreview}
                  onFullscreen={openDesktopPreview}
                  onMobilePreview={openPhonePreview}
                />
              ) : (
                <div className="h-[440px] w-full overflow-hidden rounded-xl border border-border bg-muted shadow-sm sm:h-[520px] lg:h-[560px]">
                  <img
                    src={template.image_url || '/placeholder.svg'}
                    alt={t('preview.previewImageAlt', { title: template.title })}
                    loading="eager"
                    decoding="async"
                    {...{ fetchpriority: 'high' }}
                    width={1200}
                    height={800}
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
                  <TemplateAdminFeatures description={template.admin_description} />
                )}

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
          mode={previewMode}
          snapshot={template.snapshot}
          warm={previewWarm}
          onClose={() => setPreviewOpen(false)}
        />
      )}
    </main>
  )
}

export const Route = createFileRoute('/template/$id')({
  component: TemplatePreview,
  loader: async ({ params }) => ({
    template: await getTemplate({ data: params.id }),
  }),
  head: ({ loaderData }) => {
    const snapshot = loaderData?.template?.snapshot
    if (!snapshot) return {}
    return {
      links: [
        {
          rel: 'preload',
          as: 'image',
          type: 'image/avif',
          imageSrcSet: `${snapshot.avif.w720} 720w, ${snapshot.avif.w1440} 1440w`,
          imageSizes: '(min-width: 1024px) 760px, calc(100vw - 32px)',
          ...{ fetchpriority: 'high' },
        } as React.JSX.IntrinsicElements['link'],
      ],
    }
  },
})
