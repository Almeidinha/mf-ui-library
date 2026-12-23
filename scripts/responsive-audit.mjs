#!/usr/bin/env node
/**
 * Responsive audit for Storybook.
 *
 * Build Storybook first (`pnpm build-storybook`), then:
 *   pnpm responsive:audit
 *   pnpm responsive:audit --grep="Components/DataTable" --widths=320,768
 *
 * Loads every story once, resizes the viewport through the configured
 * widths and reports horizontal overflow and small touch targets.
 */
import { existsSync, readFileSync } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "playwright";

const project = fileURLToPath(new URL("..", import.meta.url));
const staticDir = path.join(project, "storybook-static");

const args = process.argv.slice(2);
const getArg = (name, fallback) => {
  const arg = args.find((item) => item.startsWith(`--${name}=`));
  return arg ? arg.slice(name.length + 3) : fallback;
};

const grep = getArg("grep", "");
const widths = getArg("widths", "320,420,768,1024,1200,1440")
  .split(",")
  .map(Number)
  .filter((value) => Number.isFinite(value) && value > 0);
const height = Number(getArg("height", "900"));
const port = Number(getArg("port", "6101"));
const minTarget = Number(getArg("min-target", "32"));

if (!existsSync(path.join(staticDir, "index.json"))) {
  console.error(
    "storybook-static/index.json not found. Run `pnpm build-storybook` first.",
  );
  process.exit(1);
}

const index = JSON.parse(
  readFileSync(path.join(staticDir, "index.json"), "utf8"),
);
const matcher = grep ? new RegExp(grep, "i") : null;
const stories = Object.values(index.entries).filter(
  (entry) =>
    entry.type === "story" &&
    (!matcher || matcher.test(`${entry.title} ${entry.name} ${entry.id}`)),
);

const MIME = {
  ".css": "text/css",
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".map": "application/json",
  ".mjs": "text/javascript",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", "http://localhost");
  let filePath = path.join(
    staticDir,
    decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname),
  );

  try {
    const fileStat = await stat(filePath);
    if (fileStat.isDirectory()) {
      filePath = path.join(filePath, "index.html");
    }
    const data = await readFile(filePath);
    response.writeHead(200, {
      "content-type":
        MIME[path.extname(filePath)] ?? "application/octet-stream",
    });
    response.end(data);
  } catch {
    response.writeHead(404);
    response.end("not found");
  }
});

await new Promise((resolve) => server.listen(port, resolve));

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({
  viewport: { width: widths[widths.length - 1], height },
  reducedMotion: "reduce",
});
await context.route("https://fonts.googleapis.com/**", (route) =>
  route.abort(),
);
await context.route("https://fonts.gstatic.com/**", (route) => route.abort());

const page = await context.newPage();

