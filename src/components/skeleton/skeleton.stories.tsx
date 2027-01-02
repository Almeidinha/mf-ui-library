import type { Meta, StoryObj } from "@storybook/react-vite";
import { Body } from "components/typography";
import styled from "styled-components";

import { Skeleton, SkeletonProps } from "./skeleton";

type SkeletonStoryArgs = SkeletonProps & {
  preset?: "single" | "card";
};

const StoryLayout = styled.div`
  display: grid;
  min-height: 200px;
  min-width: 200px;
  gap: 24px;
  width: min(720px, 100%);
`;

const Card = styled.div`
  display: grid;
  gap: 12px;
  padding: 16px;
  border: 1px solid rgba(15, 23, 42, 0.12);
  border-radius: 12px;
  background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
`;

const AvatarRow = styled.div`
  display: grid;
  grid-template-columns: 48px 1fr;
  gap: 12px;
  align-items: center;
`;

const meta = {
  title: "Components/Skeleton",
  component: Skeleton,
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component: `
The Skeleton component renders placeholder shapes while content is loading.

Use the story's \`preset\` control to switch between a single skeleton
(driven by the props below) and a composite card layout.

---

## How to use

\`\`\`tsx
import { Skeleton } from "@almeidinha/mf-ui/skeleton";

<Skeleton variant="text" width="100%" />
\`\`\`
        `,
      },
    },
  },
  args: {
    preset: "single",
    variant: "text",
    animation: "wave",
    width: "100%",
    height: undefined,
  },
  argTypes: {
    preset: {
      description:
        "Story-only preset: 'single' renders one skeleton from the props below; 'card' renders a composite loading card (animation still applies).",
      control: { type: "radio" },
      options: ["single", "card"],
      table: {
        category: "Demo",
        defaultValue: { summary: "single" },
      },
    },
    variant: {
      control: { type: "radio" },
      options: ["text", "circular", "rectangular", "rounded"],
      description: "Determines the placeholder shape.",
      table: {
        category: "Appearance",
        defaultValue: { summary: "text" },
      },
    },
    animation: {
      control: { type: "radio" },
      options: ["wave", "pulse", false],
      description: "Controls the loading animation, or disables it.",
      table: {
        category: "Motion",
        defaultValue: { summary: "wave" },
      },
    },
    width: {
      control: "text",
      description:
        "Explicit width for the skeleton. Bare/invalid values fall back per variant (text: 100%, circular: height or 40px). Circular with no size renders a 40px square.",
      table: {
        category: "Layout",
        defaultValue: { summary: "100% for text" },
      },
    },
    height: {
      control: "text",
      description:
        "Explicit height for the skeleton. Circular mirrors the width when only one dimension is given; rectangular/rounded need an explicit height (auto collapses to 0).",
      table: {
        category: "Layout",
        defaultValue: { summary: "1em for text" },
      },
    },
  },
  render: function Render(args: SkeletonStoryArgs) {
    const { preset, ...rest } = args;

    if (preset === "card") {
      return (
        <Card>
          <AvatarRow>
            <Skeleton {...rest} variant="circular" width={48} height={48} />
            <div>
              <Skeleton {...rest} variant="text" width="42%" />
              <Skeleton {...rest} variant="text" width="68%" />
            </div>
          </AvatarRow>
          <Skeleton {...rest} variant="rounded" width="100%" height={140} />
          <Skeleton {...rest} variant="text" width="95%" />
          <Skeleton {...rest} variant="text" width="88%" />
          <Skeleton {...rest} variant="text" width="54%" />
        </Card>
      );
    }

    return (
      <StoryLayout>
        <Body>
          Use skeleton placeholders to preserve layout rhythm while data is
          loading.
        </Body>
        <Skeleton {...rest} />
      </StoryLayout>
    );
  },
} satisfies Meta<SkeletonStoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
