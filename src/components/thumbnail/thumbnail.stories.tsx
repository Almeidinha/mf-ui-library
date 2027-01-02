import type { Meta, StoryObj } from "@storybook/react-vite";

import { Thumbnail } from "./thumbnail";

const meta = {
  title: "Components/Thumbnail",
  component: Thumbnail,
  parameters: {
    layout: "centered",
    docs: {
      description: {
        component: `
Square image thumbnail with primary/fallback sources. If the primary
image fails to load, the fallback is shown; if both fail (or no fallback
is given), an empty bordered box is rendered as a placeholder. Changing
\`imageUrl\` retries the new source. The image fills the box
(\`object-fit: cover\`).

\`\`\`tsx
import { Thumbnail } from "@almeidinha/mf-ui/thumbnail";

<Thumbnail imageUrl={photoUrl} fallbackUrl={placeholderUrl} imageLabel="Portrait" />
\`\`\`
        `,
      },
    },
  },
  args: {
    imageUrl: "https://www.svgrepo.com/show/425238/users-avatar.svg",
    size: "medium",
    imageLabel: "Thumbnail Image",
    fallbackUrl: "https://www.svgrepo.com/show/425244/users-avatar.svg",
  },
  argTypes: {
    imageUrl: {
      description: "Primary image URL rendered by the thumbnail.",
      table: {
        category: "Content",
        defaultValue: {
          summary: "https://www.svgrepo.com/show/425238/users-avatar.svg",
        },
      },
    },
    size: {
      description: "Sets the rendered thumbnail size.",
      control: { type: "radio" },
      options: ["small", "medium", "large"],
      table: {
        category: "Appearance",
        defaultValue: { summary: "medium" },
      },
    },
    imageLabel: {
      description: "Accessible label used for the rendered image.",
      table: {
        category: "Accessibility",
        defaultValue: { summary: "Thumbnail Image" },
      },
    },
    fallbackUrl: {
      description:
        "URL of the fallback image to display if the main image fails to load.",
      table: {
        category: "Content",
        defaultValue: {
          summary: "https://www.svgrepo.com/show/425244/users-avatar.svg",
        },
      },
    },
  },
  render: function Render(args) {
    return <Thumbnail {...args} />;
  },
} satisfies Meta<typeof Thumbnail>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {} satisfies Story;
