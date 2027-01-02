import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { withThemeProvider } from "theme/theme";
import { vi } from "vitest";

import { TextArea } from "./index";

describe("TextArea Component", () => {
  it("should render TextArea with given Text", () => {
    render(<TextArea value="Bob" />);

    const textArea = screen.getByRole("textbox");
    expect(textArea).toBeInTheDocument();
    expect(textArea).toHaveValue("Bob");
  });
  it("should handle onChange event", async () => {
    const onChangeMock = vi.fn();
    const user = userEvent.setup();
    render(<TextArea data-testid="text-area" onChange={onChangeMock} />);
    const textArea = screen.getByRole("textbox");

    expect(textArea).toBeInTheDocument();
    await user.type(textArea, "Doug");

    expect(onChangeMock).toHaveBeenCalled();
    expect(onChangeMock).toHaveBeenLastCalledWith("Doug");
  });
  it("should display a label when provided", () => {
    const labelText = "Ted";
    render(<TextArea label={labelText} />);
    expect(screen.getByText(labelText)).toBeInTheDocument();
  });

  it("associates the label with the textbox", () => {
    render(<TextArea label="Description" />);
    expect(
      screen.getByRole("textbox", { name: "Description" }),
    ).toBeInTheDocument();
  });

  it("renders errorText below and wires aria attributes", () => {
    render(
      <TextArea label="Description" errorText="Description is required" />,
    );

    const textArea = screen.getByRole("textbox");
    const errorId = textArea.getAttribute("aria-errormessage");

    expect(screen.getByText("Description is required")).toBeInTheDocument();
    expect(textArea).toHaveAttribute("aria-invalid", "true");
    expect(textArea.getAttribute("aria-describedby")).toContain(errorId);
    expect(document.getElementById(errorId ?? "")).toHaveTextContent(
      "Description is required",
    );
  });

  it("treats an empty label as no label (aria-label still names the field)", () => {
    const { container } = render(<TextArea label="" aria-label="Notes" />);

    expect(screen.getByRole("textbox", { name: "Notes" })).toBeInTheDocument();
    expect(container.querySelector("label")).not.toBeInTheDocument();
  });

  it("ignores a whitespace-only errorText", () => {
    render(<TextArea errorText="   " />);

    expect(screen.getByRole("textbox")).not.toHaveAttribute("aria-invalid");
  });

  it("forwards rows to the textarea", () => {
    render(<TextArea rows={3} />);

    expect(screen.getByRole("textbox")).toHaveAttribute("rows", "3");
  });

  it("should expose invalid state when invalid prop is true", () => {
    render(withThemeProvider(<TextArea invalid />));

    const textArea = screen.getByRole("textbox");
    expect(textArea).toHaveAttribute("aria-invalid", "true");
  });
});
