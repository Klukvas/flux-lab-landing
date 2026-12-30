"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Button, Input, Textarea } from "@/components/ui";
import { FormSuccess } from "@/components/ui/form-success";
import {
  applicationFormSchema,
  MAX_FILE_SIZE,
  validateResumeFile,
  type ApplicationFormData,
} from "@/lib/validation";
import { trackFormSubmitted } from "@/lib/analytics";
import { withTrafficSource } from "@/lib/traffic-source-client";

type FormStatus = "idle" | "sending" | "success" | "error";

interface ApplicationFormProps {
  /** Prefills the position field when the form sits on a posting's page. */
  readonly defaultPosition?: string;
}

export function ApplicationForm({ defaultPosition }: ApplicationFormProps) {
  const t = useTranslations("careers.form");
  const [status, setStatus] = useState<FormStatus>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  // Seconds from seeing the form to sending it travel with the application:
  // a cover letter "written" in three seconds points at an auto-apply script.
  const openedAt = useRef(Date.now());
  const resumeTooLarge = t("resumeTooLarge", {
    size: MAX_FILE_SIZE / (1024 * 1024),
  });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const textData = {
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      position: formData.get("position") as string,
      message: formData.get("message") as string,
    } satisfies ApplicationFormData;

    const fieldErrors: Record<string, string> = {};

    const result = applicationFormSchema.safeParse(textData);
    if (!result.success) {
      for (const issue of result.error.issues) {
        const path = issue.path[0];
        if (typeof path === "string") {
          fieldErrors[path] = issue.message;
        }
      }
    }

    const file = formData.get("resume") as File | null;
    if (!file || file.size === 0) {
      fieldErrors.resume = t("resumeRequired");
    } else if (file.size > MAX_FILE_SIZE) {
      fieldErrors.resume = resumeTooLarge;
    } else {
      const fileValidation = validateResumeFile(file);
      if (!fileValidation.valid) {
        fieldErrors.resume = fileValidation.error;
      }
    }

    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }

    setErrors({});
    setStatus("sending");

    try {
      const response = await fetch("/api/application", {
        method: "POST",
        body: withTrafficSource(formData, {
          secondsOnForm: Math.round((Date.now() - openedAt.current) / 1000),
        }),
      });

      // nginx rejects an oversized body before the app sees it; keep the
      // form and the applicant's input so they can pick a smaller file.
      if (response.status === 413) {
        setErrors({ resume: resumeTooLarge });
        setStatus("idle");
        return;
      }

      if (!response.ok) {
        throw new Error("Request failed");
      }

      setStatus("success");
      trackFormSubmitted("application");
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return <FormSuccess message={t("success")} isBare />;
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
        id="position"
        name="position"
        label={t("position")}
        defaultValue={defaultPosition}
        error={errors.position}
        required
      />
      <div className="space-y-1">
        <label
          htmlFor="resume"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          {t("resume")}
        </label>
        <input
          id="resume"
          name="resume"
          type="file"
          accept=".pdf,.doc,.docx"
          required
          aria-invalid={errors.resume ? true : undefined}
          aria-describedby={errors.resume ? "resume-error" : undefined}
          className="block w-full rounded-md border border-border-input bg-white px-3 py-2 text-sm text-gray-900 file:mr-3 file:rounded-md file:border-0 file:bg-brand file:px-3 file:py-1 file:text-sm file:font-medium file:text-white hover:file:bg-brand-dark dark:bg-gray-950 dark:text-gray-100"
        />
        {errors.resume && (
          <p id="resume-error" role="alert" className="text-sm text-error">
            {errors.resume}
          </p>
        )}
      </div>
      <Textarea
        id="message"
        name="message"
        label={t("message")}
        rows={4}
        error={errors.message}
        required
      />
      {/* Unticked and optional on purpose: consent to marketing emails must
          be an active choice and cannot be a condition of applying. */}
      <label className="flex items-start gap-2 pt-2 text-sm text-gray-700 dark:text-gray-300">
        <input
          type="checkbox"
          name="marketingConsent"
          value="yes"
          className="mt-0.5 size-4 shrink-0 accent-brand"
        />
        <span>{t("marketingConsent")}</span>
      </label>
      {status === "error" && (
        <p className="text-sm text-error">{t("error")}</p>
      )}
      <Button type="submit" disabled={status === "sending"}>
        {status === "sending" ? t("sending") : t("submit")}
      </Button>
    </form>
  );
}
