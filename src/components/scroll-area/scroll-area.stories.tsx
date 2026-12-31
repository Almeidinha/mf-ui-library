import type { Meta, StoryObj } from "@storybook/react-vite";

import { ScrollArea, ScrollAreaProps } from "./scroll-area";

const meta: Meta<ScrollAreaProps> = {
  title: "Components/ScrollArea",
  component: ScrollArea,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
A scrollable viewport with a custom overlay scrollbar (thumb shown on
hover/scroll, auto-hiding after a delay). The native scrollbar is hidden;
the forwarded ref points at the scrollable viewport element.

\`\`\`tsx
import { ScrollArea } from "@almeidinha/mf-ui/scroll-area";

<ScrollArea maxHeight={240}>
  {rows}
</ScrollArea>
\`\`\`
        `,
      },
    },
  },
  args: {
    maxHeight: 240,
    alwaysShowScrollbar: false,
    overlayScrollbar: true,
    smoothScroll: true,
    scrollbarSize: 8,
    autoHideDelay: 700,
  },
  argTypes: {
    maxHeight: {
      description:
        "Maximum height of the scroll viewport (px number or CSS length).",
      control: "number",
      table: { defaultValue: { summary: "undefined" } },
    },
    maxWidth: {
      description:
        "Maximum width of the scroll viewport (px number or CSS length).",
      control: "text",
      table: { defaultValue: { summary: "undefined" } },
    },
    alwaysShowScrollbar: {
      description:
        "Keep the custom scrollbar visible at all times instead of auto-hiding.",
      control: "boolean",
      table: { defaultValue: { summary: "false" } },
    },
    overlayScrollbar: {
      description:
        "Float the scrollbar over the content (inset by 4px) instead of reserving space with viewport padding.",
      control: "boolean",
      table: { defaultValue: { summary: "true" } },
    },
    smoothScroll: {
      description:
        "Animate programmatic scrolling with scroll-behavior: smooth.",
      control: "boolean",
      table: { defaultValue: { summary: "true" } },
    },
    scrollbarSize: {
      description: "Thickness of the custom scrollbar track/thumb in pixels.",
      control: "number",
      table: { defaultValue: { summary: "8" } },
    },
    autoHideDelay: {
      description:
        "Milliseconds after scrolling/hover ends before the scrollbar fades out.",
      control: "number",
      table: { defaultValue: { summary: "700" } },
    },
    onScroll: { control: false },
    children: { control: false },
  },
  render: function Render(args) {
    return (
      <div style={{ width: 320 }}>
        <ScrollArea {...args}>
          {Array.from({ length: 30 }, (_, i) => (
            <div key={i} style={{ padding: "6px 12px" }}>
              Row {i + 1}
            </div>
          ))}
        </ScrollArea>
      </div>
    );
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
