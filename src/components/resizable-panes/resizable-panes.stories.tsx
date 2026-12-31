/* eslint-disable jsx-a11y/no-noninteractive-tabindex -- the scrollable demo pane needs a tab stop */
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Body, Heading4 } from "components/typography";
import { Gap, Padding } from "foundation/spacing";

import { ResizablePanes, ResizablePanesProps } from "./resizable-panes";

const paneStyle = {
  padding: Padding.m,
  height: "100%",
  boxSizing: "border-box",
  background: "var(--mfui-color-surface-default-muted)",
} as const;

const meta = {
  title: "Components/ResizablePanes",
  component: ResizablePanes,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `
Two panes with a draggable separator.

\`\`\`tsx
<ResizablePanes first={<Filters />} second={<Results />} defaultSize={30} />
\`\`\`

All sizes are percentages for the **first** pane. The second pane always
receives the remaining space, so there are no separate second-pane limits —
its range is derived from the first pane's: minimum = \`100 − maxSize\`,
maximum = \`100 − minSize\`. For example, \`minSize={25}\` and \`maxSize={60}\`
allow the first pane 25–60% and the second pane 40–75%. The separator also
supports arrow keys (Shift for 10% steps), Home/End and double-click to
reset. The root fills its container.
        `,
      },
    },
  },
  args: {
    first: (
      <div style={paneStyle}>
        <Heading4>Filters</Heading4>
        <Body muted>Drag the handle or focus it and use the arrow keys.</Body>
      </div>
    ),
    second: (
      <div
        role="region"
        aria-label="Results"
        style={{ ...paneStyle, height: "100%", overflow: "auto" }}
        tabIndex={0}
      >
        <Heading4>Results</Heading4>
        {Array.from({ length: 12 }, (_, index) => (
          <Body key={index}>Result row {index + 1}</Body>
        ))}
      </div>
    ),
    defaultSize: 50,
    minSize: 30,
    maxSize: 70,
    direction: "horizontal",
    storageKey: "",
    handleLabel: "Resize panes",
    disabled: false,
  },
  argTypes: {
    first: {
      description:
        "Content rendered in the first pane. Horizontal: left pane in LTR, right pane in RTL. Vertical: top pane.",
      control: false,
    },
    second: {
      description:
        "Content rendered in the second pane. It always receives the remaining space (100% minus the first pane's size), so its limits are derived from the first pane's: minimum = 100 − maxSize, maximum = 100 − minSize. There are no separate second-pane size props.",
      control: false,
    },
    direction: {
      description:
        "Layout direction. horizontal places the panes side by side; vertical stacks them with the first pane on top.",
      control: "inline-radio",
      options: ["horizontal", "vertical"],
      table: { defaultValue: { summary: "horizontal" } },
    },
    size: {
      description:
        "Controlled percentage (0–100) of the container taken by the first pane. When set, the component follows this value and you must update it from onSizeChange. Omit it to let the component manage the size internally (see defaultSize).",
      control: false,
    },
    defaultSize: {
      description:
        "Initial percentage taken by the first pane when uncontrolled, clamped between minSize and maxSize. Also the value restored by double-clicking the separator. Ignored while size is controlled, and overridden by a stored size when storageKey is set.",
      control: "number",
      table: { defaultValue: { summary: "30" } },
    },
    minSize: {
      description:
        "Minimum percentage taken by the first pane. Because the second pane gets the remainder, this also caps the second pane at 100 − minSize. E.g. minSize=25 lets the first pane shrink to 25% and the second grow to 75%.",
      control: "number",
      table: { defaultValue: { summary: "10" } },
    },
    maxSize: {
      description:
        "Maximum percentage taken by the first pane. Because the second pane gets the remainder, this also floors the second pane at 100 − maxSize. E.g. maxSize=60 keeps the first pane at or below 60% and the second at or above 40%.",
      control: "number",
      table: { defaultValue: { summary: "90" } },
    },
    onSizeChange: {
      description:
        "Called with the new first-pane percentage whenever the separator is dragged, moved with the keyboard, or reset by double-click. The reported size always respects minSize/maxSize.",
      control: false,
    },
    storageKey: {
      description:
        "When set, the first pane's percentage is saved to localStorage under this key on every change and restored (clamped to the current min/max) on mount, taking precedence over defaultSize. Storage failures are ignored gracefully.",
      control: "text",
      table: { defaultValue: { summary: "undefined" } },
    },
    handleLabel: {
      description: "Accessible name for the separator handle.",
      control: "text",
      table: { defaultValue: { summary: "Resize panes" } },
    },
    disabled: {
      description:
        "Disables dragging, keyboard resizing, and double-click reset. The separator is removed from the tab order and dimmed.",
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
    },
  },
  decorators: [
    (Story) => (
      <div
        style={{ height: 360, border: "1px solid #E5E7EB", borderRadius: 8 }}
      >
        <Story />
      </div>
    ),
  ],
  render: function Render(args) {
    return <ResizablePanes {...args} />;
  },
} satisfies Meta<ResizablePanesProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Persistent: Story = {
  args: {
    storageKey: "resizable-panes-story",
    defaultSize: 25,
  },
  render: (args) => (
    <div style={{ display: "grid", gap: Gap.xs }}>
      <Body muted>
        Drag the handle, reload the story and the size persists.
      </Body>
      <div style={{ height: 300 }}>
        <ResizablePanes {...args} />
      </div>
    </div>
  ),
};
