import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { Modal } from "./index";

describe("Modal tests", () => {
  it("should render the modal when attribute open is true", () => {
    render(
      <Modal
        open={true}
        onClose={() => {
          return;
        }}
      >
        <p>modal</p>
      </Modal>,
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });
  it("should render the close button and handle the close function", async () => {
    const handleClose = vi.fn();
    const user = userEvent.setup();

    render(
      <Modal open={true} onClose={handleClose} closeButtonLabel="Close me">
        <p>modal</p>
      </Modal>,
    );

    expect(handleClose).not.toHaveBeenCalled();
    const closeButton = screen.getByText("Close me");
    expect(closeButton).toBeInTheDocument();
    await user.click(closeButton);
    expect(handleClose).toHaveBeenCalled();
  });
  it("should render the primary action button and handle event after click", async () => {
    const handlePrimaryButtonClick = vi.fn();
    const user = userEvent.setup();

    render(
      <Modal
        open={true}
        onClose={() => {
          return;
        }}
        primaryButtonLabel="Go!"
        onPrimaryAction={handlePrimaryButtonClick}
      >
        <p>modal</p>
      </Modal>,
    );

    expect(handlePrimaryButtonClick).not.toHaveBeenCalled();
    const primaryButton = screen.getByText("Go!");
    expect(primaryButton).toBeInTheDocument();
    await user.click(primaryButton);
    expect(handlePrimaryButtonClick).toHaveBeenCalled();
  });

  it("should render the secondary action button and handle event after click", async () => {
    const handleSecondaryButtonClick = vi.fn();
    const user = userEvent.setup();

    render(
      <Modal
        open={true}
        onClose={() => {
          return;
        }}
        secondaryButtonLabel="Open docs"
        onSecondaryAction={handleSecondaryButtonClick}
      >
        <p>modal</p>
      </Modal>,
    );

    expect(handleSecondaryButtonClick).not.toHaveBeenCalled();
    const secondaryButton = screen.getByText("Open docs");
    expect(secondaryButton).toBeInTheDocument();
    await user.click(secondaryButton);
    expect(handleSecondaryButtonClick).toHaveBeenCalled();
  });

  it('should call the close function on press "Esc" key', async () => {
    const handleClose = vi.fn();
    const user = userEvent.setup();

    render(
      <Modal open={true} onClose={handleClose}>
        <p>modal</p>
      </Modal>,
    );

    expect(handleClose).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(handleClose).toHaveBeenCalled();
  });

  it('should not call the close function on press "Esc" key if the closeOnEsc is false', async () => {
    const handleClose = vi.fn();
    const user = userEvent.setup();

    render(
      <Modal open={true} onClose={handleClose} closeOnEsc={false}>
        <p>modal</p>
      </Modal>,
    );

    expect(handleClose).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(handleClose).not.toHaveBeenCalled();
  });

  it("should call a function we pass on onOverlayClick when click on the overlay section", async () => {
    const handleClose = vi.fn();
    const user = userEvent.setup();

    render(
      <Modal open={true} onClose={handleClose} onOverlayClick={handleClose}>
        <p>modal</p>
      </Modal>,
    );

    expect(handleClose).not.toHaveBeenCalled();
    const outside = screen.getByRole("dialog").parentElement;

    expect(outside).not.toBeNull();
    await user.click(outside as HTMLElement);
    expect(handleClose).toHaveBeenCalled();
  });

  it("respects a consumer aria-label", () => {
    render(
      <Modal open onClose={() => undefined} aria-label="Settings">
        <p>modal</p>
      </Modal>,
    );

    expect(
      screen.getByRole("dialog", { name: "Settings" }),
    ).toBeInTheDocument();
  });

  it("disables the secondary action while the primary action is loading", () => {
    render(
      <Modal
        open
        onClose={() => undefined}
        primaryButtonLabel="Save"
        secondaryButtonLabel="Docs"
        isPrimaryActionLoading
      >
        <p>modal</p>
      </Modal>,
    );

    expect(screen.getByRole("button", { name: "Docs" })).toBeDisabled();
  });

  it("calls a consumer onClick on the panel without treating it as an overlay click", async () => {
    const handleClick = vi.fn();
    const handleClose = vi.fn();
    const user = userEvent.setup();

    render(
      <Modal open onClose={handleClose} onClick={handleClick}>
        <p>modal</p>
      </Modal>,
    );

    await user.click(screen.getByText("modal"));
    expect(handleClick).toHaveBeenCalledTimes(1);
    expect(handleClose).not.toHaveBeenCalled();
  });

  it("does not close when a press starts inside the modal and ends on the overlay", () => {
    const handleClose = vi.fn();

    render(
      <Modal open onClose={handleClose}>
        <p>modal</p>
      </Modal>,
    );

    const outside = screen.getByRole("dialog").parentElement as HTMLElement;
    fireEvent.mouseDown(screen.getByText("modal"));
    fireEvent.mouseUp(outside);
    fireEvent.click(outside);

    expect(handleClose).not.toHaveBeenCalled();
  });

  it("does not close when a press starts on the overlay and ends inside the modal", () => {
    const handleClose = vi.fn();

    render(
      <Modal open onClose={handleClose}>
        <p>modal</p>
      </Modal>,
    );

    const outside = screen.getByRole("dialog").parentElement as HTMLElement;
    fireEvent.mouseDown(outside);
    fireEvent.mouseUp(screen.getByText("modal"));
    fireEvent.click(outside);

    expect(handleClose).not.toHaveBeenCalled();
  });

  it("closes on a full press on the overlay", () => {
    const handleClose = vi.fn();

    render(
      <Modal open onClose={handleClose}>
        <p>modal</p>
      </Modal>,
    );

    const outside = screen.getByRole("dialog").parentElement as HTMLElement;
    fireEvent.mouseDown(outside);
    fireEvent.mouseUp(outside);
    fireEvent.click(outside);

    expect(handleClose).toHaveBeenCalledTimes(1);
  });
});
