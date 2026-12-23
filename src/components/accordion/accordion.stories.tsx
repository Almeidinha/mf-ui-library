import type { Meta, StoryObj } from "@storybook/react-vite";
import { Caption } from "components/typography";

import {
  Accordion,
  AccordionActions,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
} from ".";

type AccordionStoryArgs = {
  type: "single" | "multiple";
  collapsible?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  unmountOnExit?: boolean;
  iconPosition?: "start" | "end";
  variant?: "outlined" | "filled" | "ghost";
  size?: "sm" | "md" | "lg";
  hasDividers?: boolean;
  /** Storybook-only: disables the last item. Not an Accordion prop. */
  lastItemDisabled?: boolean;
};

function renderAccordionItems(lastItemDisabled: boolean) {
  return (
    <>
      <AccordionItem value="overview">
        <AccordionHeader
          subtitle="Summary, owners, and business context"
          actions={<Caption>Beta</Caption>}
        >
          Overview
        </AccordionHeader>
        <AccordionPanel>
          This section gives a high-level summary of the initiative, its scope,
          and the teams currently involved.
          <AccordionActions style={{ marginTop: 12 }}>
            <Caption>Last updated 2 hours ago</Caption>
          </AccordionActions>
        </AccordionPanel>
      </AccordionItem>

      <AccordionItem value="implementation">
        <AccordionHeader subtitle="API boundaries, dependencies, and rollout">
          Implementation details
        </AccordionHeader>
        <AccordionPanel>
          Capture the technical approach here, including migration notes,
          dependency impacts, and any rollout sequencing that matters.
          <AccordionActions style={{ marginTop: 12 }}>
            <Caption>Owner: Design Systems</Caption>
          </AccordionActions>
        </AccordionPanel>
      </AccordionItem>

      <AccordionItem value="support" disabled={lastItemDisabled}>
        <AccordionHeader subtitle="Disabled item example">
          Support plan
        </AccordionHeader>
        <AccordionPanel>
          This panel is intentionally disabled to demonstrate non-interactive
          accordion items.
        </AccordionPanel>
      </AccordionItem>
    </>
  );
}

/**
 * The Accordion props are a single/multiple union, so the demo branches
 * instead of spreading a computed `type` through the union.
 */
function AccordionDemo({
  type = "single",
  collapsible = true,
  lastItemDisabled = true,
  ...args
}: AccordionStoryArgs) {
  const items = renderAccordionItems(lastItemDisabled);

  if (type === "multiple") {
    return (
      <Accordion
        type="multiple"
        disabled={args.disabled}
        readOnly={args.readOnly}
        unmountOnExit={args.unmountOnExit}
        iconPosition={args.iconPosition}
        variant={args.variant}
        size={args.size}
        hasDividers={args.hasDividers}
      >
        {items}
      </Accordion>
    );
  }

  return (
    <Accordion
      type="single"
      collapsible={collapsible}
      disabled={args.disabled}
      readOnly={args.readOnly}
      unmountOnExit={args.unmountOnExit}
      iconPosition={args.iconPosition}
      variant={args.variant}
      size={args.size}
      hasDividers={args.hasDividers}
    >
      {items}
    </Accordion>
  );
}

const meta = {
  title: "Components/Accordion",
  component: AccordionDemo,
  parameters: {
    layout: "padded",
  },
  args: {
    type: "single",
    collapsible: true,
    disabled: false,
    readOnly: false,
    unmountOnExit: false,
    iconPosition: "end",
    variant: "outlined",
    size: "md",
    hasDividers: true,
    lastItemDisabled: true,
  },
  argTypes: {
    type: {
      description: "Selects single-open or multi-open accordion behavior.",
      control: { type: "radio" },
      options: ["single", "multiple"],
      table: {
        category: "Behavior",
        defaultValue: { summary: "single" },
      },
    },
    collapsible: {
      description:
        "Allows closing the currently open item in single mode. Not used in multiple mode.",
      table: {
        category: "Single mode only",
        defaultValue: { summary: "true" },
      },
    },
    disabled: {
      description: "Disables all accordion items and prevents interaction.",
      table: {
        category: "State",
        defaultValue: { summary: "false" },
      },
    },
    readOnly: {
      description:
        "Keeps the accordion focusable but prevents expanding or collapsing items.",
      table: {
        category: "State",
        defaultValue: { summary: "false" },
      },
    },
    unmountOnExit: {
      description:
        "Unmounts panel content after it finishes collapsing instead of keeping it hidden in the DOM.",
      table: {
        category: "Behavior",
        defaultValue: { summary: "false" },
      },
    },
    iconPosition: {
      description: "Places the expand icon before or after the header content.",
      control: { type: "radio" },
      options: ["start", "end"],
      table: {
        category: "Appearance",
        defaultValue: { summary: "end" },
      },
    },
    variant: {
      description: "Selects the container treatment for the accordion surface.",
      control: { type: "radio" },
      options: ["outlined", "filled", "ghost"],
      table: {
        category: "Appearance",
        defaultValue: { summary: "outlined" },
      },
    },
    size: {
      description:
        "Adjusts header spacing, panel spacing, and typography scale.",
      control: { type: "radio" },
      options: ["sm", "md", "lg"],
      table: {
        category: "Appearance",
        defaultValue: { summary: "md" },
      },
    },
    hasDividers: {
      description: "Adds separators between accordion items.",
      table: {
        category: "Appearance",
        defaultValue: { summary: "true" },
      },
    },
    lastItemDisabled: {
      description:
        "Disables the last item. Storybook-only prop for testing; it is not an Accordion prop.",
      table: {
        category: "Controls only",
        defaultValue: { summary: "true" },
      },
    },
  },
} satisfies Meta<AccordionStoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
