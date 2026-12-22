import { render, waitFor } from "@testing-library/react";

import { createMfUITheme, darkTheme, lightTheme, ThemeProvider } from "./theme";

describe("createMfUITheme", () => {
  it("returns the light theme when no overrides are given", () => {
    expect(createMfUITheme()).toEqual(lightTheme);
  });

  it("starts from the dark theme when mode is dark", () => {
    expect(createMfUITheme({ mode: "dark" })).toEqual(darkTheme);
  });

  it("deep-merges overrides without mutating the base theme", () => {
    const customTheme = createMfUITheme({
      colors: { primary: "#ff0000" },
      semanticColors: {
        Actions: { Primary: { Default: "#123456" } },
      },
      shadows: { shadowMd: "none" },
    });

    expect(customTheme.colors.primary).toBe("#ff0000");
    expect(customTheme.colors.secondary).toBe(lightTheme.colors.secondary);
    expect(customTheme.semanticColors.Actions.Primary.Default).toBe("#123456");
    expect(customTheme.semanticColors.Actions.Primary.Hover).toBe(
      lightTheme.semanticColors.Actions.Primary.Hover,
    );
    expect(customTheme.shadows.shadowMd).toBe("none");
    expect(customTheme.shadows.shadowSm).toBe(lightTheme.shadows.shadowSm);

    expect(lightTheme.colors.primary).not.toBe("#ff0000");
    expect(lightTheme.semanticColors.Actions.Primary.Default).not.toBe(
      "#123456",
    );
  });

  it("exposes overridden tokens as CSS variables", () => {
    render(
      <ThemeProvider
        theme={createMfUITheme({
          semanticColors: { Actions: { Primary: { Default: "#123456" } } },
          colors: { primary: "#654321" },
        })}
      >
        <div>content</div>
      </ThemeProvider>,
    );

    const styles = Array.from(document.querySelectorAll("style"))
      .map((style) => style.textContent)
      .join("\n")
      .replace(/\s+/g, "");

    expect(styles).toContain("--mfui-color-actions-primary-default:#123456;");
    expect(styles).toContain("--mfui-color-primary:#654321;");
  });

  it("briefly enables color transitions when the theme mode changes", async () => {
    const { rerender } = render(
      <ThemeProvider mode="light">
        <div>content</div>
      </ThemeProvider>,
    );

    expect(document.documentElement).not.toHaveClass("mfui-theme-transition");

    rerender(
      <ThemeProvider mode="dark" themeTransition>
        <div>content</div>
      </ThemeProvider>,
    );

    expect(document.documentElement).toHaveClass("mfui-theme-transition");

    await waitFor(
      () => {
        expect(document.documentElement).not.toHaveClass(
          "mfui-theme-transition",
        );
      },
      { timeout: 1000 },
    );
  });
});
