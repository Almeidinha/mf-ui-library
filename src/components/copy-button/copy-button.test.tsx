import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, vi } from "vitest";

import { CopyButton } from "./index";

const writeText = vi.fn();

function mockClipboard() {
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });
}

function removeClipboard() {
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: undefined,
  });
}

describe("CopyButton Tests", () => {
  afterEach(() => {
    writeText.mockReset();
    removeClipboard();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("copies the value and reports it", async () => {
    const user = userEvent.setup();
    mockClipboard();
    writeText.mockResolvedValue(undefined);
    const handleCopy = vi.fn();

    render(<CopyButton value="hello" onCopy={handleCopy} />);
    await user.click(screen.getByRole("button", { name: "Copy" }));

    expect(writeText).toHaveBeenCalledWith("hello");
    expect(handleCopy).toHaveBeenCalledWith("hello");
    expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
  });

  it("resets the copied state after the timeout", async () => {
    const user = userEvent.setup();
    mockClipboard();
    writeText.mockResolvedValue(undefined);
    render(<CopyButton value="hello" timeout={30} />);

    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();

    await waitFor(
      () => {
        expect(
          screen.getByRole("button", { name: "Copy" }),
        ).toBeInTheDocument();
      },
      { timeout: 1000 },
    );
  });

  it("falls back to execCommand without the clipboard API", async () => {
    const user = userEvent.setup();
    removeClipboard();
    const execCommand = vi.fn().mockReturnValue(true);
    Object.defineProperty(document, "execCommand", {
      configurable: true,
      value: execCommand,
    });
    const handleCopy = vi.fn();

    render(<CopyButton value="fallback" onCopy={handleCopy} />);
    await user.click(screen.getByRole("button", { name: "Copy" }));

    expect(execCommand).toHaveBeenCalledWith("copy");
    expect(handleCopy).toHaveBeenCalledWith("fallback");
  });

  it("reports errors", async () => {
    const user = userEvent.setup();
    mockClipboard();
    writeText.mockRejectedValue(new Error("denied"));
    const handleError = vi.fn();

    render(<CopyButton value="hello" onError={handleError} />);
    await user.click(screen.getByRole("button", { name: "Copy" }));

    expect(handleError).toHaveBeenCalledWith(expect.any(Error));
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
  });

  it("does nothing when disabled", async () => {
    const user = userEvent.setup();
    mockClipboard();
    writeText.mockResolvedValue(undefined);

    render(<CopyButton value="hello" disabled />);
    await user.click(screen.getByRole("button", { name: "Copy" }));

    expect(writeText).not.toHaveBeenCalled();
  });

  it("renders and swaps a visible label", async () => {
    const user = userEvent.setup();
    mockClipboard();
    writeText.mockResolvedValue(undefined);

    render(<CopyTextHarness />);

    await user.click(screen.getByRole("button", { name: /copy link/i }));

    expect(screen.getByText("Copied")).toBeInTheDocument();
  });
});

function CopyTextHarness() {
  return <CopyButton value="hello" label="Copy link" />;
}
