import { render, screen } from "@testing-library/react";
import { Gap } from "foundation/spacing";

import { DashboardGrid } from "./index";

function getInjectedCss() {
  const inline = Array.from(document.querySelectorAll("style"))
    .map((style) => style.textContent ?? "")
    .join("\n");

  const sheets = Array.from(document.styleSheets)
    .map((sheet) => {
      try {
        return Array.from(sheet.cssRules)
          .map((rule) => rule.cssText)
          .join("\n");
      } catch {
        return "";
      }
    })
    .join("\n");

  return `${inline}\n${sheets}`;
}

describe("DashboardGrid Tests", () => {
  it("renders its items in a grid", () => {
    render(
      <DashboardGrid>
        <DashboardGrid.Item>
          <span>Revenue</span>
        </DashboardGrid.Item>
        <DashboardGrid.Item>
          <span>Churn</span>
        </DashboardGrid.Item>
      </DashboardGrid>,
    );

    expect(screen.getByText("Revenue")).toBeInTheDocument();
    expect(screen.getByText("Churn")).toBeInTheDocument();
    expect(
      screen.getByText("Revenue").parentElement?.parentElement,
    ).toHaveStyle({ display: "grid" });
  });

  it("exposes the base column count as a CSS variable", () => {
    render(
      <DashboardGrid columns={6}>
        <DashboardGrid.Item>Content</DashboardGrid.Item>
      </DashboardGrid>,
    );

    expect(getInjectedCss()).toContain("--dashboard-columns: 6");
  });

  it("adds media queries for responsive columns and spans", () => {
    render(
      <DashboardGrid columns={{ xs: 1, md: 12 }}>
        <DashboardGrid.Item span={{ xs: 1, md: 4 }}>Content</DashboardGrid.Item>
      </DashboardGrid>,
    );

    const cssText = getInjectedCss();

    expect(cssText).toContain("--dashboard-columns: 1");
    expect(cssText).toContain("--dashboard-columns: 12");
    expect(cssText).toContain("--dashboard-span: 4");
    expect(cssText).toContain("@media (min-width:768px)");
  });

  it("supports row spans, gaps and row heights", () => {
    render(
      <DashboardGrid gap={Gap.s} rowHeight={120} className="grid">
        <DashboardGrid.Item rowSpan={2}>Content</DashboardGrid.Item>
      </DashboardGrid>,
    );

    // jsdom's cssstyle doesn't model grid-row/grid-auto-rows, so inspect the
    // generated CSS instead.
    const cssText = getInjectedCss();
    expect(cssText).toContain("grid-row: span 2");
    expect(cssText).toContain("grid-auto-rows: 120px");
    expect(document.querySelector(".grid")).toHaveStyle({ gap: Gap.s });
  });
});
