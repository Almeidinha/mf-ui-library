import type { Meta, StoryObj } from "@storybook/react-vite";
import { Box } from "components/layout";
import { Button } from "components/molecules/button";
import { useArgs } from "storybook/internal/preview-api";

import {
  CommandPalette,
  type CommandPaletteItem,
  CommandPaletteProps,
} from ".";

const items: CommandPaletteItem[] = [
  {
    id: "new-report",
    label: "New report",
    description: "Start a blank report",
    group: "Create",
    shortcut: "⌘N",
    keywords: ["add", "dashboard"],
  },
  {
    id: "new-dashboard",
    label: "New dashboard",
    group: "Create",
    shortcut: "⌘D",
  },
  {
    id: "open-settings",
    label: "Open settings",
    description: "Workspace preferences",
    group: "Navigate",
    shortcut: "⌘,",
  },
  {
    id: "invite",
    label: "Invite teammate",
    group: "Navigate",
  },
  {
    id: "delete-workspace",
    label: "Delete workspace",
    description: "Requires an owner role",
    group: "Danger",
    disabled: true,
  },
];

const meta = {
  title: "Components/CommandPalette",
  component: CommandPalette,
  parameters: { layout: "centered" },
  args: {
    open: false,
    loading: false,
    items,
    emptyText: "No results found",
    loadingText: "Loading...",
    placeholder: "Type a command or search...",
    maxWidth: "md",
    onOpenChange: () => {},
    onSelect: () => {},
    hotkey: false,
  },
  argTypes: {
    open: {
      description: "Whether the command palette is initially open.",
      table: {
        category: "State",
        defaultValue: {
          summary: "false",
        },
      },
    },
    loading: {
      description:
        "Whether the command palette is in a loading state. When true, a loading indicator is shown.",
      table: {
        category: "State",
        defaultValue: {
          summary: "false",
        },
      },
    },
    emptyText: {
      description:
        "The text to display when there are no items to show in the command palette.",
      table: {
        category: "Content",
        defaultValue: {
          summary: "No results found",
        },
      },
    },
    loadingText: {
      description:
        "The text to display when the command palette is in a loading state.",
      table: {
        category: "Content",
        defaultValue: {
          summary: "Loading...",
        },
      },
    },
    placeholder: {
      description: "The text to display in the command palette input field.",
      table: {
        category: "Content",
        defaultValue: {
          summary: "Type a command or search...",
        },
      },
    },
    maxWidth: {
      description: "The maximum width of the command palette.",
      control: { type: "select" },
      options: ["sm", "md", "lg", "xl"],
      table: {
        category: "Layout",
        defaultValue: {
          summary: "md",
        },
      },
    },
    hotkey: {
      description: "Whether to enable hotkey functionality.",
      table: {
        category: "Behavior",
        defaultValue: {
          summary: "false",
        },
      },
    },
    onOpenChange: {
      description:
        "Callback function that is called when the open state of the command palette changes.",
      table: {
        category: "Events",
      },
    },
    onSelect: {
      description:
        "Callback function that is called when an item is selected from the command palette.",
      table: {
        category: "Events",
      },
    },
    filter: {
      description:
        "Optional custom filter function to filter the items based on the input value.",
      table: {
        category: "Behavior",
      },
    },
    footer: {
      description:
        "Optional custom footer component to render at the bottom of the command palette.",
      table: {
        category: "Content",
      },
    },
  },
  render: function Render(args) {
    const [{ open }, updateArgs] = useArgs<CommandPaletteProps>();

    return (
      <Box>
        <Button onClick={() => updateArgs({ open: true })}>
          Open command palette
        </Button>
        <CommandPalette
          {...args}
          open={open}
          onOpenChange={() => updateArgs({ open: !open })}
          hotkey
          onSelect={(item) => {
            updateArgs({ open: false });
            console.log("selected", item.id);
          }}
        />
      </Box>
    );
  },
} satisfies Meta<typeof CommandPalette>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
