import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { InlineEdit } from "./index";

describe("InlineEdit Tests", () => {
  it("renders the value and enters edit mode", async () => {
    const user = userEvent.setup();
    render(<InlineEdit value="Quarterly report" label="Report name" />);

    expect(screen.getByText("Quarterly report")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Report name" }));

    const input = screen.getByRole("textbox", { name: "Report name" });
    expect(input).toHaveValue("Quarterly report");
    expect(input).toHaveFocus();
  });

  it("saves the trimmed value with Enter", async () => {
    const user = userEvent.setup();
    const handleSave = vi.fn();

    render(<InlineEdit value="Old" onSave={handleSave} />);

    await user.click(screen.getByRole("button", { name: "Edit value" }));
    const input = screen.getByRole("textbox", { name: "Edit value" });
    await user.clear(input);
    await user.type(input, "  New name  {Enter}");

    expect(handleSave).toHaveBeenCalledWith("New name");
    expect(screen.getByText("Old")).toBeInTheDocument();
  });

  it("cancels with Escape", async () => {
    const user = userEvent.setup();
    const handleCancel = vi.fn();

    render(<InlineEdit value="Old" onCancel={handleCancel} />);

    await user.click(screen.getByRole("button", { name: "Edit value" }));
    await user.type(
      screen.getByRole("textbox", { name: "Edit value" }),
      "Changed{Escape}",
    );

    expect(handleCancel).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("blocks saving when validation fails", async () => {
    const user = userEvent.setup();
    const handleSave = vi.fn();

    render(
      <InlineEdit
        value="Old"
        onSave={handleSave}
        validate={(next) => (next.length < 3 ? "Too short" : undefined)}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Edit value" }));
    const input = screen.getByRole("textbox", { name: "Edit value" });
    await user.clear(input);
    await user.type(input, "ab{Enter}");

    expect(handleSave).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("Too short");
  });

  it("waits for an async save and reports failures", async () => {
    const user = userEvent.setup();
    const handleSave = vi.fn().mockRejectedValue(new Error("Network error"));

    render(<InlineEdit value="Old" onSave={handleSave} />);

    await user.click(screen.getByRole("button", { name: "Edit value" }));
    await user.type(
      screen.getByRole("textbox", { name: "Edit value" }),
      "New{Enter}",
    );

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Network error");
    });
    expect(screen.getByRole("textbox")).toBeInTheDocument();
  });

  it("cancels when focus leaves the editor", async () => {
    const user = userEvent.setup();
    render(
      <>
        <InlineEdit value="Old" />
        <button type="button">Outside</button>
      </>,
    );

    await user.click(screen.getByRole("button", { name: "Edit value" }));
    await user.click(screen.getByRole("button", { name: "Outside" }));

    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("does not edit when disabled", async () => {
    const user = userEvent.setup();
    render(<InlineEdit value="Read only" disabled />);

    await user.click(screen.getByRole("button", { name: "Edit value" }));

    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });
});
