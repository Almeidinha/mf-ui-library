import "components/molecules";

import type { Meta, StoryObj } from "@storybook/react-vite";
import { Box } from "components/layout";
import { safeCallback } from "helpers/safe-navigation";
import React from "react";
import { useArgs } from "storybook/internal/preview-api";

import { AlertBanner } from "./alert-banner";

type Variant = "neutral" | "info" | "success" | "warning" | "critical";

type AlertBannerStoryArgs = React.ComponentProps<typeof AlertBanner> & {
  variant?: Variant;
};

const meta: Meta<AlertBannerStoryArgs> = {
  title: "Components/AlertBanner",
  component: AlertBanner,
  parameters: {
    docs: {
      description: {
        component: `
Alert banners communicate important changes or persistent conditions.

Use \`info\`, \`success\`, \`warning\` or \`critical\` for the tone, and
\`primaryButtonLabel\`/\`secondaryButtonLabel\` with their handlers for actions.
Every prop is available in the controls below.
        `,
      },
    },
  },
  args: {
    variant: "neutral",
    open: true,
    dismissible: false,
    primaryButtonLabel: "",
    secondaryButtonLabel: "",
    children: "Lorem ipsum dolor sit amet.",
    onPrimaryAction: () => alert("Primary action clicked"),
    onSecondaryAction: () => alert("Secondary action clicked"),
    onClose: () => alert("Alert closed"),
  },
  argTypes: {
    dismissible: {
      description:
        "Shows a dismiss action so the banner can be closed manually.",
      control: "boolean",
      table: {
        defaultValue: { summary: "false" },
      },
    },
    open: {
      description: "Controls whether the alert banner is currently visible.",
      control: "boolean",
      table: {
        defaultValue: { summary: "true" },
      },
    },
    primaryButtonLabel: {
      description: "Label shown on the primary action button when provided.",
      control: "text",
      table: {
        defaultValue: { summary: '""' },
      },
    },
    secondaryButtonLabel: {
      description: "Label shown on the secondary action button when provided.",
      control: "text",
      table: {
        defaultValue: { summary: '""' },
      },
    },
    onPrimaryAction: {
      description: "Called when the primary action button is clicked.",
      action: "primary action",
      table: {
        defaultValue: { summary: "undefined" },
      },
    },
    onSecondaryAction: {
      description: "Called when the secondary action button is clicked.",
      action: "secondary action",
      table: {
        defaultValue: { summary: "undefined" },
      },
    },
    onClose: {
      description: "Called when the banner requests to close.",
      action: "close alert",
      table: {
        defaultValue: { summary: "undefined" },
      },
    },
    variant: {
      description: "Semantic style applied to the banner.",
      control: { type: "select" },
      options: ["neutral", "info", "success", "warning", "critical"],
      table: {
        defaultValue: { summary: "neutral" },
      },
    },
    children: {
      description: "Banner body content rendered inside the alert.",
      control: "text",
      table: {
        defaultValue: { summary: "" },
      },
    },
  },
  render: function Render(args) {
    const [{ open, onClose, variant }, updateArgs] =
      useArgs<AlertBannerStoryArgs>();

    const variantProp = variant ? { [variant]: true } : {};
    return (
      <Box style={{ width: "100%", minHeight: "120px" }}>
        <AlertBanner
          {...args}
          {...variantProp}
          open={open}
          onClose={() => {
            updateArgs({ open: false });
            safeCallback(onClose);
          }}
        >
          {args.children ||
            "Lorem ipsum dolor sit amet, consectetur adipiscing elit."}
        </AlertBanner>
      </Box>
    );
  },
} satisfies Meta<AlertBannerStoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
