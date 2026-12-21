import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "components/molecules/button";
import { useState } from "react";

import { CommandPalette, type CommandPaletteItem } from ".";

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

type DemoProps = {
  initialOpen?: boolean;
  loading?: boolean;
};

function CommandPaletteDemo({
  initialOpen = false,
  loading = false,
}: DemoProps) {
  const [open, setOpen] = useState(initialOpen);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Open command palette</Button>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        items={items}
        loading={loading}
        hotkey
        onSelect={(item) => console.log("selected", item.id)}
      />
    </>
  );
}

const meta = {
  title: "Components/CommandPalette",
  component: CommandPaletteDemo,
  parameters: { layout: "centered" },
  args: { initialOpen: false, loading: false },
} satisfies Meta<typeof CommandPaletteDemo>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Open: Story = {
  args: { initialOpen: true },
};

export const Loading: Story = {
  args: { initialOpen: true, loading: true },
};
