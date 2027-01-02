import { Padding } from "@foundations";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Body } from "components/typography";
import { useArgs } from "storybook/internal/preview-api";
import styled from "styled-components";

import { Tabs, TabsProps } from "./tabs";

const ContentBody = styled(Body)`
  padding: ${Padding.m} ${Padding.none};
`;

const meta = {
  title: "Components/Tabs",
  component: Tabs,
  parameters: {
    layout: "centered",
  },
  args: {
    secondary: false,
    selected: 0,
    activationMode: "auto",
    onChange: undefined,
    idPrefix: "tabs",
  },
  argTypes: {
    idPrefix: {
      description:
        "Prefix for the generated ids for tabs and panels. Defaults to a unique per-instance prefix (useId) so multiple Tabs on a page never collide.",
      control: { type: "text" },
      table: {
        category: "Data",
        type: { summary: "string" },
        defaultValue: { summary: "unique (useId)" },
      },
    },
    secondary: {
      description: "Uses the secondary (pill) visual style for the tab list.",
      control: { type: "boolean" },
      table: {
        category: "Appearance",
        defaultValue: { summary: "false" },
      },
    },
    selected: {
      description:
        "Controlled index of the currently selected tab. Authoritative over any per-tab selected prop.",
      control: { type: "number" },
      table: {
        category: "State",
        defaultValue: { summary: "0" },
      },
    },
    onChange: {
      description:
        "Callback when the selected tab changes. Receives the new index.",
      control: false,
      table: {
        category: "Events",
        disable: true,
        type: { summary: "(index: number) => void)" },
      },
    },
    children: {
      description:
        "TabList, Tab, and Content children used to compose the tabs.",
      control: false,
      table: {
        category: "Data",
        defaultValue: { summary: "undefined" },
      },
    },
    activationMode: {
      description:
        "Whether focusing a tab also activates it, or if activation requires an explicit action (Enter or Space).",
      control: { type: "radio" },
      options: ["auto", "manual"],
      table: {
        category: "Behavior",
        defaultValue: { summary: "auto" },
      },
    },
  },
  render: function Render(args) {
    const [{ selected }, updateArgs] = useArgs<TabsProps>();
    return (
      <Tabs
        {...args}
        selected={selected}
        onChange={(index) => updateArgs({ selected: index })}
      >
        <Tabs.TabList>
          <Tabs.Tab>Tab 1</Tabs.Tab>
          <Tabs.Tab>Tab 2</Tabs.Tab>
          <Tabs.Tab disabled>Tab 3</Tabs.Tab>
          <Tabs.Tab>Tab 4</Tabs.Tab>
        </Tabs.TabList>
        <Tabs.Content>
          <ContentBody>Content 1</ContentBody>
        </Tabs.Content>
        <Tabs.Content>
          <ContentBody>Content 2</ContentBody>
        </Tabs.Content>
        <Tabs.Content>
          <ContentBody>Content 3</ContentBody>
        </Tabs.Content>
        <Tabs.Content>
          <ContentBody>Content 4</ContentBody>
        </Tabs.Content>
      </Tabs>
    );
  },
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
