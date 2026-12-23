import { render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CountUp } from "./count-up";

const motionState = vi.hoisted(() => ({
  inView: false,
  reduced: false,
  animate: vi.fn(() => ({ stop: vi.fn() })),
}));

vi.mock("framer-motion", async (importOriginal) => ({
  ...(await importOriginal<typeof import("framer-motion")>()),
  useInView: () => motionState.inView,
  useReducedMotion: () => motionState.reduced,
  animate: motionState.animate,
}));

afterEach(() => {
  vi.restoreAllMocks();
  motionState.animate.mockClear();
  motionState.inView = false;
  motionState.reduced = false;
});

describe("CountUp", () => {
  it.each([
    [46000, undefined, "46K+"],
    [800, undefined, "800+"],
    [6, "", "6"],
    [2023, "", "2023"],
  ] as const)("server-renders the final figure for %i", (value, suffix, text) => {
    expect(renderToString(<CountUp value={value} suffix={suffix} />)).toContain(
      `>${text}<`,
    );
  });

  it("keeps an initially visible server figure when the observer fires", () => {
    const container = document.createElement("div");
    container.innerHTML = renderToString(<CountUp value={800} />);
    const { rerender } = render(<CountUp value={800} />, { container, hydrate: true });
    motionState.inView = true;
    rerender(<CountUp value={800} />);
    expect(container).toHaveTextContent("800+");
    expect(motionState.animate).not.toHaveBeenCalled();
  });

  it.each([true, false])("handles below-fold counters with reduced motion %s", (reduced) => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(
      new DOMRect(0, window.innerHeight + 10, 100, 20),
    );
    motionState.reduced = reduced;
    const { container, rerender } = render(<CountUp value={46000} />);
    expect(container).toHaveTextContent("46K+");
    motionState.inView = true;
    rerender(<CountUp value={46000} />);
    expect(motionState.animate).toHaveBeenCalledTimes(reduced ? 0 : 1);
    if (reduced) expect(container).toHaveTextContent("46K+");
  });
});
