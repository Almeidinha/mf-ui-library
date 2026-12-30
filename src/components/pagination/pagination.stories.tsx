import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/internal/preview-api";

import { IPaginationProps, Pagination } from "./pagination";

const meta = {
  title: "Components/Pagination",
  component: Pagination,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
Navigates paged results with previous/next controls, an optional page
input, page-size selector and page info. Control it with \`page\`, \`totalPages\`
and \`onChange\`.
        `,
      },
    },
  },
  args: {
    page: 1,
    totalPages: 100,
    showPageInfo: true,
    previousLabel: "",
    nextLabel: "",
    pageSize: 10,
    showPageSizeSelector: false,
    pageSizeOptions: [5, 10, 20, 50, 100],
    pageSizeMenuPosition: "top",
  },
  argTypes: {
    page: {
      description: "Current page in the controlled pagination state.",
      table: {
        category: "Controlled state",
        defaultValue: {
          summary: "1",
        },
      },
    },
    totalPages: {
      description: "Total number of available pages.",
      table: {
        category: "Behavior",
        defaultValue: {
          summary: "100",
        },
      },
    },
    showPageInfo: {
      description: "Displays the current page indicator next to the controls.",
      table: {
        category: "Appearance",
        defaultValue: {
          summary: "true",
        },
      },
    },
    previousLabel: {
      description: "Optional text label for the previous-page control.",
      table: {
        category: "Content",
        defaultValue: {
          summary: '""',
        },
      },
    },
    nextLabel: {
      description: "Optional text label for the next-page control.",
      table: {
        category: "Content",
        defaultValue: {
          summary: '""',
        },
      },
    },
    pageSize: {
      description: "Currently selected page size.",
      table: {
        category: "Page size",
        defaultValue: {
          summary: "10",
        },
      },
    },
    showPageSizeSelector: {
      description: "Shows a page size picker next to the pagination controls.",
      table: {
        category: "Page size",
        defaultValue: {
          summary: "false",
        },
      },
    },
    pageSizeOptions: {
      description: "Available options displayed in the page size selector.",
      table: {
        category: "Page size",
        defaultValue: {
          summary: "[5, 10, 20, 50, 100]",
        },
      },
    },
    pageSizeMenuPosition: {
      description: "Direction the page-size menu opens in.",
      control: { type: "radio" },
      options: ["top", "bottom"],
      table: {
        category: "Page size",
        defaultValue: {
          summary: "top",
        },
      },
    },
    onChange: {
      description: "Called when the current page changes.",
      table: {
        category: "Events",
        defaultValue: {
          summary: "undefined",
        },
      },
    },
    onPageSizeChange: {
      description: "Called when the selected page size changes.",
      table: {
        category: "Events",
        defaultValue: {
          summary: "undefined",
        },
      },
    },
  },
  render: function Render(args) {
    const [{ page, pageSize }, updateArgs] = useArgs<IPaginationProps>();

    return (
      <Pagination
        {...args}
        page={page}
        pageSize={pageSize}
        onChange={(newPage) => updateArgs({ page: newPage })}
        onPageSizeChange={(newPageSize) =>
          updateArgs({ pageSize: newPageSize })
        }
      />
    );
  },
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
