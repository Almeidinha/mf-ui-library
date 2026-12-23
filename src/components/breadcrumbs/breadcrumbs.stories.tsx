import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconMinor } from "components/icon";
import type { ReactNode } from "react";

import { Breadcrumbs, BreadcrumbsProps } from "./breadcrumbs";

type SeparatorOption = "default" | "slash" | "dot" | "chevron" | "arrow";

const SEPARATORS: Record<SeparatorOption, ReactNode> = {
  default: undefined,
  slash: "/",
  dot: "•",
  chevron: <IconMinor.ChevronRightSolid />,
  arrow: <IconMinor.ArrowRight />,
};

type BreadcrumbsStoryArgs = BreadcrumbsProps & {
  icons?: boolean;
  separatorOption?: SeparatorOption;
};

const meta = {
  title: "Components/Breadcrumbs",
  component: Breadcrumbs,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
A navigational trail.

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
      { label: "2025", href: "/reports/2025" },
      { label: "Q4", href: "/reports/2025/q4" },
      { label: "Revenue" },
    ],
    maxItems: undefined,
    icons: false,
    separatorOption: "default",
  },
  argTypes: {
    items: { control: "object" },
    separator: {
      control: false,
      description:
        "Custom separator node. Use the Controls-only separator option in Storybook.",
    },
    maxItems: {
      control: { type: "number", min: 2 },
      description: "Collapses the middle items when the trail is longer.",
    },
    icons: {
      description:
        "Adds icons to the first trail items. Storybook-only prop for testing; it is not a Breadcrumbs prop.",
      table: {
        category: "Controls only",
        defaultValue: { summary: "false" },
      },
    },
    separatorOption: {
      description:
        'Picks the separator to render. "default" passes no separator, so Breadcrumbs uses its built-in arrow. Storybook-only prop.',
      control: "select",
      options: ["default", "slash", "dot", "chevron", "arrow"],
      table: {
        category: "Controls only",
        defaultValue: { summary: "default" },
      },
    },
  },
  render: function Render({ icons, separatorOption = "default", ...args }) {
    const items = icons
      ? args.items.map((item, index) =>
          index > 1
            ? item
            : {
                ...item,
                icon: index === 0 ? <IconMinor.Bookmark /> : <IconMinor.Bars />,
              },
        )
      : args.items;

    return (
      <Breadcrumbs
        {...args}
        items={items}
        separator={SEPARATORS[separatorOption]}
      />
    );
  },
} satisfies Meta<BreadcrumbsStoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
