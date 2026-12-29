import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconMinor } from "components/icon";
import { Tag } from "components/tag";

import { List, ListProps } from "./list";

type ListStoryArgs = ListProps & {
  /** Story-only: give the items onClick handlers (button semantics). */
  clickable?: boolean;
};

const meta: Meta<ListStoryArgs> = {
  title: "Components/List",
  component: List,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `

## How to use

\`\`\`tsx
import { List } from "@almeidinha/mf-ui/list";

<List aria-label="Reports">
  <List.Item primary="Q4 revenue" secondary="Updated 2h ago" />
  <List.Item primary="Churn" onClick={openChurn} />
</List>
\`\`\`

\`List.Item\` supports leading/trailing slots, secondary text, a selected
state and click handling. Children of an item render under the secondary text.
Use the \`dense\` /\`dividers\` controls for spacing, and the story-only
\`clickable\` control to preview items as buttons (the last row also becomes
disabled in that mode).

        `,
      },
    },
  },
  args: {
    dense: false,
    dividers: false,
    "aria-label": "Reports",
    clickable: false,
  },
  argTypes: {
    dense: { control: "boolean" },
    dividers: { control: "boolean" },
    "aria-label": { control: "text" },
    children: { control: false },
    clickable: {
      description:
        "Story-only: render the items with onClick handlers (buttons); the selected row becomes disabled.",
      control: "boolean",
      table: {
        category: "Story controls",
        defaultValue: { summary: "false" },
      },
    },
  },
  render: function Render({ clickable, ...args }) {
    const onClick = clickable ? () => undefined : undefined;

    return (
      <div style={{ width: "100%", maxWidth: 360 }}>
        <List {...args}>
          <List.Item
            primary="Q4 revenue"
            secondary="Updated 2 hours ago"
            leading={<IconMinor.ChartPieSimple />}
            trailing={
              clickable ? <IconMinor.ChevronRightSolid /> : <Tag>Draft</Tag>
            }
            onClick={onClick}
          />
          <List.Item
            primary="Churn by region"
            secondary="Updated yesterday"
            leading={<IconMinor.ChartPieSimple />}
            onClick={onClick}
          />
          <List.Item
            primary="Active users"
            secondary="Updated 3 days ago"
            leading={<IconMinor.User />}
            selected
            onClick={onClick}
            disabled={clickable}
          />
        </List>
      </div>
    );
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
