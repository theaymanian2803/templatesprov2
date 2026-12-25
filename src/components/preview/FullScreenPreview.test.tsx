import { fireEvent, render, screen, within } from "@testing-library/react";
import { act } from "react";
import { describe, expect, it, vi, afterEach } from "vitest";
import "@/i18n";
import enComponents from "@/i18n/locales/en.components";
import frComponents from "@/i18n/locales/fr.components";
import arComponents from "@/i18n/locales/ar.components";
import FullScreenPreview from "./FullScreenPreview";

const snapshot = {
  avif: { w720: 'https://cdn.test/snap-720.avif', w1440: 'https://cdn.test/snap-1440.avif' },
  webp: { w720: 'https://cdn.test/snap-720.webp', w1440: 'https://cdn.test/snap-1440.webp' },
  width: 1440,
  height: 900,
};

const renderPreview = (onClose = vi.fn(), mode: "desktop" | "phone" = "desktop") =>
  render(
    <FullScreenPreview
      url="https://example.com"
      title="My Template"
      open
      mode={mode}
      onClose={onClose}
    />,
  );

describe("FullScreenPreview", () => {
  afterEach(() => {
    vi.useRealTimers();
    document.body.style.overflow = "";
  });

  it("groups the new-tab and close controls together in a single dock", () => {
    renderPreview();

    const dock = screen.getByRole("group", { name: "Contrôles de l'aperçu" });
    expect(dock).toBeInTheDocument();
    expect(
      within(dock).getByRole("link", { name: "Ouvrir dans un nouvel onglet" }),
    ).toBeInTheDocument();
    expect(
      within(dock).getByRole("button", { name: "Fermer l'aperçu" }),
    ).toBeInTheDocument();
  });

  it("hides the dock and leaves a restore pill when the hide control is clicked", () => {
    renderPreview();

    fireEvent.click(screen.getByRole("button", { name: "Masquer les contrôles" }));

    expect(screen.queryByRole("group", { name: "Contrôles de l'aperçu" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Afficher les contrôles" })).toBeInTheDocument();
  });

  it("restores the dock from the restore pill", () => {
    renderPreview();

    fireEvent.click(screen.getByRole("button", { name: "Masquer les contrôles" }));
    fireEvent.click(screen.getByRole("button", { name: "Afficher les contrôles" }));

    expect(screen.getByRole("group", { name: "Contrôles de l'aperçu" })).toBeInTheDocument();
  });

  it("closes the preview when the close button is clicked", () => {
    const onClose = vi.fn();
    renderPreview(onClose);

    fireEvent.click(screen.getByRole("button", { name: "Fermer l'aperçu" }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("shows a discovery flash on the dock while the controls are visible", () => {
    renderPreview();

    expect(screen.getByTestId("dock-ping")).toBeInTheDocument();
  });

  it("hides the discovery flash when the controls are hidden", () => {
    renderPreview();

    fireEvent.click(screen.getByRole("button", { name: "Masquer les contrôles" }));

    expect(screen.queryByTestId("dock-ping")).not.toBeInTheDocument();
  });

  it("closes the preview on Escape", () => {
    const onClose = vi.fn();
    renderPreview(onClose);

    fireEvent.keyDown(window, { key: "Escape" });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("prewarms the live iframe hidden and reuses the same frame when opened", () => {
    const props = {
      url: "https://example.com",
      title: "My Template",
      snapshot,
      onClose: vi.fn(),
    };
    const { rerender } = render(<FullScreenPreview {...props} open={false} warm />);

    const layer = screen.getByTestId("live-preview-layer");
    expect(layer).toHaveStyle({ opacity: "0", zIndex: "-1" });
    const iframe = screen.getByTitle(/My Template/);
    fireEvent.load(iframe);

    rerender(<FullScreenPreview {...props} open mode="desktop" warm />);

    expect(screen.getByTestId("live-preview-layer")).toBe(layer);
    expect(screen.getByTitle(/My Template/)).toBe(iframe);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("keeps the snapshot visible until the iframe finishes loading", () => {
    render(
      <FullScreenPreview
        url="https://example.com"
        title="My Template"
        open
        snapshot={snapshot}
        onClose={vi.fn()}
      />,
    );

    const iframe = screen.getByTitle(/My Template/);
    expect(iframe).toHaveStyle({ opacity: "0" });
    expect(
      screen.getByTestId("live-preview-layer").querySelector("picture img"),
    ).toBeInTheDocument();

    fireEvent.load(iframe);

    expect(iframe).toHaveStyle({ opacity: "1" });
  });

  it("reuses the same iframe when switching from desktop to phone", () => {
    const props = {
      url: "https://example.com",
      title: "My Template",
      onClose: vi.fn(),
    };
    const { rerender } = render(
      <FullScreenPreview {...props} open mode="desktop" warm />,
    );
    const iframe = screen.getByTitle(/My Template/);
    fireEvent.load(iframe);

    rerender(<FullScreenPreview {...props} open mode="phone" warm />);

    const phoneIframe = screen.getByTitle(/Aperçu mobile/);
    expect(phoneIframe).toBe(iframe);
    expect(phoneIframe).toHaveStyle({ width: "390px", height: "844px" });
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("keeps focus on the live iframe instead of pulling it back to Close", () => {
    renderPreview();

    const iframe = screen.getByTitle(/My Template/);
    iframe.focus();
    fireEvent.focusIn(iframe);

    expect(iframe).toHaveFocus();
  });

  it("moves focus to the restore button when controls are hidden and back when shown", () => {
    renderPreview();

    fireEvent.click(screen.getByRole("button", { name: "Masquer les contrôles" }));
    expect(screen.getByRole("button", { name: "Afficher les contrôles" })).toHaveFocus();

    fireEvent.click(screen.getByRole("button", { name: "Afficher les contrôles" }));
    expect(screen.getByRole("button", { name: "Masquer les contrôles" })).toHaveFocus();
  });

  it("keeps the same iframe mounted after closing and reopening", () => {
    const props = {
      url: "https://example.com",
      title: "My Template",
      onClose: vi.fn(),
    };
    const { rerender } = render(<FullScreenPreview {...props} open warm />);
    const iframe = screen.getByTitle(/My Template/);
    fireEvent.load(iframe);

    rerender(<FullScreenPreview {...props} open={false} warm />);
    expect(screen.getByTitle(/My Template/)).toBe(iframe);

    rerender(<FullScreenPreview {...props} open mode="phone" warm />);
    expect(screen.getByTitle(/Aperçu mobile/)).toBe(iframe);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("renders a phone-sized iframe in phone mode", () => {
    renderPreview(vi.fn(), "phone");

    expect(screen.getByRole("dialog", { name: "Aperçu mobile de My Template" })).toBeInTheDocument();
    expect(screen.getByTitle("My Template – Aperçu mobile")).toHaveStyle({
      width: "390px",
      height: "844px",
    });
  });

  it("shows loading feedback until the modal iframe loads", () => {
    renderPreview(vi.fn(), "phone");

    const iframe = screen.getByTitle(/My Template/);
    expect(screen.getByRole("status")).toHaveTextContent("Le site web est en cours de chargement");

    fireEvent.load(iframe);

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("keeps loading visible and offers a new-tab link after eight seconds", () => {
    vi.useFakeTimers();
    renderPreview(vi.fn(), "phone");

    act(() => vi.advanceTimersByTime(8000));

    expect(screen.getByRole("status")).toHaveTextContent("Le site met plus de temps que prévu");
    expect(within(screen.getByRole("status")).getByRole("link", { name: "Ouvrir dans un nouvel onglet" })).toHaveAttribute(
      "href",
      "https://example.com",
    );
  });

  it("resets loading when the phone preview reopens", () => {
    const props = {
      url: "https://example.com",
      title: "My Template",
      mode: "phone" as const,
      onClose: vi.fn(),
    };
    const { rerender } = render(<FullScreenPreview {...props} open={false} />);

    rerender(<FullScreenPreview {...props} open />);

    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("restores body scrolling after closing the phone preview", () => {
    const originalOverflow = "auto";
    document.body.style.overflow = originalOverflow;
    const onClose = vi.fn();
    const { rerender } = render(
      <FullScreenPreview
        url="https://example.com"
        title="My Template"
        mode="phone"
        open
        onClose={onClose}
      />,
    );

    expect(document.body.style.overflow).toBe("hidden");
    fireEvent.click(screen.getByRole("button", { name: "Fermer l'aperçu" }));
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(
      <FullScreenPreview
        url="https://example.com"
        title="My Template"
        mode="phone"
        open={false}
        onClose={onClose}
      />,
    );

    expect(document.body.style.overflow).toBe(originalOverflow);
  });

  it("provides phone-preview labels in English, French, and Arabic", () => {
    for (const locale of [enComponents, frComponents, arComponents]) {
      expect(locale.previewUi.fsPhoneAria).toBeTruthy();
      expect(locale.previewUi.fsPhoneIframeTitle).toBeTruthy();
    }
  });

  it("keeps focus inside the phone dialog and restores it to the opener", () => {
    const opener = document.createElement("button");
    opener.textContent = "Open mobile preview";
    document.body.append(opener);
    opener.focus();
    const outside = document.createElement("button");
    outside.textContent = "Background action";
    document.body.append(outside);
    const onClose = vi.fn();
    const props = {
      url: "https://example.com",
      title: "My Template",
      mode: "phone" as const,
      onClose,
    };
    const { rerender } = render(<FullScreenPreview {...props} open={false} />);

    rerender(<FullScreenPreview {...props} open />);
    const closeButton = screen.getByRole("button", { name: "Fermer l'aperçu" });
    expect(document.activeElement).toBe(closeButton);

    outside.focus();
    expect(document.activeElement).toBe(closeButton);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
    rerender(<FullScreenPreview {...props} open={false} />);
    expect(document.activeElement).toBe(opener);

    opener.remove();
    outside.remove();
  });
});
