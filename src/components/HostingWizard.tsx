import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Globe,
  Rocket,
  ArrowRight,
  ArrowLeft,
  Check,
  ExternalLink,
  Copy,
  Terminal,
  Upload,
  Crown,
  MessageCircle,
} from '@/components/ui/icons';
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { WHATSAPP_NUMBER } from "@/lib/site";
import { Link } from "@tanstack/react-router";



interface HostingStep {
  title: string
  description: string
  details: string[]
  command?: string
  link_url?: string
  link_label?: string
  icon: React.ReactNode
}

interface HostingPlatform {
  id: string
  name: string
  tagline: string
  enabled: boolean
  color: string
  steps: HostingStep[]
}

interface LocalizedPlatform {
  tagline: string
  steps: { title: string; description: string; details: string[]; linkLabel?: string }[]
}

const platformMeta = [
  {
    id: 'vercel',
    name: 'Vercel',
    recommended: true,
    color: 'bg-foreground text-background',
    stepIcons: [Upload, Globe, Rocket],
    commands: ['git init && git add . && git commit -m "Initial commit"', undefined, undefined],
    links: [undefined, 'https://vercel.com/new', 'https://app.turso.tech'],
  },
  {
    id: 'cloudflare-pages',
    name: 'Cloudflare Pages',
    recommended: false,
    color: 'bg-[hsl(24,95%,53%)] text-white',
    stepIcons: [Terminal, Globe, Rocket],
    commands: [undefined, 'NITRO_PRESET=cloudflare_pages npm run build', undefined],
    links: [
      'https://app.turso.tech',
      'https://dash.cloudflare.com/?to=/:account/workers-and-pages',
      undefined,
    ],
  },
  {
    id: 'cloudflare-workers',
    name: 'Cloudflare Workers',
    recommended: false,
    color: 'bg-[hsl(36,100%,50%)] text-black',
    stepIcons: [Terminal, Upload, Rocket],
    commands: ['bun install && bun run build', 'npx wrangler login', 'npx wrangler deploy'],
    links: [undefined, 'https://developers.cloudflare.com/workers/wrangler/', undefined],
  },
]

interface HostingWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  templateTitle?: string;
}

