import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { ColorPicker, isValidHex, normalizeHex } from "./index";

describe("ColorPicker Tests", () => {
  it("renders a swatch with an accessible name", () => {
    render(<ColorPicker defaultValue="#2563EB" aria-label="Brand color" />);

    const swatch = screen.getByRole("button", { name: "Brand color" });

    expect(swatch).toBeInTheDocument();
    expect(swatch).toHaveStyle({ background: "#2563EB" });
  });

  it("renders the label visibly and opens from clicking it", async () => {
    const user = userEvent.setup();
    render(<ColorPicker label="Brand color" />);

    expect(screen.getByText("Brand color")).toBeInTheDocument();
    expect(screen.getByText("Brand color").parentElement).toHaveStyle({
      flexDirection: "column",
    });
    expect(
      screen.getByRole("button", { name: "Brand color" }),
    ).toBeInTheDocument();

    await user.click(screen.getByText("Brand color"));

    expect(
      await screen.findByRole("dialog", { name: "Color picker" }),
    ).toBeInTheDocument();
  });

  it("places the label beside the swatch when labelPosition is side", () => {
    render(<ColorPicker label="Brand color" labelPosition="side" />);

    const label = screen.getByText("Brand color");
    const swatch = screen.getByRole("button", { name: "Brand color" });

    expect(label.parentElement).toHaveStyle({
      flexDirection: "row",
      alignItems: "center",
    });
    expect(label.nextElementSibling).toContainElement(swatch);
  });

  it("forwards placement and offset to the popover", async () => {
    const user = userEvent.setup();
    render(<ColorPicker placement="bottom-start" offset={40} />);

    await user.click(screen.getByRole("button", { name: "Pick a color" }));

    const dialog = await screen.findByRole("dialog", {
      name: "Color picker",
    });
    // Panels are positioned with a transform from a 0,0 origin; the
    // offset shows up as the translate distance from the anchor (at 0,0
    // in jsdom).
    await waitFor(() =>
      expect(dialog.parentElement?.style.transform).toContain("40px"),
    );
  });

  it("opens a dialog with the hex input and presets", async () => {
    const user = userEvent.setup();
    render(<ColorPicker />);

    await user.click(screen.getByRole("button", { name: "Pick a color" }));

    expect(
      await screen.findByRole("dialog", { name: "Color picker" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("textbox", { name: "Hex color" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("group", { name: "Preset colors" }),
    ).toBeInTheDocument();
  });

  it("commits a valid hex typed by the user", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<ColorPicker onChange={handleChange} />);

    await user.click(screen.getByRole("button", { name: "Pick a color" }));
    const input = screen.getByRole("textbox", { name: "Hex color" });
    await user.clear(input);
    await user.type(input, "#ff0000");

    expect(handleChange).toHaveBeenLastCalledWith("#FF0000");
  });

  it("does not commit an invalid hex", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<ColorPicker onChange={handleChange} />);

    await user.click(screen.getByRole("button", { name: "Pick a color" }));
    const input = screen.getByRole("textbox", { name: "Hex color" });
    await user.clear(input);
    await user.type(input, "#zz");

    expect(handleChange).not.toHaveBeenCalled();
  });

  it("commits preset colors and native input changes", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<ColorPicker onChange={handleChange} />);

    await user.click(screen.getByRole("button", { name: "Pick a color" }));
    await user.click(screen.getByRole("button", { name: "Use #DC2626" }));
    expect(handleChange).toHaveBeenLastCalledWith("#DC2626");

    fireEvent.change(screen.getByLabelText("Color"), {
      target: { value: "#00ff00" },
    });
    expect(handleChange).toHaveBeenLastCalledWith("#00FF00");
  });

  it("does not change a controlled value internally", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    render(<ColorPicker value="#111111" onChange={handleChange} />);

    await user.click(screen.getByRole("button", { name: "Pick a color" }));
    await user.click(screen.getByRole("button", { name: "Use #DC2626" }));

    expect(handleChange).toHaveBeenCalledWith("#DC2626");
    expect(screen.getByRole("button", { name: "Pick a color" })).toHaveStyle({
      background: "#111111",
    });
  });

  it("does not open when disabled", () => {
    render(<ColorPicker disabled />);

    fireEvent.click(screen.getByRole("button", { name: "Pick a color" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("normalizes and validates hex values", () => {
    expect(normalizeHex("#abc")).toBe("#AABBCC");
    expect(normalizeHex(" #123456 ")).toBe("#123456");
    expect(isValidHex("#abc")).toBe(true);
    expect(isValidHex("#123456")).toBe(true);
    expect(isValidHex("red")).toBe(false);
  });
});
