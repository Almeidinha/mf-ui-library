import type { Meta, StoryObj } from "@storybook/react-vite";

import { Menubar, MenubarProps } from "./menubar";

const meta = {
  title: "Components/Menubar",
  component: Menubar,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `

## How to use

\`\`\`tsx
import { Menubar } from "@almeidinha/mf-ui/menubar";

<Menubar
  aria-label="Editor"
  menus={[
    {
      value: "file",
      label: "File",
      items: [
        { label: "New report", onClick: create, shortcut: "⌘N" },
        { label: "Export", disabled: true },
      ],
    },
  ]}
/>
\`\`\`

A horizontal application menu. Each menu opens a portalled dropdown with
arrow-key navigation, Escape to close and focus returned to the trigger.
Items support shortcuts, disabled state and separators.

        `,
      },
    },
  },
  args: {
    "aria-label": "Editor",
    menus: [
      {
        value: "file",
        label: "File",
        items: [
          { label: "New report", shortcut: "⌘N", onClick: () => undefined },
          { label: "Open", shortcut: "⌘O", onClick: () => undefined },
          { label: "Save", shortcut: "⌘S", onClick: () => undefined },
          { separator: true },
          { label: "Export as CSV", onClick: () => undefined },
          { label: "Publish", disabled: true },
        ],
      },
      {
        value: "edit",
        label: "Edit",
        items: [
          { label: "Undo", shortcut: "⌘Z", onClick: () => undefined },
          { label: "Redo", shortcut: "⇧⌘Z", onClick: () => undefined },
          { separator: true },
          { label: "Duplicate", onClick: () => undefined },
        ],
      },
      {
        value: "view",
        label: "View",
        items: [
          { label: "Toggle sidebar", onClick: () => undefined },
          { label: "Full screen", shortcut: "F11", onClick: () => undefined },
        ],
      },
      {
        value: "help",
        label: "Help",
        disabled: true,
        items: [{ label: "Documentation" }],
      },
    ],
  },
  argTypes: {
    menus: { control: "object" },
  },
  render: function Render(args) {
    return <Menubar aria-label={args["aria-label"]} menus={args.menus} />;
  },
} satisfies Meta<MenubarProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
