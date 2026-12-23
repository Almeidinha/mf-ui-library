import { defineConfig } from "vitepress";

// Deployed under the Storybook GitHub Pages site at /docs.
const base = "/mf-ui-library/docs/";

export default defineConfig({
  title: "MF UI",
  description: "React design system for data-heavy BI interfaces",
  base,
  appearance: true,
  head: [
    ["link", { rel: "icon", href: `${base}mf-ui-favicon.svg` }],
    ["link", { rel: "preconnect", href: "https://fonts.googleapis.com" }],
    [
      "link",
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap",
      },
    ],
  ],
  themeConfig: {
    // The logo already contains the wordmark.
    siteTitle: false,
    logo: {
      light: "/mf-ui-logo.svg",
      dark: "/mf-ui-logo-dark.svg",
    },
    nav: [
      {
        text: "Storybook",
        link: "https://almeidinha.github.io/mf-ui-library/",
      },
      {
        text: "GitHub",
        link: "https://github.com/Almeidinha/mf-ui-library",
      },
    ],
    sidebar: [
      {
        text: "Guide",
        items: [
          { text: "Introduction", link: "/" },
          { text: "Getting started", link: "/getting-started" },
          { text: "Theming & density", link: "/theming" },
          { text: "Components", link: "/components" },
          { text: "Data tools", link: "/data-tools" },
          { text: "Hooks", link: "/hooks" },
        ],
      },
      {
        text: "Project",
        items: [
          { text: "Migration", link: "/migration" },
          { text: "Contributing", link: "/contributing" },
        ],
      },
    ],
    socialLinks: [
      {
        icon: "github",
        link: "https://github.com/Almeidinha/mf-ui-library",
      },
    ],
    search: { provider: "local" },
    outline: { level: [2, 3] },
    footer: {
      message: "Released under the MIT License.",
      copyright: "MF UI",
    },
  },
});
