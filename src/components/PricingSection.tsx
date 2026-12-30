import { ArrowRight, Check, Crown, Layers, Sparkles } from "@/components/ui/icons";
import { BotanicalCorner } from "@/components/botanical/Botanical";
import { useCart } from "@/contexts/CartContext";
import { useNavigate } from "@/lib/router";
import { ALL_ACCESS_PRICE } from "@/hooks/useAllAccessPass";
import { getCatalogPriceRange } from "@/server/functions/templates";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { formatPrice } from "@/lib/format";

const useCatalogPriceRange = () => {
  return useQuery({
    queryKey: ["catalog-price-range"],
    queryFn: async () => getCatalogPriceRange(),
    staleTime: 60_000,
  });
};

const PricingSection = () => {
  const { setAllAccess } = useCart();
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { data: priceRange } = useCatalogPriceRange();

  const indFeatures = [t('pricingExtra.indFeature1'), t('pricingExtra.indFeature2'), t('pricingExtra.indFeature3'), t('pricingExtra.indFeature4'), t('pricingExtra.indFeature5')];
  const aaFeatures = [t('pricingExtra.aaFeature1'), t('pricingExtra.aaFeature2'), t('pricingExtra.aaFeature3'), t('pricingExtra.aaFeature4'), t('pricingExtra.aaFeature5'), t('pricingExtra.aaFeature6')];
  const indCtaLink = "/templates";
  const aaPrice = ALL_ACCESS_PRICE;

  const maxPrice = priceRange?.max != null ? Math.floor(priceRange.max) : 79;

  const handleBuyAllAccess = () => {
    setAllAccess(true);
    navigate("/checkout");
  };

  return (
    <section id="pricing" className="relative overflow-hidden bg-[#FAFCF5] py-20 text-[#10140C] md:py-24">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute left-[10%] top-10 h-72 w-72 rounded-full bg-[#D1FE17]/25 blur-3xl" />
        <div className="absolute bottom-10 right-[8%] h-80 w-80 rounded-full bg-[#A0C213]/15 blur-3xl" />
      </div>

      {/* Corner plants */}
      <BotanicalCorner
        art="sprig"
        position="top-left"
        className="pointer-events-none hidden w-[170px] opacity-60 lg:block"
      />
      <BotanicalCorner
        art="cluster"
        position="bottom-right"
        className="pointer-events-none hidden w-[230px] opacity-55 lg:block"
      />

      <div className="relative z-10 container mx-auto">
        <div className="mx-auto mb-10 max-w-2xl text-center md:mb-14">
          <h2 className="font-slab text-3xl font-bold leading-[1.05] tracking-tight text-[#10140C] md:text-4xl lg:text-[2.75rem]">
            {t('pricingExtra.title')}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-[1.7] text-[#5F6657] md:text-lg">
            {t('pricingExtra.subtitle')}
          </p>
        </div>

        <div className="mx-auto grid max-w-5xl grid-cols-1 items-stretch gap-6 md:grid-cols-2 md:gap-7">
          <div className="relative flex flex-col rounded-[1.75rem] border border-[#E1E8D5] bg-white/85 p-6 shadow-[0_4px_16px_-8px_rgba(30,42,20,0.12),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-[#A0C213] hover:shadow-[0_6px_20px_-10px_rgba(30,42,20,0.16)] sm:p-8">
            <div className="mb-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[#DDE7CB] bg-gradient-to-br from-white to-[#F5FFDD] text-[#2F4A0D]">
                <Layers className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-slab text-2xl font-bold tracking-tight text-[#10140C]">
                {t('pricingExtra.individualTitle')}
              </h3>
              <p className="mt-1.5 text-sm text-[#5F6657]">{t('pricingExtra.individualDesc')}</p>
            </div>

            <div className="mb-6">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="font-slab text-4xl font-bold leading-none tracking-tight text-[#3F6212]">
                  {t('pricing.free')}
                </span>
                <span className="font-slab text-2xl font-bold leading-none tracking-tight text-[#10140C]">
                  {t('pricing.andUp')}
                </span>
              </div>
              <p className="mt-2 text-sm text-[#5F6657]">{t('pricing.upTo', { max: formatPrice(maxPrice, { locale: i18n.language }) })}</p>
            </div>

            <div className="mb-6 h-px bg-gradient-to-r from-[#E1E8D5] via-[#E1E8D5] to-transparent" />

            <ul className="mb-8 flex flex-col gap-3.5">
              {indFeatures.map((f, i) => (
                <li key={i} className="flex items-center gap-3 text-sm text-[#262D20]">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#BFD65A] bg-[#F1FFCD] text-[#2F4A0D]">
                    <Check className="h-3 w-3" weight="bold" />
                  </span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => navigate(indCtaLink)}
              className="btn-brand-outline group mt-auto inline-flex min-h-[3rem] w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/60 focus-visible:ring-offset-2"
            >
              {t('pricingExtra.individualCta')}
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
            </button>
          </div>

          <div className="relative flex flex-col rounded-[1.75rem] border border-[#C7E06A] bg-gradient-to-br from-white/90 via-white/80 to-[#F6FFE0]/90 p-6 shadow-[0_6px_20px_-10px_rgba(30,42,20,0.16),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_24px_-12px_rgba(30,42,20,0.18)] sm:p-8 md:-translate-y-2 md:hover:-translate-y-3">
            <div aria-hidden className="pointer-events-none absolute -right-10 -top-12 h-48 w-48 rounded-full bg-[#D1FE17]/25 blur-2xl" />

            <div className="relative mb-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#9DC112]/60 bg-gradient-to-b from-[#D1FE17] to-[#A0C213] px-3.5 py-1.5 text-xs font-semibold text-[#0f140b]">
                  <Crown className="h-3.5 w-3.5" />
                  {t('pricingExtra.bestValue')}
                </span>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-white/80 bg-white/80 text-[#2F4A0D]">
                  <Sparkles className="h-5 w-5" />
                </span>
              </div>
              <h3 className="mt-4 font-slab text-2xl font-bold tracking-tight text-[#10140C]">
                {t('pricingExtra.allAccessTitle')}
              </h3>
              <p className="mt-1.5 text-sm text-[#5F6657]">{t('pricingExtra.allAccessDesc')}</p>
            </div>

            <div className="relative mb-6">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="font-slab text-5xl font-bold leading-none tracking-tight text-[#10140C]">
                  {formatPrice(aaPrice, { locale: i18n.language })}
                </span>
                <span className="text-sm text-[#5F6657]">{t('pricingExtra.oneTime')}</span>
              </div>
            </div>

            <div className="relative mb-6 h-px bg-gradient-to-r from-[#B7D65A]/70 via-[#A0C213]/30 to-transparent" />

            <ul className="relative mb-8 flex flex-col gap-3.5">
              {aaFeatures.map((f, i) => (
                <li key={i} className="flex items-center gap-3 text-sm font-medium text-[#262D20]">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#BFD65A] bg-[#F1FFCD] text-[#2F4A0D]">
                    <Check className="h-3 w-3" weight="bold" />
                  </span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={handleBuyAllAccess}
              className="btn-brand group relative mt-auto inline-flex min-h-[3.25rem] w-full items-center justify-center gap-2.5 overflow-hidden rounded-2xl px-5 py-3.5 text-sm font-semibold hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7FA600]/60 focus-visible:ring-offset-2 sm:text-base"
            >
              <span className="relative">{t('pricingExtra.allAccessCta', { price: formatPrice(aaPrice, { locale: i18n.language }) })}</span>
              <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-[#0f140b]/10 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
                <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
