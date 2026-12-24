import type { Meta, StoryObj } from "@storybook/react-vite";

import { CodeBlock, CodeBlockProps } from "./code-block";

const exampleCode = `import { Button, QueryBuilder, matchesQuery } from "@almeidinha/mf-ui";

const fields = [
  { id: "status", label: "Status", type: "select", options: [...] },
  { id: "amount", label: "Amount", type: "number" },
];

const visibleRows = rows.filter((row) =>
  matchesQuery(row, query, fields),
);`;

const meta = {
  title: "Components/CodeBlock",
  component: CodeBlock,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `
A dependency-free code block with optional filename, copy action, line numbers
and a max height. \`language\` adds a \`language-*\` class for external highlighters.

        `,
      },
    },
  },
  args: {
    code: exampleCode,
    language: "tsx",
    filename: "example.tsx",
    showLineNumbers: false,
    copyable: true,
    maxHeight: undefined,
  },
  argTypes: {
    code: { control: "text" },
    maxHeight: { control: "number" },
  },
  render: function Render(args) {
    return <CodeBlock {...args} />;
  },
} satisfies Meta<CodeBlockProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
