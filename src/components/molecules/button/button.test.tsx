import { render, screen } from "@testing-library/react";
import { Actions } from "foundation/colors";
import { Padding } from "foundation/spacing";
import { withDensity } from "helpers/css-helpers";

import { Button } from "./index";

describe("Button Tests", () => {
  describe("ButtonBasic Tests", () => {
    it("should render Button with given Text", () => {
      render(<Button>Test Button</Button>);

      expect(screen.getByText("Test Button")).toBeInTheDocument();
      expect(screen.queryByRole("button")).toBeInTheDocument();
    });
  });

  describe("ButtonPrimary Tests", () => {
    it("should render Button with given Text", () => {
      render(<Button primary>Test Button</Button>);

      expect(screen.getByText("Test Button")).toBeInTheDocument();
      expect(screen.queryByRole("button")).toBeInTheDocument();
    });
  });

  describe("ButtonDestructive Tests", () => {
    it("should render Button with given Text", () => {
      render(<Button destructive>Test Button</Button>);

      expect(screen.getByText("Test Button")).toBeInTheDocument();
      expect(screen.queryByRole("button")).toBeInTheDocument();
      expect(screen.queryByRole("button")).toHaveStyle("background: none");
    });

    it("should render Button with given Text", () => {
      render(
        <Button destructive primary>
          Test Button
        </Button>,
      );

      expect(screen.getByText("Test Button")).toBeInTheDocument();
      expect(screen.queryByRole("button")).toBeInTheDocument();
      expect(screen.queryByRole("button")).toHaveStyle(
        `background: ${Actions.Critical.Default}`,
      );
    });
  });

  describe("ButtonOutline Tests", () => {
    it("should render Button with given Text", () => {
      render(<Button outline>Test Button</Button>);

      expect(screen.getByText("Test Button")).toBeInTheDocument();
      expect(screen.queryByRole("button")).toBeInTheDocument();
    });
  });

  describe("ButtonPlain Tests", () => {
    it("should render Button with given Text", () => {
      render(<Button plain>Test Button</Button>);

      expect(screen.getByText("Test Button")).toBeInTheDocument();
      expect(screen.queryByRole("button")).toBeInTheDocument();
    });
  });

  describe("variant and size API", () => {
    it("renders the primary variant like the legacy primary flag", () => {
      const { unmount } = render(
        <Button variant="primary">Variant Button</Button>,
      );

      const variantStyle = getComputedStyle(
        screen.getByRole("button"),
      ).background;
      expect(screen.getByRole("button")).toHaveStyle(
        `background: ${Actions.Primary.Default}`,
      );
      unmount();

      render(<Button primary>Flag Button</Button>);

      expect(screen.getByRole("button")).toHaveStyle(
        `background: ${Actions.Primary.Default}`,
      );
      expect(getComputedStyle(screen.getByRole("button")).background).toBe(
        variantStyle,
      );
    });

    it("gives variant precedence over legacy type flags", () => {
      render(
        <Button variant="primary" destructive>
          Test Button
        </Button>,
      );

      expect(screen.getByRole("button")).toHaveStyle(
        `background: ${Actions.Primary.Default}`,
      );
    });

    it("applies the size scale and gives it precedence over size flags", () => {
      render(
        <Button size="large" small>
          Test Button
        </Button>,
      );

      expect(screen.getByRole("button")).toHaveStyle(
        `padding: ${withDensity(`${Padding.s} ${Padding.l}`)}`,
      );
    });

    it("does not forward the API props to the DOM", () => {
      render(
        <Button variant="outline" size="small">
          Test Button
        </Button>,
      );

      const button = screen.getByRole("button");
      expect(button).not.toHaveAttribute("variant");
      expect(button).not.toHaveAttribute("size");
    });
  });
});
