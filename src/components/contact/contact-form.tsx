"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button, Input, Textarea } from "@/components/ui";
import { FormSuccess } from "@/components/ui/form-success";
import { contactFormSchema, type ContactFormData } from "@/lib/validation";
import { trackFormSubmitted } from "@/lib/analytics";

type FormStatus = "idle" | "sending" | "success" | "error";

interface ContactFormProps {
  /** Starting text, e.g. from the services estimator; the visitor can still edit it. */
  readonly defaultSubject?: string;
  readonly defaultMessage?: string;
}

export function ContactForm({ defaultSubject, defaultMessage }: ContactFormProps = {}) {
  const t = useTranslations("contact.form");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(
      formData.entries(),
    ) as unknown as ContactFormData;

    const result = contactFormSchema.safeParse(data);
    if (!result.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const path = issue.path[0];
        if (typeof path === "string") {
          fieldErrors[path] = issue.message;
        }
      }
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setStatus("sending");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.data),
      });

      if (!response.ok) {
        throw new Error("Request failed");
      }

      setStatus("success");
      trackFormSubmitted("contact");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <FormSuccess message={t("success")} />
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        id="name"
        name="name"
        label={t("name")}
        error={errors.name}
        required
      />
      <Input
        id="email"
        name="email"
        type="email"
        label={t("email")}
        error={errors.email}
        required
      />
      <Input
        id="subject"
        name="subject"
        label={t("subject")}
        defaultValue={defaultSubject}
        error={errors.subject}
        required
      />
      <Textarea
        id="message"
        name="message"
        label={t("message")}
        rows={defaultMessage ? 10 : 5}
        defaultValue={defaultMessage}
        error={errors.message}
        required
      />
      {status === "error" && (
        <p className="text-sm text-red-500">{t("error")}</p>
      )}
      <Button type="submit" disabled={status === "sending"}>
        {status === "sending" ? t("sending") : t("submit")}
      </Button>
    </form>
  );
}
