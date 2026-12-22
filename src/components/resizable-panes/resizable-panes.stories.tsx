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

## How to use

\`\`\`tsx
import { ResizablePanes } from "@almeidinha/mf-ui/resizable-panes";

<ResizablePanes
  first={<Filters />}
  second={<Results />}
  defaultSize={30}
  storageKey="report-layout"
/>
\`\`\`

Sizes are percentages for the first pane. Drag the separator, use the arrow keys
(Shift for 10% steps, Home/End for the limits), or double-click to reset.
Arrows follow the writing direction. The root fills its container, so give the
parent an explicit height.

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
    defaultSize: 30,
    minSize: 10,
    maxSize: 90,
    direction: "horizontal",
  },
  argTypes: {
    first: { control: false },
    second: { control: false },
    onSizeChange: { control: false },
    size: { control: false },
    direction: { control: "inline-radio", options: ["horizontal", "vertical"] },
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
} satisfies Meta<ResizablePanesProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const Vertical: Story = {
  args: {
    direction: "vertical",
    defaultSize: 40,
  },
};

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
