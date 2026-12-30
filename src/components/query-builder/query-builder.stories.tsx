import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { QueryBuilder, QueryBuilderProps } from "./query-builder";
import {
  createDefaultQuery,
  QueryField,
  QueryGroup,
} from "./query-builder.shared";

const fields: QueryField[] = [
  { id: "name", label: "Name", type: "text" },
  { id: "amount", label: "Amount", type: "number" },
  {
    id: "status",
    label: "Status",
    type: "select",
    options: [
      { value: "open", label: "Open" },
      { value: "in_progress", label: "In progress" },
      { value: "closed", label: "Closed" },
    ],
  },
  { id: "active", label: "Active", type: "boolean" },
  { id: "createdAt", label: "Created at", type: "date" },
];

const meta = {
  title: "Components/QueryBuilder",
  component: QueryBuilder,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `
Builds a nested AND/OR filter tree.

\`\`\`tsx
<QueryBuilder fields={fields} onChange={setQuery} />
\`\`\`

Use \`matchesQuery\` to evaluate the tree against a row, or
\`toDataTableAdvancedFilters\` to feed a DataTable. Supports controlled and
uncontrolled values and a \`maxDepth\`.
        `,
      },
    },
  },
  args: {
    fields,
    maxDepth: 3,
    disabled: false,
  },
  argTypes: {
    fields: { control: false },
    value: { control: false },
    defaultValue: { control: false },
    onChange: { control: false },
  },
  render: function Render(args) {
    return <QueryBuilder {...args} />;
  },
} satisfies Meta<QueryBuilderProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;

export const Controlled: Story = {
  render: function Render(args) {
    const [query, setQuery] = useState<QueryGroup>(() =>
      createDefaultQuery(args.fields),
    );

    return (
      <div style={{ display: "grid", gap: 16 }}>
        <QueryBuilder {...args} value={query} onChange={setQuery} />
        <pre
          style={{
            margin: 0,
            padding: 12,
            borderRadius: 8,
            background: "var(--mfui-color-surface-default-muted)",
            fontSize: 12,
            overflow: "auto",
          }}
        >
          {JSON.stringify(query, null, 2)}
        </pre>
      </div>
    );
  },
};
