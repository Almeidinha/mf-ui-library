import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, StrictMode, useState } from "react";
import { vi } from "vitest";

import { Drawer } from "../drawer";
import { MenuPortalLayer } from "../select/components/menu-portal-layer";
import { Tooltip } from "../tooltip";
import { ModalBase } from "./modal-base";

function NestedDialogs({ drawer = false }: { drawer?: boolean }) {
  const [outerOpen, setOuterOpen] = useState(true);
  const [innerOpen, setInnerOpen] = useState(false);
  const inner = (
    <ModalBase
      open={innerOpen}
      onClose={() => setInnerOpen(false)}
      aria-label="Inner"
    >
      <button>Inner action</button>
    </ModalBase>
  );
  const children = (
    <>
      <button onClick={() => setInnerOpen(true)}>Open inner</button>
      {inner}
    </>
  );
  return drawer ? (
    <Drawer open={outerOpen} onOpenChange={setOuterOpen} aria-label="Outer">
      {children}
    </Drawer>
  ) : (
    <ModalBase
      open={outerOpen}
      onClose={() => setOuterOpen(false)}
      aria-label="Outer"
    >
      {children}
    </ModalBase>
  );
}

describe("Modal focus management", () => {
  it.each([true, false])(
    "traps focus and restores it on close (portal: %s)",
    async (usePortal) => {
      const user = userEvent.setup();
      const { rerender } = render(<button>Launch</button>);
      const launcher = screen.getByRole("button", { name: "Launch" });
      launcher.focus();
      const content = (open: boolean) => (
        <>
          <button>Launch</button>
          <ModalBase open={open} usePortal={usePortal} onClose={vi.fn()}>
            <button>First</button>
            <button disabled>Disabled</button>
            <button hidden>Hidden</button>
            <button style={{ display: "none" }}>Invisible</button>
            <button>Last</button>
          </ModalBase>
        </>
      );
      rerender(content(true));
      expect(screen.getByRole("dialog")).toHaveFocus();
      await user.tab();
      expect(screen.getByRole("button", { name: "First" })).toHaveFocus();
      await user.tab({ shift: true });
      expect(screen.getByRole("button", { name: "Last" })).toHaveFocus();
      await user.tab();
      expect(screen.getByRole("button", { name: "First" })).toHaveFocus();
      rerender(content(false));
      expect(screen.getByRole("button", { name: "Launch" })).toHaveFocus();
    },
  );

  it("keeps an empty dialog focused and redirects programmatic focus", async () => {
    const user = userEvent.setup();
    render(
      <>
        <button>Outside</button>
        <ModalBase open onClose={vi.fn()}>
          Empty dialog
        </ModalBase>
      </>,
    );
    const dialog = screen.getByRole("dialog");
    await user.tab();
    expect(dialog).toHaveFocus();
    screen.getByRole("button", { name: "Outside" }).focus();
    expect(dialog).toHaveFocus();
  });

  it("uses initial focus and does not reset focus when callbacks change", () => {
    const ref = createRef<HTMLButtonElement>();
    const content = () => (
      <ModalBase open onClose={() => undefined} initialFocusRef={ref}>
        <button ref={ref}>Initial</button>
        <button>Other</button>
      </ModalBase>
    );
    const { rerender } = render(content());
    expect(screen.getByRole("button", { name: "Initial" })).toHaveFocus();
    screen.getByRole("button", { name: "Other" }).focus();
    rerender(content());
    expect(screen.getByRole("button", { name: "Other" })).toHaveFocus();
  });

  it("makes background siblings inert and restores existing attributes", async () => {
    const background = document.createElement("div");
    const alreadyInert = document.createElement("div");
    alreadyInert.setAttribute("inert", "existing");
    document.body.append(background, alreadyInert);
    const { unmount } = render(
      <StrictMode>
        <ModalBase open onClose={vi.fn()}>
          Dialog
        </ModalBase>
      </StrictMode>,
    );
    expect(background).toHaveAttribute("inert");
    const later = document.createElement("div");
    document.body.append(later);
    await waitFor(() => expect(later).toHaveAttribute("inert"));
    unmount();
    expect(background).not.toHaveAttribute("inert");
    expect(later).not.toHaveAttribute("inert");
    expect(alreadyInert).toHaveAttribute("inert", "existing");
    background.remove();
    alreadyInert.remove();
    later.remove();
  });

  it.each([false, true])(
    "Escape closes only the topmost dialog (outer drawer: %s)",
    async (drawer) => {
      const user = userEvent.setup();
      render(<NestedDialogs drawer={drawer} />);
      const trigger = screen.getByRole("button", { name: "Open inner" });
      await user.click(trigger);
      expect(screen.getByRole("dialog", { name: "Inner" })).toHaveFocus();
      await user.keyboard("{Escape}");
      expect(
        screen.queryByRole("dialog", { name: "Inner" }),
      ).not.toBeInTheDocument();
      expect(screen.getByRole("dialog", { name: "Outer" })).toBeInTheDocument();
      expect(trigger).toHaveFocus();
      await user.keyboard("{Escape}");
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    },
  );

  it("does not close an underlying dialog when the top dialog disables Escape", async () => {
    const user = userEvent.setup();
    const outerClose = vi.fn();
    const innerClose = vi.fn();
    render(
      <ModalBase open onClose={outerClose} aria-label="Outer">
        <ModalBase
          open
          closeOnEsc={false}
          onClose={innerClose}
          aria-label="Inner"
        >
          Content
        </ModalBase>
      </ModalBase>,
    );
    await user.keyboard("{Escape}");
    expect(outerClose).not.toHaveBeenCalled();
    expect(innerClose).not.toHaveBeenCalled();
  });

  it("dismisses a tooltip before handling dialog Escape", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <ModalBase open onClose={onClose}>
        <Tooltip content="Hint">
          <button>Details</button>
        </Tooltip>
      </ModalBase>,
    );
    await user.tab();
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("allows focus and interaction in dialog-owned popup portals", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <>
        <button>Background</button>
        <ModalBase open onClose={vi.fn()}>
          <button>First</button>
          <MenuPortalLayer
            open
            disablePortal={false}
            placement="bottom-start"
            offset={4}
          >
            <button onClick={onClick}>Popup action</button>
          </MenuPortalLayer>
        </ModalBase>
      </>,
    );
    const popup = screen.getByRole("button", { name: "Popup action" });
    await waitFor(() => expect(popup.closest("[inert]")).toBeNull());
    expect(
      screen.getByRole("button", { name: "Background" }).closest("[inert]"),
    ).not.toBeNull();
    await user.tab();
    expect(screen.getByRole("button", { name: "First" })).toHaveFocus();
    await user.tab();
    expect(popup).toHaveFocus();
    await user.click(popup);
    expect(onClick).toHaveBeenCalledTimes(1);
    await user.tab();
    expect(screen.getByRole("button", { name: "First" })).toHaveFocus();
  });

  it("keeps the backdrop interactive", () => {
    const onClose = vi.fn();
    render(
      <ModalBase open onClose={onClose}>
        Content
      </ModalBase>,
    );
    const overlay = screen.getByRole("dialog").parentElement!;
    expect(overlay.closest("[inert]")).toBeNull();
    fireEvent.click(overlay);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
