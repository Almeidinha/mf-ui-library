import { render, screen } from "@testing-library/react";
import { InputField } from "components/input-field";
import { describe, expect, it } from "vitest";

import { FormField } from "./form-field";

describe("FormField", () => {
  it("associates the label with the control", () => {
    render(
      <FormField label="Email">
        <input />
      </FormField>,
    );

    expect(screen.getByLabelText("Email")).toBeInTheDocument();
  });

  it("marks required fields", () => {
    render(
      <FormField label="Email" required>
        <input />
      </FormField>,
    );

    expect(screen.getByLabelText(/Email/)).toBeRequired();
  });

  it("connects description and error through aria attributes", () => {
    render(
      <FormField
        label="Email"
        description="We never share it."
        error="Email is required"
      >
        <input />
      </FormField>,
    );

    const input = screen.getByLabelText("Email");
    expect(input).toHaveAccessibleDescription(
      "We never share it. Email is required",
    );
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAttribute(
      "aria-errormessage",
      input.getAttribute("aria-describedby")?.split(" ")[1],
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Email is required");
  });

  it("keeps an id already set on the control", () => {
    render(
      <FormField label="Email">
        <input id="custom-id" />
      </FormField>,
    );

    expect(screen.getByLabelText("Email")).toHaveAttribute("id", "custom-id");
  });

  it("forwards disabled state to the control", () => {
    render(
      <FormField label="Email" disabled>
        <input />
      </FormField>,
    );

    expect(screen.getByLabelText("Email")).toBeDisabled();
  });

  it("works with InputField", () => {
    render(
      <FormField label="Name" error="Name is required">
        <InputField />
      </FormField>,
    );

    const input = screen.getByLabelText("Name");
    expect(input).toBeInTheDocument();
    expect(input).toHaveAttribute("aria-invalid", "true");
  });

  it("leaves a single label associated with an InputField control", () => {
    render(
      <FormField label="Name">
        <InputField />
      </FormField>,
    );

    const input = screen.getByRole<HTMLInputElement>("textbox");
    // Regression: InputField rendered an empty wrapping <label> even
    // without a label prop, giving the control two labels (axe
    // form-field-multiple-labels).
    expect(input.labels).toHaveLength(1);
  });
});
