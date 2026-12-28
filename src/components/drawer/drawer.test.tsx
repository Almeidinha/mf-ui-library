import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { vi } from "vitest";

import { Drawer } from "./drawer";

function DrawerHarness({
  onOpenSpy,
  onCloseSpy,
}: {
  onOpenSpy: () => void;
  onCloseSpy: () => void;
}) {
  const [open, setOpen] = useState(false);

  const handleOpen = () => {
    onOpenSpy();
    setOpen(true);
  };

  const handleClose = () => {
    onCloseSpy();
    setOpen(false);
  };

  return (
    <>
      <button type="button" onClick={handleOpen}>
        Open drawer
      </button>

      <Drawer open={open} onClose={handleClose} onOpenChange={setOpen}>
        <button type="button" onClick={handleClose}>
          Close drawer
        </button>
      </Drawer>
    </>
  );
}

describe("Drawer", () => {
  it("allows buttons inside temporary drawer content to handle clicks", async () => {
    const onOpenSpy = vi.fn();
    const onCloseSpy = vi.fn();

    render(<DrawerHarness onOpenSpy={onOpenSpy} onCloseSpy={onCloseSpy} />);

    fireEvent.click(screen.getByRole("button", { name: "Open drawer" }));

    expect(onOpenSpy).toHaveBeenCalledTimes(1);

    const dialog = await screen.findByRole("dialog");

    expect(dialog).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Close drawer" }));

    expect(onCloseSpy).toHaveBeenCalledTimes(1);

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("keeps a clickable mini rail visible on a closed temporary drawer", async () => {
    const onRailClick = vi.fn();

    render(
      <Drawer mini miniSize={48}>
        <button type="button" onClick={onRailClick}>
          Rail action
        </button>
      </Drawer>,
    );

    const railButton = await screen.findByRole("button", {
      name: "Rail action",
    });
    const surface = railButton.parentElement;

    expect(surface).not.toHaveAttribute("inert");
    expect(surface).not.toHaveAttribute("aria-hidden");

    fireEvent.click(railButton);
    expect(onRailClick).toHaveBeenCalledTimes(1);
  });

  it("fully hides a temporary mini drawer when miniSize is 0", () => {
    render(
      <Drawer mini miniSize={0}>
        <button type="button">Rail action</button>
      </Drawer>,
    );

    const surface = screen.getByText("Rail action").parentElement;

    expect(surface).toHaveAttribute("inert");
    expect(surface).toHaveAttribute("aria-hidden", "true");
  });
});
