import { render, screen } from "@testing-library/react";

import { Card, CardV2 } from "./index";

it("keeps loose children beside sections", () => {
  render(
    <Card heading="Current">
      <Card.Section>Current section</Card.Section>
      <span>Current loose</span>
    </Card>,
  );

  expect(screen.getByRole("heading", { name: "Current" })).toBeInTheDocument();
  expect(screen.getByText("Current section")).toBeInTheDocument();
  expect(screen.getByText("Current loose")).toBeInTheDocument();
});

it("exposes the same implementation as CardV2", () => {
  expect(Card).toBe(CardV2);
});
