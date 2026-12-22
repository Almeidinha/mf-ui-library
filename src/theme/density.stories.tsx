import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card } from "components/card";
import { InputField } from "components/input-field";
import { Flex } from "components/layout";
import { Button } from "components/molecules/button";
import { Tag } from "components/tag";
import { Body } from "components/typography";
import { Gap, Padding } from "foundation/spacing";

import { Density, DENSITY_SCALE, DensityProvider } from "./density";

const densities: Density[] = ["compact", "comfortable", "spacious"];

const meta = {
  title: "Foundations/Density",
  component: DensityProvider,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `

## How to use

\`\`\`tsx
import { ThemeProvider } from "@almeidinha/mf-ui/theme";

<ThemeProvider density="compact">
  <App />
</ThemeProvider>
\`\`\`

\`DensityProvider\` sets \`--mfui-density-scale\` for its subtree, and spacing-aware
components (tables, grids, buttons, menu rows) scale with it.
Use \`useDensity()\` when you need the current value in JavaScript.

        `,
      },
    },
  },
  args: {
    density: "comfortable",
  },
  argTypes: {
    density: {
      control: "inline-radio",
      options: densities,
    },
    children: { control: false },
  },
} satisfies Meta<typeof DensityProvider>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {
  render: () => (
    <Flex column gap={Gap.l}>
      {densities.map((density) => (
        <DensityProvider key={density} density={density}>
          <Card heading={`${density} (${DENSITY_SCALE[density]}x)`}>
            <Flex
              column
              gap={Gap.s}
              style={{ padding: Padding.xs, alignItems: "flex-start" }}
            >
              <Body muted>
                Buttons, inputs and chips scale together without changing
                component code.
              </Body>
              <Flex gap={Gap.xs} style={{ flexWrap: "wrap" }}>
                <Button variant="primary">Primary</Button>
                <Button variant="outline">Outline</Button>
                <Button size="small">Small</Button>
                <Button size="large">Large</Button>
                <Tag>Tag</Tag>
              </Flex>
              <InputField
                label="Search"
                placeholder="Type here"
                style={{ maxWidth: 280 }}
              />
            </Flex>
          </Card>
        </DensityProvider>
      ))}
    </Flex>
  ),
};
