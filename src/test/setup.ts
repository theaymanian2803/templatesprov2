import "@testing-library/jest-dom/vitest";
import { setI18n } from "react-i18next";
import { SSR_LANG, createI18n } from "@/i18n";

// Components are rendered without the root route's I18nextProvider in these
// tests, so give react-i18next the same default instance the app supplies.
setI18n(createI18n(SSR_LANG));

// Radix primitives measure their triggers; jsdom ships no ResizeObserver.
if (!('ResizeObserver' in globalThis)) {
  class ResizeObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  ;(globalThis as unknown as { ResizeObserver: unknown }).ResizeObserver = ResizeObserverStub
}

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});
