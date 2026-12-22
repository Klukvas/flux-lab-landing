"use client";

import { useState } from "react";
import { useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import { buttonStyles } from "@/components/ui/button";
import {
  AUTOFLOW_PRICES, DEFAULT_AUTOFLOW_SELECTION, autoFlowParams, autoFlowQuote,
  autoFlowSharePath, parseAutoFlowSelection, type AutoFlowSelection,
} from "@/lib/autoflow-pricing";
import { getPricingCopy } from "./copy";
import styles from "./pricing.module.css";

export function AutoFlowPricing() {
  const locale = useLocale();
  const params = useSearchParams();
  const selection = parseAutoFlowSelection(params) ?? DEFAULT_AUTOFLOW_SELECTION;
  const copy = getPricingCopy(locale);
  const quote = autoFlowQuote(selection);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  const shareUrl = `https://flux-lab.dev${autoFlowSharePath(locale, selection)}`;
  const money = (amount: number) => new Intl.NumberFormat(locale === "en" ? "en-US" : "uk-UA").format(amount);

  function updateSelection(next: AutoFlowSelection) {
    const query = autoFlowParams(next);
    window.history.replaceState(null, "", `${window.location.pathname}?${query}${window.location.hash}`);
    setCopyStatus("idle");
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  }

  return (
    <div className={styles.layout}>
          <div>
            <div className={styles.included}>
              <h3>{copy.included}</h3>
              <ul>{copy.includes.map((item) => <li key={item}><span aria-hidden="true">✓</span>{item}</li>)}</ul>
            </div>
            <fieldset className={styles.fieldset}>
              <legend>{copy.plan}</legend>
              {(["launch", "subscription"] as const).map((plan) => (
                <label key={plan} className={styles.choice}>
                  <input type="radio" name="autoflow-plan" value={plan} checked={selection.plan === plan} onChange={() => updateSelection({ ...selection, plan })} />
                  <span className={styles.choiceContent}>
                    <span className={styles.choiceHeading}><strong>{copy[plan]}</strong><span>{plan === "launch" ? `$${AUTOFLOW_PRICES.launchUsd}` : `$${AUTOFLOW_PRICES.subscriptionUsd}`} <small>/{plan === "launch" ? copy.once : copy.month}</small></span></span>
                    <span className={styles.description}>{plan === "launch" ? copy.launchDescription : copy.subscriptionDescription}</span>
                  </span>
                </label>
              ))}
              <p className={styles.note}>{copy.promo}</p>
            </fieldset>
            <fieldset className={styles.fieldset}>
              <legend>{copy.options}</legend>
              <label className={styles.choice}>
                <input type="checkbox" checked={selection.design === "custom"} onChange={(event) => updateSelection({ ...selection, design: event.target.checked ? "custom" : "ready" })} />
                <span className={styles.choiceContent}>
                  <span className={styles.choiceHeading}><strong>{copy.design}</strong><span>≈ {money(AUTOFLOW_PRICES.customDesignUah)} UAH</span></span>
                  <span className={styles.description}>{copy.designDescription}</span>
                </span>
              </label>
              <label className={styles.choice}>
                <input type="checkbox" checked={selection.crm === "1"} onChange={(event) => updateSelection({ ...selection, crm: event.target.checked ? "1" : "0" })} />
                <span className={styles.choiceContent}>
                  <span className={styles.choiceHeading}><strong>{copy.crm}</strong><span>{copy.request}</span></span>
                  <span className={styles.description}>{copy.crmDescription}</span>
                </span>
              </label>
            </fieldset>
          </div>
          <div className={styles.summary}>
            <h3>{copy.summary}</h3>
            <div aria-live="polite" aria-atomic="true" className={styles.quote}>
              <h4>{copy.upfront}</h4>
              <dl>
                <div><dt>{quote.prepaidUsd ? copy.prepaid : copy.launchCost}</dt><dd>${money(quote.prepaidUsd || quote.launchUsd)}</dd></div>
                {quote.designUah > 0 ? <div><dt>{copy.custom}</dt><dd>≈ {money(quote.designUah)} UAH</dd></div> : <div><dt>{copy.includedDesign}</dt><dd>✓</dd></div>}
              </dl>
              <h4>{copy.recurring}</h4>
              <dl><div><dt>{quote.monthlyUsd ? copy.subscriptionCost : copy.hosting}</dt><dd>{quote.monthlyUsd ? `$${quote.monthlyUsd}` : `${money(quote.monthlyUah)} UAH`} /{copy.month}</dd></div></dl>
              <p className={styles.note}>{quote.monthlyUsd ? copy.then : copy.firstMonth}</p>
              {quote.needsCrmQuote && <p className={styles.notice}>{copy.crmExcluded}</p>}
            </div>
            <p className={styles.note}>{copy.conditions}</p>
            {selection.plan === "subscription" && <p className={styles.note}>{copy.ownership}</p>}
            <a className={buttonStyles({ size: "md", className: styles.action })} href={`/${locale}/contact?${autoFlowParams(selection)}`}>{copy.contact} <span aria-hidden="true">↗</span></a>
            <button type="button" className={buttonStyles({ variant: "outline", className: styles.action })} onClick={copyLink}>{copy.share}</button>
            <p role="status" className={styles.copyStatus}>{copyStatus === "copied" ? copy.copied : copyStatus === "failed" ? copy.copyFailed : ""}</p>
            {copyStatus === "failed" && <label className={styles.fallback}>{copy.shareLabel}<input readOnly value={shareUrl} onFocus={(event) => event.target.select()} /></label>}
            <button type="button" className={styles.reset} onClick={() => updateSelection(DEFAULT_AUTOFLOW_SELECTION)}>{copy.reset}</button>
          </div>
    </div>
  );
}
