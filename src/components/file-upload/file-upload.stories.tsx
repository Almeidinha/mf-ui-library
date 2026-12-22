import type { Meta, StoryObj } from "@storybook/react-vite";

import { FileUpload, FileUploadProps } from "./file-upload";

const meta = {
  title: "Components/FileUpload",
  component: FileUpload,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `

## How to use

\`\`\`tsx
import { FileUpload } from "@almeidinha/mf-ui/file-upload";

<FileUpload
  label="Import data"
  accept=".csv"
  maxSize={1024 * 1024}
  onChange={(files) => console.log(files)}
/>
\`\`\`

Supports the file picker and drag and drop, single or multiple files,
\`accept\`, \`maxSize\` and \`maxFiles\` validation (rejections go to \`onReject\`),
controlled or uncontrolled values, and an error list.

        `,
      },
    },
  },
  args: {
    label: "Import data",
    helpText: "CSV or JSON up to 1 MB",
    accept: ".csv,.json",
    multiple: false,
    maxSize: 1024 * 1024,
    disabled: false,
    invalid: false,
  },
  argTypes: {
    onChange: { control: false },
    onReject: { control: false },
    value: { control: false },
    defaultValue: { control: false },
    errors: { control: "object" },
  },
} satisfies Meta<FileUploadProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  render: (args) => (
    <div style={{ width: "100%", maxWidth: 480 }}>
      <FileUpload {...args} />
    </div>
  ),
};

export const Multiple: Story = {
  args: {
    multiple: true,
    maxFiles: 3,
    helpText: "Up to 3 files, 1 MB each",
  },
  render: (args) => (
    <div style={{ width: "100%", maxWidth: 480 }}>
      <FileUpload {...args} />
    </div>
  ),
};

export const WithErrors: Story = {
  args: {
    invalid: true,
    errors: [{ message: "Please upload a CSV file" }],
  },
  render: (args) => (
    <div style={{ width: "100%", maxWidth: 480 }}>
      <FileUpload {...args} />
    </div>
  ),
};

export const Disabled: Story = {
  args: {
    disabled: true,
  },
  render: (args) => (
    <div style={{ width: "100%", maxWidth: 480 }}>
      <FileUpload {...args} />
    </div>
  ),
};
