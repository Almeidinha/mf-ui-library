import { render, screen } from "@testing-library/react";
import { withDensity } from "helpers/css-helpers";

import { DENSITY_SCALE, DensityProvider, useDensity } from "./density";
import { ThemeProvider } from "./theme";

function Probe() {
  const { density, scale } = useDensity();

  return <span>{`${density}:${scale}`}</span>;
}

describe("Density", () => {
  it("defaults to comfortable", () => {
    render(<Probe />);

    expect(screen.getByText("comfortable:1")).toBeInTheDocument();
  });

  it("provides the scale and CSS variable for the subtree", () => {
    const { container } = render(
      <DensityProvider density="compact">
        <Probe />
      </DensityProvider>,
    );

    expect(
      screen.getByText(`compact:${DENSITY_SCALE.compact}`),
    ).toBeInTheDocument();

    const wrapper = container.querySelector(
      '[data-mfui-density="compact"]',
    ) as HTMLElement;

    expect(wrapper.style.display).toBe("contents");
    expect(wrapper.style.getPropertyValue("--mfui-density-scale")).toBe(
      String(DENSITY_SCALE.compact),
    );
  });

  it("lets nested providers override the density", () => {
    render(
      <DensityProvider density="spacious">
        <DensityProvider density="compact">
          <Probe />
        </DensityProvider>
      </DensityProvider>,
    );

    expect(
      screen.getByText(`compact:${DENSITY_SCALE.compact}`),
    ).toBeInTheDocument();
  });

  it("applies density through ThemeProvider", () => {
    const { container } = render(
      <ThemeProvider density="spacious">
        <Probe />
      </ThemeProvider>,
    );

    expect(
      screen.getByText(`spacious:${DENSITY_SCALE.spacious}`),
    ).toBeInTheDocument();
    expect(
      container.querySelector('[data-mfui-density="spacious"]'),
    ).toBeInTheDocument();
  });

  it("scales shorthand CSS values", () => {
    expect(withDensity("4px 8px")).toBe(
      "calc(4px * var(--mfui-density-scale, 1)) calc(8px * var(--mfui-density-scale, 1))",
    );
  });
});
