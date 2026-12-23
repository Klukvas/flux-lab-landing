import { getTranslations } from "next-intl/server";
import { Container, SectionHeading, Reveal, RevealGroup, RevealItem } from "@/components/ui";

interface FAQProps {
  readonly items: readonly {
    readonly question: string;
    readonly answer: string;
  }[];
}

export async function FAQ({ items }: FAQProps) {
  const t = await getTranslations("services.faq");

  return (
    <section className="py-24">
      <Container>
        <Reveal>
          <SectionHeading eyebrow={`04 · ${t("eyebrow")}`} title={t("title")} />
        </Reveal>
        <RevealGroup className="mx-auto max-w-3xl space-y-4">
          {items.map(({ question, answer }) => (
            <RevealItem key={question}>
              <details
                className="group rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950"
              >
                <summary className="flex cursor-pointer select-none list-none items-center justify-between rounded-xl px-6 py-4 font-medium text-foreground transition-colors active:bg-gray-50 dark:active:bg-gray-900">
                  {question}
                  <span
                    aria-hidden="true"
                    className="ml-4 text-gray-400 transition-[rotate] duration-[450ms] ease-spring group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <div className="px-6 pb-4 text-gray-500 dark:text-gray-400">
                  {answer}
                </div>
              </details>
            </RevealItem>
          ))}
        </RevealGroup>
      </Container>
    </section>
  );
}
