import Image from "next/image";
import { cn } from "@/lib/utils";

interface ThemedImageProps {
  readonly src: string;
  /** The dark-theme variant. Without it, `src` is shown in both themes. */
  readonly srcDark?: string;
  readonly alt: string;
  readonly className?: string;
  readonly sizes?: string;
  /** Only a single, theme-independent source is safe to preload. */
  readonly preload?: boolean;
}

/**
 * Shows the screenshot that matches the active theme. Both variants are in the markup and
 * CSS hides one, so the right one is visible from first paint with no hydration flicker;
 * native lazy loading lets the browser skip the display:none variant.
 */
export function ThemedImage({
  src,
  srcDark,
  alt,
  className,
  sizes,
  preload,
}: ThemedImageProps) {
  if (!srcDark) {
    return (
      <Image
        src={src}
        alt={alt}
        fill
        className={className}
        sizes={sizes}
        preload={preload}
      />
    );
  }

  return (
    <>
      <Image
        src={src}
        alt={alt}
        fill
        className={cn(className, "dark:hidden")}
        loading="lazy"
        sizes={sizes}
      />
      <Image
        src={srcDark}
        alt={alt}
        fill
        className={cn(className, "hidden dark:block")}
        sizes={sizes}
        loading="lazy"
      />
    </>
  );
}
