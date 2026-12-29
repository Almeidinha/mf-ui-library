import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/internal/preview-api";

import { InlineEdit, InlineEditProps } from "./inline-edit";

type InlineEditStoryArgs = InlineEditProps & {
  /** Story-only: preview a validation rule that can block saving. */
  simulateValidation?: "none" | "tooShort";
  /** Story-only: preview immediate, delayed, or failing saves. */
  simulateSave?: "immediate" | "delayed" | "throw";
};

const meta: Meta<InlineEditStoryArgs> = {
  title: "Components/InlineEdit",
  component: InlineEdit,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `

## How to use

\`\`\`tsx
import { InlineEdit } from "@almeidinha/mf-ui/inline-edit";

<InlineEdit
  value={name}
  label="Report name"
  onSave={(next) => api.rename(next)}
/>
\`\`\`

Enter saves, Escape cancels, and moving focus out of the editor cancels.
\`validate\` can block saving with an error message; an async \`onSave\` keeps the
editor in a disabled state until it settles and shows a thrown error. Edit the
value, then use the \`simulateValidation\` / \`simulateSave\` story controls to
preview those paths.

        `,
      },
    },
  },
  args: {
    value: "Quarterly revenue report",
    label: "Report name",
    placeholder: "Enter a name",
    disabled: false,
    defaultEditing: false,
    editLabel: undefined,
    saveLabel: "Save",
    cancelLabel: "Cancel",
    simulateValidation: "none",
    simulateSave: "immediate",
  },
  argTypes: {
    value: { control: "text" },
    label: { control: "text" },
    placeholder: { control: "text" },
    disabled: { control: "boolean" },
    defaultEditing: {
      description:
        "Starts in editing mode. Initial-only prop; the story remounts on toggle so the control previews it live.",
      control: "boolean",
    },
    editLabel: {
      description: "Accessible label for the edit button. Defaults to `label`.",
      control: "text",
      table: {
        category: "Accessibility",
        defaultValue: { summary: "undefined" },
      },
    },
    saveLabel: {
      description: "Accessible label for the save button.",
      control: "text",
      table: {
        category: "Accessibility",
        defaultValue: { summary: "Save" },
      },
    },
    cancelLabel: {
      description: "Accessible label for the cancel button.",
      control: "text",
      table: {
        category: "Accessibility",
        defaultValue: { summary: "Cancel" },
      },
    },
    onSave: { control: false },
    onCancel: { control: false },
    validate: { control: false },
    simulateValidation: {
      description:
        "Story-only: apply a validation rule that blocks saving short values.",
      control: { type: "radio" },
      options: ["none", "tooShort"],
      table: {
        category: "Story controls",
        defaultValue: { summary: "none" },
      },
    },
    simulateSave: {
      description:
        "Story-only: preview immediate, delayed (800ms), or failing saves.",
      control: { type: "radio" },
      options: ["immediate", "delayed", "throw"],
      table: {
        category: "Story controls",
        defaultValue: { summary: "immediate" },
      },
    },
  },
  render: function Render(args) {
    const [{ value }, updateArgs] = useArgs<InlineEditStoryArgs>();
    const { simulateValidation, simulateSave, validate, onSave, ...rest } =
      args;

    const handleValidate =
      simulateValidation === "tooShort"
        ? (next: string) =>
            next.length < 3 ? "Name must be at least 3 characters" : undefined
        : validate;

    const handleSave = async (next: string) => {
      if (simulateSave === "delayed") {
        await new Promise((resolve) => setTimeout(resolve, 800));
      }

      if (simulateSave === "throw") {
        throw new Error("Could not save changes");
      }

      await onSave?.(next);
      updateArgs({ value: next });
    };

    return (
      <InlineEdit
        // defaultEditing is initial-only (useState), so remount on toggle
        // for the control to preview editing mode.
        key={String(args.defaultEditing)}
        {...rest}
        value={value}
        validate={handleValidate}
        onSave={handleSave}
      />
    );
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
