import type { Meta, StoryObj } from "@storybook/react-vite";
import { InputField } from "components/input-field";
import { Button } from "components/molecules";

import { Card, LeftRightCard } from "./index";

const meta = {
  title: "Components/Card",
  component: Card,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
Cards group related content into one surface.

\`\`\`tsx
import { Card } from "@almeidinha/mf-ui";

<Card heading="Customer">
  <Card.Section heading="Details">...</Card.Section>
  <Card.Controls>
    <Button>Save</Button>
  </Card.Controls>
</Card>
\`\`\`

Slots (\`Section\`, \`Controls\`, \`HeadingAction\`, \`AlertBanner\`) render in a fixed place regardless of where they appear in the JSX.
        `,
      },
    },
  },
  args: {
    heading: "Card Heading",
    children: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
  },
  argTypes: {
    heading: {
      description: "Optional heading displayed at the top of the card.",
      table: { category: "Content" },
    },
    children: {
      description: "Card body content.",
      table: { category: "Content" },
    },
  },
  render: function Render(args) {
    return <Card {...args} />;
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Slots: Story = {
  render: () => (
    <Card heading="Card with every slot">
      <Card.AlertBanner info>
        AlertBanner renders above the heading.
      </Card.AlertBanner>

      <Card.HeadingAction>
        <Button>Deactivate</Button>
      </Card.HeadingAction>

      <Card.Section heading="Section one">
        Section content
        <Card.HeadingAction>
          <Button>Action</Button>
        </Card.HeadingAction>
      </Card.Section>

      <Card.Section heading="Section two">Another section</Card.Section>

      <Card.Controls>
        <Button>Cancel</Button>
        <Button variant="primary">Confirm</Button>
      </Card.Controls>
    </Card>
  ),
};

export const LeftRightCardExample: Story = {
  render: () => (
    <LeftRightCard
      heading="Personal Information"
      helpText="This information will be seen by whoever is viewing this card."
    >
      <LeftRightCard.Right>
        <form id="left-right-card-form" onSubmit={(e) => e.preventDefault()}>
          <InputField label="First name" />
          <InputField label="Last name" />
          <InputField type="email" required label="Email" />
        </form>
      </LeftRightCard.Right>
      <LeftRightCard.Controls>
        <Button>Cancel</Button>
        <Button form="left-right-card-form" type="submit" variant="primary">
          Confirm
        </Button>
      </LeftRightCard.Controls>
    </LeftRightCard>
  ),
};
