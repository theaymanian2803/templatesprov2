import ContactModal from '@/components/preview/ContactModal'
import YouTubeModal from '@/components/preview/YouTubeModal'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/contexts/AuthContext'
import { useFavorites } from '@/contexts/FavoritesContext'
import { useToast } from '@/hooks/use-toast'
import { useTemplate } from '@/hooks/useTemplates'
import { Facebook, Linkedin, MessageCircle, Play, Share2, Twitter } from '@/components/ui/icons'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useParams } from '@/lib/router'

/**
 * The small facts around a template: save it, its category, its video/support
 * entry points, and real share links. Price, license and hosting live in
 * `PurchasePanel` so the two never repeat each other.
 */
const TemplateSidebar = () => {
  const { id } = useParams()
  const templateId = id || ''
  const { data: template } = useTemplate(templateId)
  const { user } = useAuth()
  const { toggleFavorite, isFavorite } = useFavorites()
  const { toast } = useToast()
  const { t } = useTranslation()
  const [videoOpen, setVideoOpen] = useState(false)
  const [contactOpen, setContactOpen] = useState(false)

  const isFav = isFavorite(templateId)

  const handleToggleFavorite = async () => {
    if (!user) {
      toast({
        title: t('sidebar.loginRequired'),
        description: t('sidebar.loginRequiredDesc'),
        variant: 'destructive',
      })
      return
    }

    await toggleFavorite(templateId)
    toast({
      title: isFav ? t('sidebar.removedFromFavorites') : t('sidebar.addedToFavorites'),
      description: isFav
        ? t('sidebar.removedFromFavoritesDesc')
        : t('sidebar.addedToFavoritesDesc'),
    })
  }

  const share = (network: 'twitter' | 'facebook' | 'linkedin') => {
    if (typeof window === 'undefined') return
    const url = window.location.href
    const text = template?.title ?? t('sidebar.fallbackTitle')
    const targets = {
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    }
    window.open(targets[network], '_blank', 'noopener,noreferrer')
  }

  const shareButtons = [
    { key: 'twitter' as const, label: 'X', Icon: Twitter },
    { key: 'facebook' as const, label: 'Facebook', Icon: Facebook },
    { key: 'linkedin' as const, label: 'LinkedIn', Icon: Linkedin },
  ]

  return (
    <>
      <div className="space-y-6">
        <Button variant="outline" className="w-full" onClick={handleToggleFavorite}>
          {isFav ? t('sidebar.removeFromWishlist') : t('sidebar.addToWishlist')}
        </Button>

        {template?.category && (
          <div>
            <h4 className="mb-3 text-sm font-semibold text-foreground">{t('sidebar.category')}</h4>
            <Badge
              variant="secondary"
              className="rounded bg-muted px-3 py-1 text-xs font-normal text-foreground/80 hover:bg-muted">
              {template.category}
            </Badge>
          </div>
        )}

        <div className="space-y-1 border-t border-border pt-4">
          {template?.youtube_id && (
            <Button
              variant="ghost"
              className="w-full justify-start text-muted-foreground"
              onClick={() => setVideoOpen(true)}>
              <Play className="mr-2 h-4 w-4" /> {t('sidebar.watchVideoTutorial')}
            </Button>
          )}
          <Button
            variant="ghost"
            className="w-full justify-start text-muted-foreground"
            onClick={() => setContactOpen(true)}>
            <MessageCircle className="mr-2 h-4 w-4" /> {t('sidebar.contactSupport')}
          </Button>
        </div>

        <div className="border-t border-border pt-4">
          <h4 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
            {t('sidebar.share')}
          </h4>
          <div className="flex items-center gap-3">
            {shareButtons.map(({ key, label, Icon }) => (
              <button
                key={key}
                type="button"
                aria-label={label}
                onClick={() => share(key)}
                className="text-muted-foreground transition-colors hover:text-foreground">
                <Icon className="h-4 w-4" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {template?.youtube_id && (
        <YouTubeModal
          youtubeId={template.youtube_id}
          open={videoOpen}
          onOpenChange={setVideoOpen}
        />
      )}

      <ContactModal
        open={contactOpen}
        onOpenChange={setContactOpen}
        templateId={templateId}
        templateTitle={template?.title}
      />
    </>
  )
}

export default TemplateSidebar
