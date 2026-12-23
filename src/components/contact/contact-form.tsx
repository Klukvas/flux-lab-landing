"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Button, Input, Textarea } from "@/components/ui";
import { FormSuccess } from "@/components/ui/form-success";
import { contactFormSchema, type ContactFormData } from "@/lib/validation";
import { trackFormSubmitted } from "@/lib/analytics";

type FormStatus = "idle" | "sending" | "success" | "error";

const errorClassName = "text-sm text-red-700 dark:text-error";

interface ContactFormProps {
  /** Starting text, e.g. from the services estimator; the visitor can still edit it. */
  readonly defaultSubject?: string;
  readonly defaultMessage?: string;
}

export function ContactForm({ defaultSubject, defaultMessage }: ContactFormProps = {}) {
  const t = useTranslations("contact.form");
  const formRef = useRef<HTMLFormElement>(null);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [errors]);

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
        if (typeof path !== "string") continue;
        if (issue.code === "too_big") {
          fieldErrors[path] = t("validation.tooLong", { limit: Number(issue.maximum) });
        } else if (issue.code === "too_small") {
          fieldErrors[path] = t("validation.tooShort", { limit: Number(issue.minimum) });
        } else {
          fieldErrors[path] = t(path === "email" ? "validation.email" : "validation.invalid");
        }
      }
      setStatus("idle");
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
    <form ref={formRef} noValidate onSubmit={handleSubmit} className="space-y-4">
      {(["name", "email", "subject", "message"] as const).map((name) => {
        const error = errors[name];
        const errorId = `${name}-error`;
        const fieldProps = {
          id: name,
          name,
          label: t(name),
          required: true,
          "aria-invalid": Boolean(error),
          "aria-describedby": error ? errorId : undefined,
          className: error
            ? "border-red-500 focus:border-red-500 focus:ring-red-500 dark:border-red-500"
            : undefined,
        };

        return (
          <div key={name} className="space-y-1">
            {name === "message" ? (
              <Textarea
                {...fieldProps}
                rows={defaultMessage ? 10 : 5}
                defaultValue={defaultMessage}
              />
            ) : (
              <Input
                {...fieldProps}
                type={name === "email" ? "email" : "text"}
                defaultValue={name === "subject" ? defaultSubject : undefined}
              />
            )}
            {error && <p id={errorId} className={errorClassName}>{error}</p>}
          </div>
        );
      })}
      {status === "error" && (
        <p role="alert" className={errorClassName}>{t("error")}</p>
      )}
      <Button
        type="submit"
        disabled={status === "sending"}
        className="dark:bg-brand-dark dark:hover:bg-brand-dim"
      >
        {status === "sending" ? t("sending") : t("submit")}
      </Button>
    </form>
  );
}
