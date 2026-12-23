#!/usr/bin/env node
/**
 * Visual regression for Storybook.
 *
 * Build Storybook first (`pnpm build-storybook`), then:
 *   pnpm visual:test --grep="Components/DataTable"
 *   pnpm visual:update --grep="Components/DataTable" --direction=both
 *
 * Baselines are stored per platform (visual-baselines/<platform>/...), since
 * font rendering differs between operating systems.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

import pixelmatch from "pixelmatch";
import { chromium } from "playwright";
import { PNG } from "pngjs";

const project = fileURLToPath(new URL("..", import.meta.url));
const staticDir = path.join(project, "storybook-static");

const args = process.argv.slice(2);
const hasFlag = (flag) => args.includes(flag);
const getArg = (name, fallback) => {
  const arg = args.find((item) => item.startsWith(`--${name}=`));
  return arg ? arg.slice(name.length + 3) : fallback;
};

const configPath = path.join(project, "scripts", "visual.config.json");
const config = existsSync(configPath)
  ? JSON.parse(readFileSync(configPath, "utf8"))
  : {};

const update = hasFlag("--update");
const allowMissing = hasFlag("--allow-missing");
const headed = hasFlag("--headed");
const grep = getArg("grep", config.grep ?? "");
const themeArg = getArg("theme", config.theme ?? "light");
const directionArg = getArg("direction", config.direction ?? "ltr");
const threshold = Number(getArg("threshold", "0.1"));
const maxDiff = Number(getArg("maxdiff", "0.002"));
const port = Number(getArg("port", "6100"));
// Stories that show "today" must not change their baseline every day.
const fixedDate = getArg("date", "2025-06-15T12:00:00Z");

const themes = themeArg === "both" ? ["light", "dark"] : [themeArg];
const directions = directionArg === "both" ? ["ltr", "rtl"] : [directionArg];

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

if (stories.length === 0) {
  console.error("No stories matched.");
  process.exit(1);
}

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

const browser = await chromium.launch({ headless: !headed });
const context = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  reducedMotion: "reduce",
});
// Remote fonts load non-deterministically; always use the local fallback so
// screenshots are stable across runs.
await context.route("https://fonts.googleapis.com/**", (route) =>
  route.abort(),
);
await context.route("https://fonts.gstatic.com/**", (route) => route.abort());
// Freeze the clock so date-dependent stories are reproducible.
await context.addInitScript(
  ({ fixed }) => {
    const NativeDate = Date;
    const fixedTime = new NativeDate(fixed).getTime();

    class FixedDate extends NativeDate {
      constructor(...args) {
        if (args.length === 0) {
          super(fixedTime);
          return;
        }

        super(...args);
      }

      static now() {
        return fixedTime;
      }
    }

    window.Date = FixedDate;
  },
  { fixed: fixedDate },
);

const page = await context.newPage();

const updated = [];
const passed = [];
const failed = [];
const missing = [];

for (const story of stories) {
  for (const theme of themes) {
    for (const direction of directions) {
      const label = `${story.id} [${theme}/${direction}]`;
      const url =
        `http://localhost:${port}/iframe.html?id=${encodeURIComponent(story.id)}` +
        `&viewMode=story&globals=themeMode:${theme};direction:${direction}`;

      await page.goto(url, { waitUntil: "domcontentloaded" });
      await page.waitForSelector("#storybook-root", { timeout: 15000 });
      await page.evaluate(() => document.fonts?.ready);
      await page.waitForTimeout(250);

      const root = page.locator("#storybook-root");
      const box = await root.boundingBox().catch(() => null);
      const target =
        box && box.height > 4 && box.width > 4 ? root : page.locator("body");

      const buffer = await target.screenshot({ animations: "disabled" });
      const relative = path.join(
        process.platform,
        `${theme}-${direction}`,
        `${story.id}.png`,
      );
      const baselinePath = path.join(project, "visual-baselines", relative);
      const currentPath = path.join(project, "visual-current", relative);
      const diffPath = path.join(project, "visual-diffs", relative);

      if (update || !existsSync(baselinePath)) {
        mkdirSync(path.dirname(baselinePath), { recursive: true });
        writeFileSync(baselinePath, buffer);
        updated.push(label);
        if (!update) {
          missing.push(label);
        }
        continue;
      }

      const baseline = PNG.sync.read(readFileSync(baselinePath));
      const current = PNG.sync.read(buffer);

      if (
        baseline.width !== current.width ||
        baseline.height !== current.height
      ) {
        mkdirSync(path.dirname(currentPath), { recursive: true });
        writeFileSync(currentPath, buffer);
        failed.push(
          `${label} (size ${baseline.width}x${baseline.height} -> ${current.width}x${current.height})`,
        );
        continue;
      }

      const diff = new PNG({ width: baseline.width, height: baseline.height });
      const pixels = pixelmatch(
        baseline.data,
        current.data,
        diff.data,
        baseline.width,
        baseline.height,
        { threshold },
      );
      const ratio = pixels / (baseline.width * baseline.height);

      if (ratio > maxDiff) {
        mkdirSync(path.dirname(diffPath), { recursive: true });
        mkdirSync(path.dirname(currentPath), { recursive: true });
        writeFileSync(diffPath, PNG.sync.write(diff));
        writeFileSync(currentPath, buffer);
        failed.push(`${label} (${(ratio * 100).toFixed(2)}% pixels differ)`);
      } else {
        passed.push(label);
      }
    }
  }
}

await browser.close();
server.close();

console.log(
  `\nVisual tests: ${passed.length} passed, ${failed.length} failed, ` +
    `${updated.length} ${update ? "updated" : "written"}, ${missing.length} missing.`,
);

if (failed.length > 0) {
  console.error("\nFailures:");
  for (const failure of failed) {
    console.error(`  - ${failure}`);
  }
  console.error("\nDiff images: visual-diffs/");
  process.exit(1);
}

if (missing.length > 0 && !allowMissing) {
  console.error(
    "\nBaselines were missing for some stories and have been written. " +
      "Review them and run again (or pass --allow-missing).",
  );
  process.exit(1);
}
