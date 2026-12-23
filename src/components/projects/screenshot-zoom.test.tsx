import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";
import messages from "@/i18n/messages/en.json";
import { ScreenshotZoom } from "./screenshot-zoom";

function renderZoom(sizes?: string) {
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <ScreenshotZoom src="/preview.png" alt="Preview" sizes={sizes} />
    </NextIntlClientProvider>,
  );
  const dialog = screen.getByRole<HTMLDialogElement>("dialog", { hidden: true });
  dialog.showModal = () => {
    dialog.open = true;
  };
  return dialog;
}

describe("ScreenshotZoom", () => {
  it("mounts the viewport-sized image only while the dialog is open", () => {
    const dialog = renderZoom();
    expect(dialog.querySelector("img")).toBeNull();
    expect(screen.getByRole("img")).toHaveAttribute(
      "sizes",
      "(min-width: 1280px) 682px, (min-width: 1024px) calc(60vw - 86.4px), (min-width: 640px) calc(100vw - 100px), calc(100vw - 68px)",
    );

    fireEvent.click(screen.getByRole("button"));
    expect(dialog.querySelector("img")).toHaveAttribute("sizes", "100vw");
    dialog.open = false;
    fireEvent(dialog, new Event("close"));
    expect(dialog.querySelector("img")).toBeNull();
  });

  it("ignores a queued close event after a rapid Escape and reopen", () => {
    const dialog = renderZoom();
    const trigger = screen.getByRole("button");
    fireEvent.click(trigger);
    dialog.open = false;
    fireEvent.click(trigger);
    fireEvent(dialog, new Event("close"));

    expect(screen.getByRole("dialog", { name: "Preview" })).toBe(dialog);
    expect(within(dialog).getByRole("img")).toHaveAttribute("sizes", "100vw");
  });

  it("shows loading feedback until the full image decodes", async () => {
    const dialog = renderZoom();
    fireEvent.click(screen.getByRole("button"));
    const image = within(dialog).getByRole<HTMLImageElement>("img");
    let finishDecode!: () => void;
    const decoded = new Promise<void>((resolve) => {
      finishDecode = resolve;
    });
    image.decode = () => decoded;
    fireEvent.load(image);
    expect(screen.getByRole("status")).toHaveTextContent(messages.common.loading);

    await act(async () => finishDecode());
    expect(screen.queryByRole("status")).toBeNull();
    expect(image).toBeInTheDocument();
  });

  it("retries a failed request without dismissing the dialog or losing focus", async () => {
    const dialog = renderZoom();
    fireEvent.click(screen.getByRole("button"));
    const viewer = within(dialog);
    const failed = viewer.getByRole("img");
    fireEvent.error(failed);
    expect(viewer.getByRole("alert")).toHaveTextContent(messages.common.error);
    const retry = viewer.getByRole("button", { name: "Retry" });
    retry.focus();
    fireEvent.click(retry);

    expect(dialog.open).toBe(true);
    expect(viewer.getByRole("button")).toHaveFocus();
    expect(viewer.getByRole("status")).toBeVisible();
    const replacement = viewer.getByRole("img");
    expect(replacement).not.toBe(failed);
    await act(async () => {
      fireEvent.load(replacement);
    });
    expect(viewer.queryByRole("status")).toBeNull();
    expect(viewer.queryByRole("alert")).toBeNull();
  });

  it("keeps the same request open when a second Retry click lands on the loading overlay", async () => {
    const dialog = renderZoom();
    dialog.close = () => {
      dialog.open = false;
    };
    fireEvent.click(screen.getByRole("button"));
    const viewer = within(dialog);
    fireEvent.error(viewer.getByRole("img"));
    fireEvent.click(viewer.getByRole("button", { name: "Retry" }));
    const replacement = viewer.getByRole("img");
    fireEvent.click(viewer.getByRole("status"), { detail: 2 });

    expect(dialog.open).toBe(true);
    expect(viewer.getByRole("img")).toBe(replacement);
    await act(async () => {
      fireEvent.load(replacement);
    });
    expect(viewer.queryByRole("status")).toBeNull();
    fireEvent.click(replacement);
    expect(dialog.open).toBe(false);
  });

  it("keeps design thumbnails lazy with their own sizes", () => {
    renderZoom("33vw");
    expect(screen.getByRole("img")).toHaveAttribute("sizes", "33vw");
    expect(screen.getByRole("img")).toHaveAttribute("loading", "lazy");
  });
});
