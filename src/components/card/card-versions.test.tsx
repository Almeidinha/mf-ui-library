import { render, screen } from "@testing-library/react";

import { Card } from "./card";
import { Card as CardV2 } from "./v2/card";

it("preserves the legacy loose-child contract while V2 retains loose content beside sections", () => {
  render(
    <>
      <Card heading="Legacy">
        <Card.Section>Legacy section</Card.Section>
        <span>Legacy loose</span>
      </Card>
      <CardV2 heading="Current">
        <CardV2.Section>Current section</CardV2.Section>
        <span>Current loose</span>
      </CardV2>
    </>,
  );
  expect(screen.getByRole("region", { name: "Legacy" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Current" })).toBeInTheDocument();
  expect(screen.queryByText("Legacy loose")).not.toBeInTheDocument();
  expect(screen.getByText("Current loose")).toBeInTheDocument();
});
