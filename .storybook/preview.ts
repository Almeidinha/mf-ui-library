import type { Preview } from "@storybook/react-vite";
import { createElement, Fragment, ReactNode, useEffect } from "react";
import { createGlobalStyle } from "styled-components";

import { resolveTheme, ThemeProvider } from "../src/theme/theme";
import { CustomDocsPage } from "./DocsPage";

const VIEWPORTS = {
  mobileSmall: {
    name: "Mobile Small",
    styles: { width: "320px", height: "568px" },
  },
  mobileLarge: {
    name: "Mobile Large",
    styles: { width: "420px", height: "640px" },
  },
  tablet: {
    name: "Tablet",
    styles: { width: "768px", height: "1024px" },
  },
  desktopSmall: {
    name: "Desktop Small",
    styles: { width: "1200px", height: "800px" },
  },
  desktopLarge: {
    name: "Desktop Large",
    styles: { width: "1440px", height: "1080px" },
  },
};

const DocsStoryBlockStyles = createGlobalStyle<{
  $themeMode: "light" | "dark";
}>`
  .docs-story, .sb-show-main {
    min-height: 100vh;
    padding: 16px;
    box-sizing: border-box;

    #storybook-root {
      box-sizing: border-box;
      min-width: 0;
    }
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
      page: () => createElement(CustomDocsPage),
      controls: { sort: "alpha" },
    },
    controls: {
      sort: "alpha",
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    viewport: {
      options: VIEWPORTS,
    },
    options: {
      storySort: {
        method: "alphabetical",
        order: [
          "Docs",
          ["Introduction", "Components", "Status"],
          "Foundations",
          [
            "Colors",
            "Typography",
            "Spacing",
            "Breakpoints",
            "Shadows",
            "Motion",
            "Density",
          ],
          "Components",
        ],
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
