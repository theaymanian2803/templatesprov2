import { ArrowRight, Check, Crown, Layers, Sparkles } from "@/components/ui/icons";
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
  const { t } = useTranslation();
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
    <section id="pricing" className="relative overflow-hidden bg-[#FBFBFA] py-20 text-[#111111] md:py-24">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute left-[10%] top-10 h-72 w-72 rounded-full bg-[#F4C9B6]/35 blur-3xl" />
        <div className="absolute bottom-10 right-[8%] h-80 w-80 rounded-full bg-[#ef7a52]/10 blur-3xl" />
      </div>

      <div className="relative container mx-auto">
        <div className="mx-auto mb-10 max-w-2xl text-center md:mb-14">
          <h2 className="font-slab text-3xl font-bold leading-[1.05] tracking-tight text-[#111111] md:text-4xl lg:text-[2.75rem]">
            {t('pricingExtra.title')}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-[1.7] text-[#6f6a64] md:text-lg">
            {t('pricingExtra.subtitle')}
          </p>
        </div>

        <div className="mx-auto grid max-w-5xl grid-cols-1 items-stretch gap-6 md:grid-cols-2 md:gap-7">
          <div className="relative flex flex-col rounded-[1.75rem] border border-[#ECE5DD] bg-white/85 p-6 shadow-[0_4px_16px_-8px_rgba(55,38,26,0.12),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-[#c4471f]/25 hover:shadow-[0_6px_20px_-10px_rgba(55,38,26,0.16)] sm:p-8">
            <div className="mb-6">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-[#f0e6de] bg-gradient-to-br from-white to-[#fbf4ee] text-[#b83d18]">
                <Layers className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-slab text-2xl font-bold tracking-tight text-[#111111]">
                {t('pricingExtra.individualTitle')}
              </h3>
              <p className="mt-1.5 text-sm text-[#6f6a64]">{t('pricingExtra.individualDesc')}</p>
            </div>

            <div className="mb-6">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="font-slab text-4xl font-bold leading-none tracking-tight text-[#e85a2d]">
                  {t('pricing.free')}
                </span>
                <span className="font-slab text-2xl font-bold leading-none tracking-tight text-[#111111]">
                  {t('pricing.andUp')}
                </span>
              </div>
              <p className="mt-2 text-sm text-[#6f6a64]">{t('pricing.upTo', { max: formatPrice(maxPrice) })}</p>
            </div>

            <div className="mb-6 h-px bg-gradient-to-r from-[#ECE5DD] via-[#ECE5DD] to-transparent" />

            <ul className="mb-8 flex flex-col gap-3.5">
              {indFeatures.map((f, i) => (
                <li key={i} className="flex items-center gap-3 text-sm text-[#2F3437]">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#f6d3c2] bg-[#fff2ea] text-[#b83d18]">
                    <Check className="h-3 w-3" weight="bold" />
                  </span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => navigate(indCtaLink)}
              className="btn-brand-outline group mt-auto inline-flex min-h-[3rem] w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c4471f]/45 focus-visible:ring-offset-2"
            >
              {t('pricingExtra.individualCta')}
              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
            </button>
          </div>

          <div className="relative flex flex-col rounded-[1.75rem] border border-[#f4b59b]/70 bg-gradient-to-br from-white/85 via-white/75 to-[#fff4ed]/85 p-6 shadow-[0_6px_20px_-10px_rgba(55,38,26,0.16),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_24px_-12px_rgba(55,38,26,0.18)] sm:p-8 md:-translate-y-2 md:hover:-translate-y-3">
            <div aria-hidden className="pointer-events-none absolute -right-10 -top-12 h-48 w-48 rounded-full bg-[#ef7a52]/15 blur-2xl" />

            <div className="relative mb-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#c4471f] to-[#a93410] px-3.5 py-1.5 text-xs font-semibold text-white">
                  <Crown className="h-3.5 w-3.5" />
                  {t('pricingExtra.bestValue')}
                </span>
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-white/80 bg-white/70 text-[#b83d18]">
                  <Sparkles className="h-5 w-5" />
                </span>
              </div>
              <h3 className="mt-4 font-slab text-2xl font-bold tracking-tight text-[#111111]">
                {t('pricingExtra.allAccessTitle')}
              </h3>
              <p className="mt-1.5 text-sm text-[#6f6a64]">{t('pricingExtra.allAccessDesc')}</p>
            </div>

            <div className="relative mb-6">
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span className="font-slab text-5xl font-bold leading-none tracking-tight text-[#111111]">
                  {formatPrice(aaPrice)}
                </span>
                <span className="text-sm text-[#6f6a64]">{t('pricingExtra.oneTime')}</span>
              </div>
            </div>

            <div className="relative mb-6 h-px bg-gradient-to-r from-[#edb79e]/60 via-[#e85a2d]/15 to-transparent" />

            <ul className="relative mb-8 flex flex-col gap-3.5">
              {aaFeatures.map((f, i) => (
                <li key={i} className="flex items-center gap-3 text-sm font-medium text-[#2F3437]">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#f6d3c2] bg-[#fff2ea] text-[#b83d18]">
                    <Check className="h-3 w-3" weight="bold" />
                  </span>
                  <span>{f}</span>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={handleBuyAllAccess}
              className="btn-brand group relative mt-auto inline-flex min-h-[3.25rem] w-full items-center justify-center gap-2.5 overflow-hidden rounded-2xl px-5 py-3.5 text-sm font-semibold hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c4471f]/50 focus-visible:ring-offset-2 sm:text-base"
            >
              <span className="relative">{t('pricingExtra.allAccessCta', { price: aaPrice })}</span>
              <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-white/15 transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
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
