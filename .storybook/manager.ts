import { addons } from "storybook/manager-api";
import { create } from "storybook/theming";

// Matches the design system brand accent and dark surface.
const BRAND = "#0792D4";

addons.setConfig({
  theme: create({
    base: "light",
    brandTitle: "MF UI",
    brandTarget: "_self",

    // Sidebar
    appBg: "#0B1220",
    appContentBg: "#FFFFFF",
    appBorderColor: "#334155",

    // Text colors
    textColor: "#1F2937",
    textInverseColor: "#F3F4F6",

    // Toolbar
    barTextColor: "#1F2937",
    barSelectedColor: BRAND,
    barBg: "#FFFFFF",

    colorSecondary: BRAND,
  }),
  sidebar: {
    showRoots: true,
  },
});
