import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { InputField } from "./index";

describe("InputField", () => {
  describe("the inner input element", () => {
    it("should receive nice html props", () => {
      render(
        <InputField
          value="value"
          onChange={() => undefined}
          type="text"
          label="Label"
          placeholder="placeholder"
        />,
      );

      expect(screen.getByRole("textbox")).toBeInTheDocument();
      expect(screen.getByPlaceholderText("placeholder")).toBeInTheDocument();
      expect(screen.getByDisplayValue("value")).toBeInTheDocument();
    });

    it("should call the onChange callback on change events", async () => {
      const handleChange = vi.fn();
      const user = userEvent.setup();

      render(<InputField value="value" onChange={handleChange} />);

      await user.type(screen.getByRole("textbox"), "hello");

      expect(handleChange).toHaveBeenCalledTimes(5);
    });
  });

  describe("Label", () => {
    it("should render when given", () => {
      render(<InputField label="Label" />);

      expect(screen.getByLabelText("Label")).toBeInTheDocument();
    });

    it("should not render when not given", () => {
      render(<InputField />);

      expect(screen.queryByLabelText("Label")).not.toBeInTheDocument();
    });

    it("renders no label element when not given", () => {
      const { container } = render(<InputField />);

      expect(container.querySelector("label")).toBeNull();
    });

    it("associates exactly one label with the input when given", () => {
      render(<InputField label="Label" />);

      const input = screen.getByLabelText<HTMLInputElement>("Label");
      expect(input.labels).toHaveLength(1);
    });

    it("renders a single label element with label, prefix and suffix", () => {
      const { container } = render(
        <InputField label="Label" prefix="$" suffix="AUD" />,
      );

      expect(container.querySelectorAll("label")).toHaveLength(1);
      expect(screen.getByRole<HTMLInputElement>("textbox").labels).toHaveLength(
        1,
      );
    });

    it("does not add a label when Label slot has no label text", () => {
      render(
        <InputField.Label helpText="Hint">
          <InputField label="Age" />
        </InputField.Label>,
      );

      expect(
        screen.getByLabelText<HTMLInputElement>("Age").labels,
      ).toHaveLength(1);
    });

    it("labels the inner field when Label slot provides the text", () => {
      render(
        <InputField.Label label="Age">
          <InputField />
        </InputField.Label>,
      );

      expect(
        screen.getByLabelText<HTMLInputElement>("Age").labels,
      ).toHaveLength(1);
    });
  });

  describe("ErrorText", () => {
    it("renders the message below and wires aria attributes", () => {
      render(<InputField label="Email" errorText="Email is required" />);

      const input = screen.getByRole("textbox");
      const errorId = input.getAttribute("aria-errormessage");

      expect(screen.getByText("Email is required")).toBeInTheDocument();
      expect(input).toHaveAttribute("aria-invalid", "true");
      expect(errorId).toBeTruthy();
      expect(input.getAttribute("aria-describedby")).toContain(errorId);
      expect(document.getElementById(errorId ?? "")).toHaveTextContent(
        "Email is required",
      );
    });

    it("preserves a consumer aria-describedby", () => {
      render(
        <InputField aria-describedby="hint" errorText="Email is required" />,
      );

      const input = screen.getByRole("textbox");
      expect(input.getAttribute("aria-describedby")).toContain("hint");
      expect(input.getAttribute("aria-describedby")).toContain(
        input.getAttribute("aria-errormessage"),
      );
    });

    it("does not render or imply invalid when not given", () => {
      render(<InputField label="Email" />);

      const input = screen.getByRole("textbox");
      expect(input).not.toHaveAttribute("aria-invalid");
      expect(input).not.toHaveAttribute("aria-errormessage");
      expect(screen.queryByText("Email is required")).not.toBeInTheDocument();
    });
  });

  describe("Autofill", () => {
    it("emits a -webkit-autofill override matching the field background", () => {
      render(<InputField label="Email" />);

      const cssText = [...document.querySelectorAll("style")]
        .map((style) => style.textContent)
        .join("\n");

      expect(cssText).toContain("-webkit-autofill");
      expect(cssText).toContain("-webkit-box-shadow");
    });
  });

  describe("Prefix", () => {
    it("should render when given", () => {
      render(<InputField prefix="$" />);

      expect(screen.getByText("$")).toBeInTheDocument();
    });

    it("should not render when not given", () => {
      render(<InputField />);

      expect(screen.queryByText("$")).not.toBeInTheDocument();
    });
  });

  describe("Suffix", () => {
    it("should render when given", () => {
      render(<InputField suffix="%" />);

      expect(screen.getByText("%")).toBeInTheDocument();
    });

    it("should not render when not given", () => {
      render(<InputField />);

      expect(screen.queryByText("&")).not.toBeInTheDocument();
    });
  });

  describe("Slots", () => {
    it("should render the Icon slot", () => {
      render(
        <InputField>
          <InputField.Icon>Icon</InputField.Icon>
        </InputField>,
      );

      expect(screen.getByText("Icon")).toBeInTheDocument();
    });

    it("should render the Controls slot", () => {
      render(
        <InputField>
          <InputField.Controls>Controls</InputField.Controls>
        </InputField>,
      );

      expect(screen.getByText("Controls")).toBeInTheDocument();
    });

    it("should not render other kinds of children", () => {
      render(
        <InputField>
          <div>Other Children</div>
        </InputField>,
      );

      expect(screen.queryByText("Other Children")).not.toBeInTheDocument();
    });
  });
});
