import { addons } from "storybook/manager-api";
import { create } from "storybook/theming";

addons.setConfig({
  // Keep Storybook's default look; only brand the title.
  theme: create({
    base: "light",
    brandTitle: "MF UI",
    brandImage: "assets/mf-ui-logo.svg",
    brandTarget: "_self",
  }),
  sidebar: {
    showRoots: true,
  },
});
