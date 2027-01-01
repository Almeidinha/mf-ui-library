import type { Meta, StoryObj } from "@storybook/react-vite";
import { Box } from "components/layout";
import { useArgs } from "storybook/internal/preview-api";

import { Combobox, ComboboxOption, ComboboxProps } from "./combobox";

type Fruit = ComboboxOption<string>;

const options: Fruit[] = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "blueberry", label: "Blueberry" },
  { value: "cherry", label: "Cherry", disabled: true },
  { value: "grape", label: "Grape" },
  { value: "mango", label: "Mango" },
  { value: "orange", label: "Orange" },
  { value: "strawberry", label: "Strawberry" },
];

const meta = {
  title: "Components/Combobox",
  component: Combobox,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
An input with a filtered list of options.

Follows the ARIA combobox pattern with active-descendant highlighting. Use
\`shouldFilter={false}\` with \`onInputChange\` for async search. The menu
animates in on open (in both inline and portal modes; disabled with
\`prefers-reduced-motion\`), and \`errorText\` is rendered below the input
when closed — it implies \`invalid\` and hides while the menu is open.
        `,
      },
    },
  },
  args: {
    label: "Fruit",
    // Declared in args (null = no selection) so the value control exists;
    // selection writes back through onChange in render below.
    value: null,
    options,
    placeholder: "Search fruit...",
    disabled: false,
    invalid: false,
    loading: false,
    clearable: false,
    shouldFilter: true,
    menuMaxHeight: 280,
    emptyText: "No results",
    errorText: "",
    loadingText: "Loading...",
    disablePortal: false,
  },
  argTypes: {
    onChange: {
      description: "Called when the selected value changes.",
      table: {
        category: "Events",
        disable: true,
      },
    },
    onOpenChange: {
      description: "Called when the menu opens or closes.",
      control: false,
      table: {
        category: "Events",
        disable: true,
      },
    },
    onInputChange: {
      description:
        "Called as the user types. Pair with shouldFilter={false} for server-side search.",
      control: false,
      table: {
        category: "Events",
        disable: true,
      },
    },
    options: {
      description: "Options displayed in the combobox menu.",
      control: false,
      table: {
        category: "Data",
        defaultValue: {
          summary: "8 demo options",
        },
      },
    },
    filter: {
      description:
        "Custom local filter. Ignored when shouldFilter is false (options are assumed already filtered).",
      control: false,
      table: {
        category: "Data",
        disable: true,
      },
    },
    getOptionKey: {
      description: "Stable key for object values. Defaults to String(value).",
      control: false,
      table: {
        category: "Data",
        disable: true,
      },
    },
    value: {
      description:
        "Controlled selected value. Switch it here, or pick an option in the menu — selection writes back through onChange.",
      control: { type: "select" },
      options: options.filter((o) => !o.disabled).map((o) => o.value),
      table: {
        category: "Controlled state",
        defaultValue: { summary: "null" },
      },
    },
    defaultValue: {
      description: "Initial value when uncontrolled.",
      control: false,
      table: {
        category: "Controlled state",
        defaultValue: { summary: "null" },
      },
    },
    open: {
      description:
        "Controlled open state. Needs external state; prefer defaultOpen for demos.",
      control: false,
      table: {
        category: "Controlled state",
        defaultValue: { summary: "undefined" },
      },
    },
    defaultOpen: {
      description: "Starts with the menu open when uncontrolled.",
      control: false,
      table: {
        category: "Controlled state",
        defaultValue: { summary: "false" },
      },
    },
    label: {
      description: "Label displayed for the combobox field.",
      table: {
        category: "Content",
        defaultValue: {
          summary: "Fruit",
        },
      },
    },
    placeholder: {
      description: "Placeholder text shown when nothing is selected.",
      table: {
        category: "Content",
        defaultValue: {
          summary: "Search fruit...",
        },
      },
    },
    emptyText: {
      description: "Message rendered when there are no options to display.",
      control: { type: "text" },
      table: {
        category: "Content",
        defaultValue: {
          summary: "No results found",
        },
      },
    },
    loadingText: {
      description: "Message rendered when the options are loading.",
      control: { type: "text" },
      table: {
        category: "Content",
        defaultValue: {
          summary: "Loading...",
        },
      },
    },
    renderOption: {
      description: "Custom renderer for menu options.",
      control: false,
      table: {
        category: "Content",
        disable: true,
      },
    },
    clearable: {
      description: "Adds a clear button when a value is selected.",
      control: { type: "boolean" },
      table: {
        category: "Behavior",
        defaultValue: {
          summary: "false",
        },
      },
    },
    shouldFilter: {
      description:
        "Filters options locally as the user types. Set false when options are already filtered (async search via onInputChange).",
      control: { type: "boolean" },
      table: {
        category: "Behavior",
        defaultValue: {
          summary: "true",
        },
      },
    },
    disabled: {
      description: "Disables the combobox and prevents interaction.",
      control: { type: "boolean" },
      table: {
        category: "State",
        defaultValue: {
          summary: "false",
        },
      },
    },
    invalid: {
      description: "Applies invalid styling to the combobox control.",
      control: { type: "boolean" },
      table: {
        category: "State",
        defaultValue: {
          summary: "false",
        },
      },
    },
    errorText: {
      description:
        "Validation message rendered below the input when closed. Implies the invalid state.",
      control: { type: "text" },
      table: {
        category: "State",
        defaultValue: {
          summary: '""',
        },
      },
    },
    loading: {
      description: "Shows the loading message in place of the options.",
      control: { type: "boolean" },
      table: {
        category: "State",
        defaultValue: {
          summary: "false",
        },
      },
    },
    menuMaxHeight: {
      description: "Maximum height of the menu in pixels.",
      control: { type: "number" },
      table: {
        category: "Layout",
        defaultValue: {
          summary: "280",
        },
      },
    },
    disablePortal: {
      description:
        "Renders the menu inline instead of using a portal. Defaults to false (portaled), which escapes overflow clipping and enables CSS-anchor following/flipping; set true to render inline.",
      control: { type: "boolean" },
      table: {
        category: "Portal",
        defaultValue: { summary: "false" },
      },
    },
  },
  render: function Render(args) {
    const [, updateArgs] = useArgs<ComboboxProps<string>>();

    return (
      <Box style={{ width: "100%", minHeight: "320px" }}>
        <Combobox {...args} onChange={(value) => updateArgs({ value })} />
      </Box>
    );
  },
} satisfies Meta<ComboboxProps<string>>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
