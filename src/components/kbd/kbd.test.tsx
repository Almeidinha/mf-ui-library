import { render, screen } from "@testing-library/react";

import { Kbd } from "./index";

describe("Kbd Tests", () => {
  it("renders a semantic kbd element", () => {
    render(<Kbd>⌘K</Kbd>);

    const kbd = screen.getByText("⌘K");

    expect(kbd.tagName).toBe("KBD");
  });

  it("forwards className and children", () => {
    render(<Kbd className="custom-shortcut">Esc</Kbd>);

    expect(screen.getByText("Esc")).toHaveClass("custom-shortcut");
  });
});
