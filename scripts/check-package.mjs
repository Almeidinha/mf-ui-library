import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { build } from "esbuild";

const project = fileURLToPath(new URL("..", import.meta.url));
const require = createRequire(import.meta.url);
const temporary = mkdtempSync(path.join(tmpdir(), "mf-ui-package-"));
const manifest = JSON.parse(
  readFileSync(path.join(project, "package.json"), "utf8"),
);
const npm = process.platform === "win32" ? "npm.cmd" : "npm";

try {
  const packed = JSON.parse(
    execFileSync(
      npm,
      ["pack", "--ignore-scripts", "--json", "--pack-destination", temporary],
      { cwd: project, encoding: "utf8" },
    ),
  );
  const tarball = path.join(temporary, packed[0].filename);
  assert.ok(
    packed[0].files.every(({ path: file }) => !file.startsWith("src/")),
    "The package must contain built files, not source or tests",
  );
  const subpaths = Object.keys(manifest.exports)
    .filter((name) => name !== "." && name !== "./package.json")
    .map((name) => `${manifest.name}/${name.slice(2)}`);
  // Optional peers are installed by consumers that use the matching
  // subpaths; install all of them here so every subpath can be imported.
  const optionalPeers = Object.entries(manifest.peerDependencies ?? {})
    .filter(([name]) => manifest.peerDependenciesMeta?.[name]?.optional)
    .map(([name, range]) => `${name}@${range}`);

  for (const major of [18, 19]) {
    const consumer = path.join(temporary, `react-${major}`);
    // npm creates the install directory through the supplied prefix.
    execFileSync(
      npm,
      [
        "install",
        "--prefix",
        consumer,
        "--ignore-scripts",
        "--no-audit",
        "--no-fund",
        "--package-lock=false",
        tarball,
        `react@${major}`,
        `react-dom@${major}`,
        `@types/react@${major}`,
        `@types/react-dom@${major}`,
        "styled-components@6.3.11",
        ...optionalPeers,
      ],
      { stdio: "pipe" },
    );
    writeFileSync(
      path.join(consumer, "check.cjs"),
      `
      const assert = require('node:assert/strict');
      const React = require('react');
      const { renderToString } = require('react-dom/server');
      const ui = require(${JSON.stringify(manifest.name)});
      assert.match(renderToString(React.createElement(ui.Button, null, 'Packed consumer')), /Packed consumer/);
      assert.equal(ui.Icon.Bell, ui.BellIcon);
      assert.ok(renderToString(React.createElement(ui.DatePicker, { defaultValue: '2024-01-15', label: 'Date' })).includes('15/01/2024'));
      for (const name of ${JSON.stringify(subpaths)}) assert.ok(require(name));
    `,
    );
    execFileSync(process.execPath, [path.join(consumer, "check.cjs")], {
      cwd: consumer,
      stdio: "pipe",
    });
    writeFileSync(
      path.join(consumer, "check.mjs"),
      `
      import assert from 'node:assert/strict';
      import React from 'react';
      import { renderToString } from 'react-dom/server';
      import { Button, BellIcon, Icon, DatePicker } from ${JSON.stringify(manifest.name)};
      assert.match(renderToString(React.createElement(Button, null, 'ESM consumer')), /ESM consumer/);
      assert.equal(Icon.Bell, BellIcon);
      assert.ok(renderToString(React.createElement(DatePicker, { defaultValue: '2024-01-15', label: 'Date' })).includes('15/01/2024'));
      for (const name of ${JSON.stringify(subpaths)}) assert.ok(await import(name));
    `,
    );
    execFileSync(process.execPath, [path.join(consumer, "check.mjs")], {
      cwd: consumer,
      stdio: "pipe",
    });
    writeFileSync(
      path.join(consumer, "refs.mjs"),
      `
      import assert from 'node:assert/strict';
      import { createRequire } from 'node:module';
      const projectRequire = createRequire(${JSON.stringify(path.join(project, "package.json"))});
      const { JSDOM } = projectRequire('jsdom');
      const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost/' });
      globalThis.window = dom.window;
      globalThis.document = dom.window.document;
      globalThis.HTMLElement = dom.window.HTMLElement;
      globalThis.Node = dom.window.Node;
      globalThis.IS_REACT_ACT_ENVIRONMENT = true;
      const React = await import('react');
      const { createRoot } = await import('react-dom/client');
      const { useMergedRefs } = await import('${manifest.name}/hooks');
      const state = { setups: 0, cleanups: 0 };
      const objectRef = React.createRef();
      const callback = () => { state.setups += 1; return () => { state.cleanups += 1; }; };
      function Example() { const ref = useMergedRefs(objectRef, callback); return React.createElement('div', { ref }, 'Target'); }
      const root = createRoot(document.getElementById('root'));
      await React.act(async () => { root.render(React.createElement(Example)); });
      assert.equal(objectRef.current.textContent, 'Target');
      await React.act(async () => { root.render(React.createElement(Example)); });
      assert.equal(state.setups, 1);
      await React.act(async () => { root.unmount(); });
      assert.equal(objectRef.current, null);
      assert.equal(state.cleanups, 1);
      dom.window.close();
    `,
    );
    execFileSync(process.execPath, [path.join(consumer, "refs.mjs")], {
      cwd: consumer,
      stdio: "pipe",
    });
    writeFileSync(
      path.join(consumer, "types.tsx"),
      `
      import { Button, BellIcon, CheckboxV2, CardV2 } from '${manifest.name}';
      import { Button as SubpathButton } from '${manifest.name}/button';
      import { BellIcon as SubpathIcon } from '${manifest.name}/icons';
      export const example = <CardV2 heading="Consumer"><Button>Root</Button><SubpathButton>Subpath</SubpathButton><BellIcon /><SubpathIcon /><CheckboxV2 defaultChecked /></CardV2>;
    `,
    );
    execFileSync(
      process.execPath,
      [
        require.resolve("typescript/bin/tsc"),
        "--noEmit",
        "--skipLibCheck",
        "--strict",
        "--jsx",
        "react-jsx",
        "--module",
        "NodeNext",
        "--moduleResolution",
        "NodeNext",
        "--target",
        "ES2022",
        path.join(consumer, "types.tsx"),
      ],
      { cwd: consumer, stdio: "pipe" },
    );

    const { outputFiles, metafile } = await build({
      stdin: {
        contents: `export { BellIcon } from '${manifest.name}/icons';`,
        resolveDir: consumer,
      },
      bundle: true,
      write: false,
      minify: true,
      format: "esm",
      metafile: true,
      external: ["react", "react/jsx-runtime", "styled-components"],
    });
    const inputs = Object.keys(metafile.inputs);
    assert.ok(
      !inputs.some((name) =>
        /recharts|react-multi-date-picker|react-virtuoso/.test(name),
      ),
      "One icon must not import charts, calendar, or virtualization dependencies",
    );
    assert.ok(
      outputFiles[0].contents.byteLength < 30_000,
      "One icon must remain below 30 KB with peers external",
    );
    const buttonBundle = await build({
      stdin: {
        contents: `export { Button } from '${manifest.name}/button';`,
        resolveDir: consumer,
      },
      bundle: true,
      write: false,
      minify: true,
      format: "esm",
      metafile: true,
      external: [
        "react",
        "react/jsx-runtime",
        "react-dom",
        "styled-components",
      ],
    });
    assert.ok(
      !Object.keys(buttonBundle.metafile.inputs).some((name) =>
        /recharts|react-multi-date-picker|react-virtuoso/.test(name),
      ),
      "Button must not import charts, calendar, or virtualization dependencies",
    );
    assert.ok(
      buttonBundle.outputFiles[0].contents.byteLength < 100_000,
      "Button must remain below 100 KB with peers external",
    );
    console.log(
      `React ${major}: CJS, native ESM, subpaths, consumer types, and ref lifecycle passed; BellIcon bundle ${outputFiles[0].contents.byteLength} bytes; Button bundle ${buttonBundle.outputFiles[0].contents.byteLength} bytes.`,
    );
  }
} catch (error) {
  if (error.stdout) {
    process.stderr.write(error.stdout);
  }
  if (error.stderr) {
    process.stderr.write(error.stderr);
  }
  throw error;
} finally {
  rmSync(temporary, { recursive: true, force: true });
}
