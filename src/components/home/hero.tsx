import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { buttonStyles, Container } from "@/components/ui";
import { FOUNDED_YEAR, STATS } from "@/lib/constants";
import { formatEstimateUsd, getStartingEstimate } from "@/lib/estimate";
import { TrustMetrics, type TrustMetric } from "./trust-metrics";

interface HeroProps {
  readonly productCount: number;
}

export function Hero({ productCount }: HeroProps) {
  const t = useTranslations("home.hero");
  const sizes = useTranslations("services.estimator.sizes");
  const locale = useLocale();
  const { type, size, price } = getStartingEstimate();

  const trustMetrics: readonly TrustMetric[] = [
    { key: "users", value: STATS.users, label: t("trustUsers") },
    { key: "companies", value: STATS.companies, label: t("trustCompanies") },
    {
      key: "products",
      value: productCount,
      suffix: "",
      label: t("trustProducts", { count: productCount }),
    },
    { key: "since", value: FOUNDED_YEAR, isStatic: true, label: t("trustSince") },
  ];

  return (
    <section className="relative overflow-hidden py-9 sm:py-16 lg:py-20 [@media(min-width:1024px)_and_(max-height:820px)]:py-10">
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <p className="text-sm font-medium uppercase tracking-widest text-brand">
              {t("eyebrow")}
            </p>
            <h1 className="mt-4 text-balance text-3xl font-bold leading-tight text-foreground sm:text-5xl xl:text-6xl">
              {t.rich("title", {
                accent: (words) => <span className="gradient-text">{words}</span>,
              })}
            </h1>
            <p className="mt-5 text-base text-gray-600 sm:text-lg dark:text-gray-400">
              {t("subtitle")}
            </p>
            <p className="mt-3 font-semibold text-foreground sm:text-lg">
              {t("estimate", {
                size: sizes(`${size}.title`),
                type: t(`types.${type}`),
                price: formatEstimateUsd(price, locale),
              })}
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/services#estimate"
                className={buttonStyles({
                  size: "lg",
                  className: "dark:bg-brand-dark dark:hover:bg-brand-dim",
                })}
              >
                {t("cta")}
              </Link>
              <Link
                href="/projects"
                className={buttonStyles({
                  variant: "outline",
                  size: "lg",
                  className: "bg-background",
                })}
              >
                {t("secondaryCta")}
              </Link>
            </div>
          </div>
          <TrustMetrics metrics={trustMetrics} />
        </div>
      </Container>
      <div className="glow absolute inset-0 -z-10" />
    </section>
  );
}