const measure = () =>
  page.evaluate((minimumTarget) => {
    const viewportWidth = window.innerWidth;

    const hasScrollableAncestor = (element) => {
      let ancestor = element.parentElement;

      while (ancestor && ancestor !== document.body) {
        const style = window.getComputedStyle(ancestor);

        if (/(auto|scroll|hidden)/.test(style.overflowX)) {
          return true;
        }

        ancestor = ancestor.parentElement;
      }

      return false;
    };

    const offenders = [];
    const smallTargets = [];

    for (const element of document.querySelectorAll("body *")) {
      const style = window.getComputedStyle(element);

      if (style.display === "none" || style.visibility === "hidden") {
        continue;
      }

      // Off-canvas/hidden surfaces are not part of the visible layout.
      if (element.closest('[aria-hidden="true"], [inert]')) {
        continue;
      }

      const rect = element.getBoundingClientRect();

      if (rect.width === 0 && rect.height === 0) {
        continue;
      }

      if (
        rect.width > 0 &&
        rect.height > 0 &&
        (rect.height < minimumTarget || rect.width < minimumTarget)
      ) {
        if (
          element.matches(
            "button, a[href], input, select, textarea, [role='button'], [role='radio'], [role='checkbox'], [tabindex='0']:not([role='separator'])",
          )
        ) {
          smallTargets.push({
            tag: element.tagName.toLowerCase(),
            label:
              element.getAttribute("aria-label") ||
              (element.textContent ?? "").trim().slice(0, 24),
            width: Math.round(rect.width),
            height: Math.round(rect.height),
          });
        }
      }

      if (rect.right <= viewportWidth + 1 && rect.left >= -1) {
        continue;
      }

      if (hasScrollableAncestor(element)) {
        continue;
      }

      const chain = [];
      let ancestor = element;

      while (ancestor && ancestor !== document.body && chain.length < 5) {
        const className = String(ancestor.className)
          .split(" ")
          .filter(Boolean)
          .slice(0, 2)
          .join(".");
        chain.unshift(
          `${ancestor.tagName.toLowerCase()}${className ? `.${className}` : ""}`,
        );
        ancestor = ancestor.parentElement;
      }

      offenders.push({
        tag: element.tagName.toLowerCase(),
        className: String(element.className).slice(0, 70),
        path: chain.join(" > "),
        text: (element.textContent ?? "").trim().slice(0, 40),
        html: element.outerHTML.slice(0, 360),
        left: Math.round(rect.left),
        right: Math.round(rect.right),
        width: Math.round(rect.width),
      });
    }

    return {
      viewportWidth,
      documentOverflow: document.documentElement.scrollWidth - viewportWidth,
      offenders: offenders.slice(0, 6),
      offenderCount: offenders.length,
      smallTargets,
    };
  }, minTarget);

const issues = [];
const targetIssues = [];
let checked = 0;

for (const story of stories) {
  const url = `http://localhost:${port}/iframe.html?id=${encodeURIComponent(story.id)}&viewMode=story`;

  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#storybook-root", { timeout: 15000 });
  await page.waitForTimeout(150);

  for (const width of widths) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(80);

    const result = await measure();
    checked += 1;

    if (result.documentOverflow > 1 || result.offenderCount > 0) {
      issues.push({ story: story.id, width, ...result });
    }

    if (result.smallTargets.length > 0) {
      targetIssues.push({
        story: story.id,
        width,
        targets: result.smallTargets,
      });
    }
  }
}

await browser.close();
server.close();

const byWidth = new Map(widths.map((width) => [width, []]));
for (const issue of issues) {
  byWidth.get(issue.width)?.push(issue);
}

console.log(
  `\nChecked ${stories.length} stories x ${widths.length} widths (${checked} measurements).`,
);
console.log(`Stories with overflow: ${issues.length}.\n`);

for (const width of widths) {
  const entries = byWidth.get(width) ?? [];
  console.log(`== ${width}px: ${entries.length} overflowing`);
  for (const entry of entries.slice(0, 12)) {
    console.log(
      `  ${entry.story} (doc +${entry.documentOverflow}px, ${entry.offenderCount} elements)`,
    );

    for (const offender of entry.offenders.slice(0, 3)) {
      console.log(
        `      ${offender.path} w=${offender.width} right=${offender.right} "${offender.text}"`,
      );
      console.log(`        ${offender.html.replace(/\s+/g, " ")}`);
    }
  }
  if (entries.length > 12) {
    console.log(`  ...and ${entries.length - 12} more`);
  }
}

const targetsByStory = new Map();
for (const entry of targetIssues) {
  const current = targetsByStory.get(entry.story);
  if (!current || entry.targets.length > current.count) {
    targetsByStory.set(entry.story, {
      count: entry.targets.length,
      targets: entry.targets,
      width: entry.width,
    });
  }
}

const rankedTargets = [...targetsByStory.entries()].sort(
  (a, b) => b[1].count - a[1].count,
);

console.log(
  `\nTouch targets below ${minTarget}px: ${rankedTargets.length} stories.`,
);

for (const [story, entry] of rankedTargets.slice(0, 12)) {
  const examples = entry.targets
    .slice(0, 3)
    .map(
      (target) =>
        `${target.tag}${target.label ? ` "${target.label}"` : ""} ${target.width}x${target.height}`,
    )
    .join(", ");
  console.log(`  ${story} (${entry.count} at ${entry.width}px: ${examples})`);
}

if (issues.length > 0) {
  process.exitCode = 1;
}