const HostingWizard = ({ open, onOpenChange, templateTitle }: HostingWizardProps) => {
  const [selectedPlatform, setSelectedPlatform] = useState<HostingPlatform | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const { toast } = useToast();
  const { t } = useTranslation();

  const localized = t('hosting.platforms', { returnObjects: true }) as unknown as LocalizedPlatform[];

  const platforms: (HostingPlatform & { recommended: boolean })[] = platformMeta.map((meta, pi) => ({
    id: meta.id,
    name: meta.name,
    color: meta.color,
    enabled: true,
    recommended: meta.recommended,
    tagline: localized[pi]?.tagline ?? '',
    steps: meta.stepIcons.map((Icon, si) => {
      const s = localized[pi]?.steps?.[si];
      return {
        title: s?.title ?? '',
        description: s?.description ?? '',
        details: s?.details ?? [],
        command: meta.commands[si],
        link_url: meta.links[si],
        link_label: s?.linkLabel,
        icon: <Icon className="w-5 h-5" />,
      };
    }),
  }));

  const proFeatures = [t('hosting.proFeature1'), t('hosting.proFeature2'), t('hosting.proFeature3'), t('hosting.proFeature4')];

  const handleClose = () => {
    onOpenChange(false);
    setTimeout(() => {
      setSelectedPlatform(null);
      setCurrentStep(0);
    }, 300);
  };

  const handleCopyCommand = (command: string) => {
    navigator.clipboard.writeText(command);
    toast({ title: t('hosting.copiedTitle'), description: t('hosting.copiedDesc') });
  };

  const steps = selectedPlatform?.steps || [];
  const progress = selectedPlatform ? ((currentStep + 1) / steps.length) * 100 : 0;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        {!selectedPlatform ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl font-display flex items-center gap-2">
                <Rocket className="w-5 h-5 text-primary" />
                {t('hosting.title')}
              </DialogTitle>
              <DialogDescription>
                {templateTitle
                  ? t('hosting.chooseFor', { title: templateTitle })
                  : t('hosting.chooseGeneric')}
              </DialogDescription>
            </DialogHeader>

            <p className="mt-3 rounded-lg border border-accent/40 bg-accent/5 px-3 py-2 text-xs text-foreground">
              {t('hosting.freeNote')}
            </p>

            {platforms.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">{t('hosting.noPlatforms')}</p>
            ) : (
              <div className="grid gap-3 mt-4">
                {platforms.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPlatform(p)}
                    className="flex items-center gap-4 p-4 rounded-xl border border-border/50 hover:border-primary/50 hover:bg-muted/50 transition-all text-left group"
                  >
                    <div className={`w-10 h-10 rounded-lg ${p.color} flex items-center justify-center shrink-0`}>
                      <Globe className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 font-semibold text-foreground">
                        {p.name}
                        {p.recommended && (
                          <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-accent">
                            {t('hosting.recommended')}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">{p.tagline}</div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </button>
                ))}

                {/* Free Hosting Support via WhatsApp */}
                <div className="mt-2 p-4 rounded-xl border-2 border-accent/50 bg-accent/5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 bg-accent text-accent-foreground text-[10px] font-bold px-3 py-0.5 rounded-bl-lg">
                    {t('hosting.popular')}
                  </div>
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-accent text-accent-foreground flex items-center justify-center shrink-0">
                      <Crown className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-foreground">{t('hosting.proTitle')}</div>
                      <p className="text-xs text-muted-foreground mt-1">{t('hosting.proDesc')}</p>
                      <ul className="mt-2 space-y-1">
                        {proFeatures.map((f, i) => (
                          <li key={i} className="flex items-center gap-2 text-xs text-foreground">
                            <Check className="w-3 h-3 text-accent shrink-0" />
                            {f}
                          </li>
                        ))}
                      </ul>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-baseline gap-1">
                          <span className="text-2xl font-bold text-accent">{t('hosting.free')}</span>
                        </div>
                        <Button
                          size="sm"
                          variant="accent"
                          className="gap-1"
                          onClick={() => {
                            const message = encodeURIComponent(
                              templateTitle
                                ? t('hosting.waIntroWith', { title: templateTitle })
                                : t('hosting.waIntro'),
                            );
                            const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
                            handleClose();
                            setTimeout(() => {
                              const popup = window.open(url, "_blank", "noopener,noreferrer");
                              if (!popup) {
                                window.location.href = url;
                              }
                            }, 400);
                          }}
                        >
                          <MessageCircle className="w-4 h-4" />
                          {t('hosting.startWhatsapp')}
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
                <Link
                  to="/hosting"
                  onClick={handleClose}
                  className="mt-1 text-center text-xs font-semibold text-primary hover:underline"
                >
                  {t('hosting.fullGuide')}
                </Link>
              </div>
            )}
          </>
        ) : (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2 mb-1">
                <Badge className={selectedPlatform.color}>
                  {selectedPlatform.name}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {t('hosting.stepOf', { current: currentStep + 1, total: steps.length })}
                </span>
              </div>
              <Progress value={progress} className="h-1.5 mb-2" />
              <DialogTitle className="text-lg font-display flex items-center gap-2">
                {steps[currentStep].icon}
                {steps[currentStep].title}
              </DialogTitle>
              <DialogDescription>{steps[currentStep].description}</DialogDescription>
            </DialogHeader>

            <div className="mt-4 space-y-3">
              {steps[currentStep].details.map((detail, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-xs font-bold text-primary">{i + 1}</span>
                  </div>
                  <p className="text-sm text-foreground">{detail}</p>
                </div>
              ))}

              {steps[currentStep].command && (
                <div className="mt-4 bg-muted rounded-lg p-3 flex items-center gap-2">
                  <code className="text-xs text-foreground flex-1 font-mono break-all">
                    {steps[currentStep].command}
                  </code>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0 h-8 w-8"
                    onClick={() => handleCopyCommand(steps[currentStep].command!)}
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </Button>
                </div>
              )}

              {steps[currentStep].link_url && (
                <a href={steps[currentStep].link_url} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm" className="gap-2 mt-2">
                    <ExternalLink className="w-3.5 h-3.5" />
                    {steps[currentStep].link_label || t('hosting.openLink')}
                  </Button>
                </a>
              )}
            </div>

            <div className="flex items-center justify-between mt-6 pt-4 border-t border-border/50">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (currentStep === 0) setSelectedPlatform(null);
                  else setCurrentStep((s) => s - 1);
                }}
                className="gap-1"
              >
                <ArrowLeft className="w-4 h-4" />
                {currentStep === 0 ? t('hosting.back') : t('hosting.previous')}
              </Button>

              {currentStep < steps.length - 1 ? (
                <Button size="sm" onClick={() => setCurrentStep((s) => s + 1)} className="gap-1">
                  {t('hosting.next')} <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button size="sm" onClick={handleClose} className="gap-1">
                  <Check className="w-4 h-4" /> {t('hosting.done')}
                </Button>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default HostingWizard;
