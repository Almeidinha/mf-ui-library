import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { Tooltip } from "./index";

describe("Tooltip Tests", () => {
  it("describes the trigger and preserves its handlers and existing description", async () => {
    const onFocus = vi.fn();
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(
      <>
        <span id="hint">Existing hint</span>
        <Tooltip content="More information">
          <button aria-describedby="hint" onFocus={onFocus} onClick={onClick}>
            Details
          </button>
        </Tooltip>
      </>,
    );
    const trigger = screen.getByRole("button", { name: "Details" });
    await user.tab();
    const tooltip = screen.getByRole("tooltip");
    expect(trigger).toHaveAttribute("aria-describedby", `hint ${tooltip.id}`);
    expect(onFocus).toHaveBeenCalledTimes(1);
    await user.click(trigger);
    expect(onClick).toHaveBeenCalledTimes(1);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    expect(trigger).toHaveAttribute("aria-describedby", "hint");
    expect(trigger).toHaveFocus();
  });

  it("makes text triggers keyboard accessible", async () => {
    const user = userEvent.setup();
    render(<Tooltip content="Help">Text trigger</Tooltip>);
    await user.tab();
    expect(screen.getByText("Text trigger")).toHaveFocus();
    expect(screen.getByText("Text trigger")).toHaveAttribute(
      "aria-describedby",
      screen.getByRole("tooltip").id,
    );
  });

  it("should render the Tooltip", async () => {
    render(<Tooltip content="Tooltip Content">Text For Tooltip</Tooltip>);

    expect(screen.queryByText("Tooltip Content")).not.toBeInTheDocument();

    fireEvent.mouseOver(screen.getByText("Text For Tooltip"));

    expect(await screen.findByText("Tooltip Content")).toBeInTheDocument();
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
  });

  it("opens immediately on focus but waits to open on hover", () => {
    render(
      <>
        <Tooltip content="Focused" openDelay={10_000}>
          <button>Focus trigger</button>
        </Tooltip>
        <Tooltip content="Hovered" openDelay={10_000}>
          <button>Hover trigger</button>
        </Tooltip>
      </>,
    );

    fireEvent.focus(screen.getByRole("button", { name: "Focus trigger" }));
    expect(screen.getByText("Focused")).toBeInTheDocument();

    fireEvent.mouseOver(screen.getByRole("button", { name: "Hover trigger" }));
    expect(screen.queryByText("Hovered")).not.toBeInTheDocument();
  });

  it("portals the tooltip outside overflow-hidden ancestors", async () => {
    const { container } = render(
      <div style={{ overflow: "hidden", height: 20 }}>
        <Tooltip content="Portalled content">
          <button>Clipped trigger</button>
        </Tooltip>
      </div>,
    );

    fireEvent.mouseOver(
      screen.getByRole("button", { name: "Clipped trigger" }),
    );

    const tooltip = await screen.findByRole("tooltip");
    expect(container).not.toContainElement(tooltip);
    expect(document.body).toContainElement(tooltip);
  });
});
