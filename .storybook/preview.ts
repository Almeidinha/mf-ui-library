import {
  Controls,
  Description,
  Primary,
  Title,
} from "@storybook/addon-docs/blocks";
import type { Preview } from "@storybook/react-vite";
import { createElement, Fragment, ReactNode, useEffect } from "react";
import { createGlobalStyle } from "styled-components";

import { resolveTheme, ThemeProvider } from "../src/theme/theme";

const DocsStoryBlockStyles = createGlobalStyle<{
  $themeMode: "light" | "dark";
}>`
  .docs-story, .sb-show-main {
    min-height: 100vh;
    padding: 16px;
    box-sizing: border-box;
    background: ${({ $themeMode }) =>
      $themeMode === "dark" ? "#0B1220" : "#F9FAFB"};
  }
`;

function DirectionDecorator({
  direction,
  children,
}: {
  direction: "ltr" | "rtl";
  children: ReactNode;
}) {
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.getAttribute("dir");

    root.setAttribute("dir", direction);

    return () => {
      if (previous) {
        root.setAttribute("dir", previous);
      } else {
        root.removeAttribute("dir");
      }
    };
  }, [direction]);

  return createElement(Fragment, null, children);
}

const preview: Preview = {
  tags: ["autodocs"],
  globalTypes: {
    direction: {
      name: "Direction",
      description: "Writing direction",
      defaultValue: "ltr",
      toolbar: {
        icon: "mirror",
        items: [
          { value: "ltr", title: "LTR" },
          { value: "rtl", title: "RTL" },
        ],
      },
    },
    themeMode: {
      name: "Theme",
      description: "Global theme mode",
      defaultValue: "light",
      toolbar: {
        icon: "mirror",
        items: [
          { value: "light", title: "Light" },
          { value: "dark", title: "Dark" },
        ],
      },
    },
  },
  decorators: [
    (Story, context) => {
      const themeMode = context.globals.themeMode === "dark" ? "dark" : "light";
      return createElement(
        ThemeProvider,
        { theme: resolveTheme(themeMode) },
        createElement(DocsStoryBlockStyles, { $themeMode: themeMode }),
        createElement(Story),
      );
    },
    (Story, context) => {
      const direction = context.globals.direction === "rtl" ? "rtl" : "ltr";
      return createElement(
        DirectionDecorator,
        { direction },
        createElement(Story),
      );
    },
  ],
  parameters: {
    docs: {
      codePanel: true,
      page: () =>
        createElement(
          Fragment,
          null,
          createElement(Title),
          createElement(Description),
          createElement(Primary),
          createElement(Controls),
        ),
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: "error",
    },
  },
};

export default preview;
