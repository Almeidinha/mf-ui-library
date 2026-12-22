import { render, screen } from "@testing-library/react";
import { Button } from "components/molecules/button";
import { withThemeProvider } from "theme/theme";

import { Icon, IconMinor } from "./index";

describe("Icon Tests", () => {
  describe("Icon Tests", () => {
    it("hides a decorative Icon from assistive tech by default", () => {
      const { container } = render(<Icon.Book />);

      const svg = container.querySelector("svg");

      expect(svg).toHaveAttribute("aria-hidden", "true");
      expect(svg).not.toHaveAttribute("role");
      expect(svg).not.toHaveAttribute("aria-label");
    });

    it("exposes an Icon with a label", () => {
      render(<IconMinor.Bookmark aria-label="Bookmark" />);

      const icon = screen.getByRole("img", { name: "Bookmark" });

      expect(icon).toBeInTheDocument();
    });

    it("keeps the drag IconMinor decorative", () => {
      const { container } = render(<IconMinor.Drag />);

      expect(container.querySelector("svg")).toHaveAttribute(
        "aria-hidden",
        "true",
      );
    });

    it("Change the color when styles inside a button", () => {
      render(
        withThemeProvider(
          <Button primary IconPrefix={IconMinor.Bookmark}>
            Button Test
          </Button>,
        ),
      );

      const button = screen.getByRole("button", { name: "Button Test" });

      expect(button).toBeInTheDocument();
      expect(screen.queryByRole("img")).not.toBeInTheDocument();

      const icon = button.querySelector("svg");

      expect(icon).toBeInTheDocument();
      expect(getComputedStyle(icon as SVGElement).color).toBe(
        "var(--icon-color)",
      );
      expect(icon?.querySelector("path")).toHaveAttribute(
        "fill",
        "currentColor",
      );
    });
  });
});
