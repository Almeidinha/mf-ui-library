import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconMinor } from "components/icon";

import { Breadcrumbs, BreadcrumbsProps } from "./breadcrumbs";

const meta = {
  title: "Components/Breadcrumbs",
  component: Breadcrumbs,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
A navigational trail.

\`\`\`tsx
<Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Reports" }]} />
\`\`\`

The last item is the current page. Items with \`href\` render links, items with
\`onClick\` render buttons, and \`maxItems\` collapses long trails.
        `,
      },
    },
  },
  args: {
    items: [
      { label: "Home", href: "/" },
      { label: "Reports", href: "/reports" },
      { label: "Q4 revenue" },
    ],
    maxItems: undefined,
  },
  argTypes: {
    items: { control: "object" },
    separator: { control: false },
    maxItems: {
      control: { type: "number", min: 2 },
      description: "Collapses the middle items when the trail is longer.",
    },
  },
} satisfies Meta<BreadcrumbsProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const WithIcons: Story = {
  args: {
    items: [
      { label: "Home", href: "/", icon: <IconMinor.Bookmark /> },
      { label: "Reports", href: "/reports", icon: <IconMinor.Bars /> },
      { label: "Q4 revenue" },
    ],
  },
};

export const Collapsed: Story = {
  args: {
    maxItems: 3,
    items: [
      { label: "Home", href: "/" },
      { label: "Reports", href: "/reports" },
      { label: "2025", href: "/reports/2025" },
      { label: "Q4", href: "/reports/2025/q4" },
      { label: "Revenue" },
    ],
  },
};
