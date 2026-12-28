import type { Meta, StoryObj } from "@storybook/react-vite";
import { Box } from "index";

import { FileUpload, FileUploadProps } from "./file-upload";

type FileUploadStoryArgs = FileUploadProps & {
  /** Story-only: preview a rejection error message in the controls panel. */
  simulateError?: "none" | "type" | "size";
};

const meta: Meta<FileUploadStoryArgs> = {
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
\`accept\`, \`maxSize\` and \`maxFiles\` validation (rejections go to \`onReject\`;
map them to \`errors\` to display them), controlled or uncontrolled values,
and an error list. Use the \`simulateError\` control to preview type/size
rejection messages.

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
    errors: [],
    disableDrop: false,
    simulateError: "none",
  },
  argTypes: {
    label: { control: { type: "text" } },
    helpText: { control: { type: "text" } },
    accept: { control: { type: "text" } },
    multiple: { control: { type: "boolean" } },
    maxSize: { control: { type: "number" } },
    maxFiles: { control: { type: "number" } },
    id: { control: false },
    name: { control: false },
    "aria-label": { control: false },
    className: { control: false },
    onChange: { control: false },
    onReject: { control: false },
    value: { control: false },
    defaultValue: { control: false },
    disabled: { control: { type: "boolean" } },
    invalid: { control: { type: "boolean" } },
    disableDrop: { control: { type: "boolean" } },
    errors: { control: false },
    simulateError: {
      description:
        "Story-only: preview a rejection message as a consumer would pass it via `errors` after handling `onReject`.",
      control: { type: "radio" },
      options: ["none", "type", "size"],
      table: {
        category: "Simulation",
        defaultValue: { summary: "none" },
      },
    },
  },
  render: function Render(args) {
    const { simulateError, errors, invalid, ...rest } = args;
    const simulatedErrors =
      simulateError === "type"
        ? [{ message: "notes.txt — only .csv or .json files are accepted" }]
        : simulateError === "size"
          ? [{ message: "report.csv — file exceeds the maximum size of 1 MB" }]
          : errors;
    const simulatedInvalid =
      invalid || simulateError === "type" || simulateError === "size";

    return (
      <Box style={{ width: "100%", maxWidth: 480 }}>
        <FileUpload
          {...rest}
          invalid={simulatedInvalid}
          errors={simulatedErrors}
        />
      </Box>
    );
  },
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
