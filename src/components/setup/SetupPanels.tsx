import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import {
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  PlayCircle,
  Rocket,
  Users,
} from '@/components/ui/icons'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'
import { useAuth } from '@/contexts/AuthContext'
import { Link, useNavigate } from '@/lib/router'
import { getSetupAvailability, getMySetup } from '@/server/functions/setup-availability'
import { requestSetup } from '@/server/functions/setup-intake'

/** One cached read per minute per client (§8 edit 1). */
export function useSetupAvailability() {
  return useQuery({
    queryKey: ['setup-availability'],
    queryFn: () => getSetupAvailability(),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  })
}

export function SetupAvailabilityBadge() {
  const { data, isLoading } = useSetupAvailability()
  const { t } = useTranslation()
  if (isLoading || !data) return null

  return data.accepting ? (
    <Badge
      variant="outline"
      className="gap-1.5 border-emerald-500/40 bg-emerald-500/5 text-emerald-700"
    >
      <CheckCircle2 className="h-3.5 w-3.5" />
      {t('setup.available', {
        hours: data.estimatedWaitHours,
        ahead: data.queued,
      })}
    </Badge>
  ) : (
    <Badge variant="outline" className="gap-1.5 border-amber-500/40 bg-amber-500/5 text-amber-700">
      <Clock className="h-3.5 w-3.5" />
      {t('setup.closed')}
    </Badge>
  )
}

export function SetupPortalCard({ portalUrl }: { portalUrl: string }) {
  const { t } = useTranslation()
  const { toast } = useToast()

  return (
    <Card className="border-brand-500/50 bg-brand-500/5">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Rocket className="h-4 w-4 text-brand-500" />
          {t('setup.manageTitle')}
        </CardTitle>
        <CardDescription>{t('setup.manageDesc')}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        <a href={portalUrl} target="_blank" rel="noopener noreferrer">
          <Button variant="accent" className="gap-2">
            {t('setup.openPortal')}
            <ExternalLink className="h-4 w-4" />
          </Button>
        </a>
        <Button
          variant="outline"
          className="gap-2"
          onClick={() => {
            navigator.clipboard.writeText(portalUrl)
            toast({ title: t('setup.copied') })
          }}
        >
          <Copy className="h-4 w-4" />
          {t('setup.copyLink')}
        </Button>
      </CardContent>
    </Card>
  )
}

export function SetupSelfServeLinks() {
  const { t } = useTranslation()
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base">{t('setup.selfServeTitle')}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        <Link to="/downloads">
          <Button variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            {t('setup.downloadTemplate')}
          </Button>
        </Link>
        <Link to="/hosting">
          <Button variant="ghost" className="gap-2">
            <PlayCircle className="h-4 w-4" />
            {t('setup.videoGuide')}
          </Button>
        </Link>
      </CardContent>
    </Card>
  )
}

/** Shows the portal link whenever the signed-in buyer already has a setup job. */
export function SetupPortalLink() {
  const { data } = useQuery({
    queryKey: ['my-setup'],
    queryFn: () => getMySetup(),
    staleTime: 60_000,
  })
  if (!data?.portalUrl) return null
  return <SetupPortalCard portalUrl={data.portalUrl} />
}

interface OfferPanelProps {
  templateId?: string | null
  className?: string
}

/**
 * The availability badge plus the booking action.
 *
 * Booking requires a session for the same reason the paid checkout does — a
 * public endpoint that mints a queue position on every POST is an abuse hole —
 * so an anonymous visitor is sent to sign in first.
 */
export function SetupOfferPanel({ templateId, className }: OfferPanelProps) {
  const { t } = useTranslation()
  const { user } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()
  const { data } = useSetupAvailability()
  const [busy, setBusy] = useState(false)
  const [portalUrl, setPortalUrl] = useState<string | null>(null)

  if (portalUrl) {
    return (
      <div className={className}>
        <SetupPortalCard portalUrl={portalUrl} />
        <div className="mt-4">
          <SetupSelfServeLinks />
        </div>
      </div>
    )
  }

  const closed = data ? !data.accepting : false

  async function book() {
    if (!user) {
      navigate(`/auth?redirect=${encodeURIComponent('/checkout/pro-hosting')}`)
      return
    }
    setBusy(true)
    try {
      const result = await requestSetup({ data: { templateId: templateId ?? null } })
      setPortalUrl(result.portalUrl)
      toast({ title: t('setup.booked') })
    } catch (error) {
      toast({
        title: t('setup.bookError'),
        description: error instanceof Error ? error.message : '',
        variant: 'destructive',
      })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={className}>
      <div className="flex flex-wrap items-center gap-3">
        <SetupAvailabilityBadge />
        <Button
          variant="outline"
          className="gap-2"
          disabled={closed || busy}
          onClick={book}
          title={closed ? t('setup.queueClosedAddon') : undefined}
        >
          {closed ? <Clock className="h-4 w-4" /> : <Rocket className="h-4 w-4" />}
          {busy ? t('setup.booking') : t('setup.book')}
        </Button>
      </div>
      {closed && <p className="mt-2 text-xs text-muted-foreground">{t('setup.queueClosedAddon')}</p>}
      {data && data.queued > 0 && (
        <p className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground">
          <Users className="h-3.5 w-3.5" />
          {t('setup.aheadNote', { ahead: data.queued })}
        </p>
      )}
    </div>
  )
}
