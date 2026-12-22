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
Build a nested filter tree with AND/OR groups.

\`\`\`tsx
import { QueryBuilder } from "@almeidinha/mf-ui/query-builder";

<QueryBuilder
  fields={[
    { id: "name", label: "Name", type: "text" },
    { id: "status", label: "Status", type: "select", options: [...] },
  ]}
  onChange={(query) => run(query)}
/>
\`\`\`

\`onChange\` receives a \`QueryGroup\` of groups and conditions. Use
\`matchesQuery\` to evaluate it against a row, or
\`toDataTableAdvancedFilters\` to feed a DataTable. Use \`value\`/\`onChange\` for a
controlled builder, \`defaultValue\` for uncontrolled, and \`maxDepth\` to limit
nesting.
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
} satisfies Meta<QueryBuilderProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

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
