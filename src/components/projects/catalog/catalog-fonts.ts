import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/500.css";
import styles from "./catalog-fonts.module.css";

/*
 * Each product card is set in its product's own typeface, so these load only where the
 * catalog renders. FluxRadar uses the system Helvetica stack, as the product itself does.
 * The fonts are self-hosted: Google Fonts sometimes serves URLs next/font cannot parse
 * (vercel/next.js#99114), which fails the production build.
 */
export const catalogFontVariables = styles.fonts;
