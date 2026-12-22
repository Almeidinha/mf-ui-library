import type { Meta, StoryObj } from "@storybook/react-vite";
import { Container } from "components/layout";

import { StepItem, Stepper } from "./stepper";

const baseSteps: StepItem[] = [
  {
    label: "Select campaign settings",
    description: "Choose your campaign basics",
    completed: true,
  },
  {
    label: "Create an ad group",
    optional: "Optional",
    description: "Define your audience and placements",
  },
  {
    label: "Create an ad",
    description: "Finish your creative setup",
  },
];

const meta: Meta<typeof Stepper> = {
  title: "Components/Stepper",
  component: Stepper,
  parameters: {
    docs: {
      description: {
        component: `
      Steppers communicate progress through a sequence of numbered steps.

      Use the main Stepper for multi-step flows such as onboarding, checkout, or setup.
      This story file focuses on the full Stepper component, including horizontal, vertical, error, and non-linear flows.
        `,
      },
    },
  },
  args: {
    activeStep: 1,
    orientation: "horizontal",
    alternativeLabel: false,
    nonLinear: false,
    steps: baseSteps,
  },
  argTypes: {
    steps: {
      description:
        "Ordered list of step definitions, including labels, optional descriptions, completion state, and optional vertical content.",
      control: false,
      table: {
        category: "Data",
      },
    },
    activeStep: {
      description: "Zero-based index of the currently active step.",
      table: {
        category: "State",
        defaultValue: { summary: "0" },
      },
    },
    orientation: {
      description:
        "Controls whether the stepper is rendered horizontally or vertically.",
      control: { type: "inline-radio" },
      options: ["horizontal", "vertical"],
      table: {
        category: "Layout",
        defaultValue: { summary: "horizontal" },
      },
    },
    alternativeLabel: {
      description:
        "Centers labels below the icons in horizontal mode instead of aligning them beside the connector row.",
      table: {
        category: "Layout",
        defaultValue: { summary: "false" },
      },
    },
    nonLinear: {
      description:
        "Allows navigation to any step without disabling future steps based on the active index.",
      table: {
        category: "Behavior",
        defaultValue: { summary: "false" },
      },
    },
    onStepClick: {
      description: "Called when a clickable step is selected.",
      control: false,
      table: {
        category: "Events",
      },
    },
    className: {
      description: "Optional class name applied to the stepper root.",
      table: {
        category: "Appearance",
      },
    },
    "aria-label": {
      description: "Accessible label applied to the stepper list.",
      table: {
        category: "Accessibility",
      },
    },
  },
};

export default meta;

type Story = StoryObj<typeof Stepper>;

export const Horizontal: Story = {
  parameters: {
    docs: {
      description: {
        story:
          "Default horizontal stepper layout for linear progress across a sequence.",
      },
    },
  },
  render: (args) => (
    <Container>
      <Stepper {...args} />
    </Container>
  ),
};
