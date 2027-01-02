import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { Tag } from "./index";

describe("Tag Tests", () => {
  it("should render Tag with given Text", () => {
    render(<Tag>Test</Tag>);
    expect(screen.getByText("Test")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("should render a disabled Tag with the close button and with given Text", () => {
    render(
      <Tag disabled closable>
        Close
      </Tag>,
    );
    expect(screen.getByText("Close")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeInTheDocument();
  });

  it("activates clickable tags with Enter and Space", async () => {
    const spyOnClick = vi.fn();
    const user = userEvent.setup();
    render(<Tag onClick={spyOnClick}>Clickable</Tag>);

    const tag = screen.getByRole("button", { name: "Clickable" });
    expect(tag).toHaveAttribute("tabindex", "0");

    tag.focus();
    await user.keyboard("{Enter}");
    expect(spyOnClick).toHaveBeenCalledTimes(1);

    await user.keyboard(" ");
    expect(spyOnClick).toHaveBeenCalledTimes(2);
  });

  it("renders non-clickable tags as plain text (not focusable, no button role)", () => {
    render(<Tag>Plain</Tag>);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByText("Plain").closest("div")).not.toHaveAttribute(
      "tabindex",
    );
  });

  it("uses a custom close label when provided", () => {
    render(
      <Tag closable closeLabel="Remove revenue tag">
        Revenue
      </Tag>,
    );

    expect(
      screen.getByRole("button", { name: "Remove revenue tag" }),
    ).toBeInTheDocument();
  });

  it("forwards refs to the tag frame", () => {
    const ref = { current: null as HTMLDivElement | null };
    render(<Tag ref={ref}>RefTag</Tag>);

    expect(ref.current?.tagName).toBe("DIV");
    expect(ref.current).toHaveTextContent("RefTag");
  });

  it("should render the Tag with close button and handle event after click", async () => {
    const spyOnClose = vi.fn();
    const user = userEvent.setup();
    render(
      <Tag closable onClose={spyOnClose}>
        Clicked
      </Tag>,
    );
    expect(screen.getByText("Clicked")).toBeInTheDocument();

    const closeIcon = screen.getByRole("button", { name: "Remove tag" });
    await user.click(closeIcon);
    expect(spyOnClose).toHaveBeenCalled();
  });
});
