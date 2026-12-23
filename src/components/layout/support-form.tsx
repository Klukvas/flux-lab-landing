"use client";

import { useTranslations } from "next-intl";
import { Input, Textarea } from "@/components/ui";
import { FormSuccess } from "@/components/ui/form-success";

export type SupportFormStatus = "idle" | "sending" | "success" | "error";

interface SupportFormProps {
  readonly status: SupportFormStatus;
  readonly errors: Readonly<Record<string, string>>;
  readonly onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}

export function SupportForm({ status, errors, onSubmit }: SupportFormProps) {
  const t = useTranslations("support");

  if (status === "success") {
    return <FormSuccess message={t("success")} size="sm" isBare />;
  }

  return (
    // The browser's own required/email bubbles are untranslated and would pre-empt the
    // localized schema messages, so validation is left to the submit handler.
    <form noValidate onSubmit={onSubmit} className="space-y-3">
      {/* The widget renders on every page, including /contact, whose fields already use the
          bare names as ids, so these carry a prefix to stay unique. */}
      <Input
        id="support-email"
        name="email"
        type="email"
        autoComplete="email"
        label={t("email")}
        error={errors.email}
        required
        className="text-sm"
      />
      <Input
        id="support-subject"
        name="subject"
        label={t("subject")}
        error={errors.subject}
        required
        className="text-sm"
      />
      <Textarea
        id="support-message"
        name="message"
        label={t("message")}
        placeholder={t("messageHint")}
        error={errors.message}
        rows={3}
        required
        className="text-sm"
      />
      {status === "error" && (
        <p role="alert" className="text-xs text-error">
          {t("error")}
        </p>
      )}
      <button
        type="submit"
        disabled={status === "sending"}
        className="pressable w-full rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-50"
      >
        {status === "sending" ? t("sending") : t("submit")}
      </button>
    </form>
  );
}
