import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { QueryBuilder, QueryBuilderProps } from "./query-builder";
import {
  createCondition,
  createDefaultQuery,
  createGroup,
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

const nestedQuery = createGroup("and", [
  createCondition("status", "equals"),
  createGroup("or", [
    createCondition("amount", "gt"),
    createCondition("name", "contains"),
  ]),
]);

const meta = {
  title: "Components/QueryBuilder",
  component: QueryBuilder,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `

## How to use

\`\`\`tsx
import { QueryBuilder } from "@almeidinha/mf-ui/query-builder";

const fields = [
  { id: "name", label: "Name", type: "text" },
  { id: "status", label: "Status", type: "select", options: [...] },
];

<QueryBuilder fields={fields} onChange={(query) => run(query)} />
\`\`\`

The builder produces a tree of groups and conditions:

\`\`\`ts
type QueryGroup = {
  id: string;
  kind: "group";
  conjunction: "and" | "or";
  children: QueryNode[];
};
\`\`\`

Use \`value\`/\`onChange\` for a controlled builder, or \`defaultValue\` for an
uncontrolled one. \`maxDepth\` limits how deeply groups can nest.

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

export const NestedGroups: Story = {
  args: {
    defaultValue: nestedQuery,
  },
};

export const MaxDepth: Story = {
  args: {
    maxDepth: 1,
  },
};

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

export const Disabled: Story = {
  args: {
    disabled: true,
    defaultValue: nestedQuery,
  },
};
