import { isLocale } from "@/i18n/config";
import type { ProjectScreenshot } from "@/types";

export function localizeScreenshot(
  { srcByLocale, ...screenshot }: ProjectScreenshot,
  locale: string,
) {
  const src = isLocale(locale) ? srcByLocale?.[locale] : undefined;
  return { ...screenshot, src: src ?? screenshot.src };
}
