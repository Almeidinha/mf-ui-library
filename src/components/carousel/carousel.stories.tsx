import type { Meta, StoryObj } from "@storybook/react-vite";
import { Body, Heading4 } from "components/typography";
import { TextColors } from "foundation/colors";
import { Padding } from "foundation/spacing";
import styled from "styled-components";

import { Carousel, CarouselProps } from "./carousel";

const SlideContent = styled.div<{ $tone: string }>`
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
  min-height: 200px;
  padding: ${Padding.xl};
  background: ${({ $tone }) => $tone};
  color: ${TextColors.Default};
  box-sizing: border-box;
`;

const slides = [
  {
    title: "Revenue",
    description: "Track revenue across regions and periods.",
    tone: "var(--mfui-color-surface-highlight-soft)",
  },
  {
    title: "Retention",
    description: "See cohort retention and churn drivers.",
    tone: "var(--mfui-color-surface-success-soft)",
  },
  {
    title: "Operations",
    description: "Monitor latency, failures and queue depth.",
    tone: "var(--mfui-color-surface-warning-soft)",
  },
];

const meta = {
  title: "Components/Carousel",
  component: Carousel,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `

## How to use

\`\`\`tsx
import { Carousel } from "@almeidinha/mf-ui/carousel";

<Carousel ariaLabel="Product tour">
  <SlideOne />
  <SlideTwo />
</Carousel>
\`\`\`

Slides are exposed as an ARIA carousel: inactive slides are hidden and inert,
arrows and indicators are labelled, and the track follows the writing
direction. Use \`index\`/\`onIndexChange\` for a controlled carousel or
\`defaultIndex\` for an uncontrolled one. Set \`loop\` to wrap around.

        `,
      },
    },
  },
  args: {
    children: slides.map((slide) => (
      <SlideContent key={slide.title} $tone={slide.tone}>
        <Heading4>{slide.title}</Heading4>
        <Body>{slide.description}</Body>
      </SlideContent>
    )),
    ariaLabel: "Product tour",
    showArrows: true,
    showIndicators: true,
    loop: true,
    defaultIndex: 0,
  },
  argTypes: {
    children: { control: false },
    index: { control: "number" },
    onIndexChange: { control: false },
  },
} satisfies Meta<CarouselProps>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};

export const WithoutControls: Story = {
  args: {
    showArrows: false,
    showIndicators: false,
  },
};
