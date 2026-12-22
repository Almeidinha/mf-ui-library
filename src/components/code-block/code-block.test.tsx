import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, vi } from "vitest";

import { CodeBlock } from "./index";

const code = "const answer = 42;\nconsole.log(answer);";

describe("CodeBlock Tests", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: undefined,
    });
  });

  it("renders the code", () => {
    render(<CodeBlock code={code} copyable={false} />);

    expect(screen.getByText(/const answer = 42/)).toBeInTheDocument();
  });

  it("adds a language class", () => {
    const { container } = render(
      <CodeBlock code={code} language="ts" copyable={false} />,
    );

    expect(container.querySelector("code")).toHaveClass("language-ts");
  });

  it("renders a filename header", () => {
    render(<CodeBlock code={code} filename="example.ts" />);

    expect(screen.getByText("example.ts")).toBeInTheDocument();
  });

  it("copies the code", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    render(<CodeBlock code={code} />);

    await user.click(screen.getByRole("button", { name: "Copy code" }));

    expect(writeText).toHaveBeenCalledWith(code);
  });

  it("renders line numbers", () => {
    const { container } = render(
      <CodeBlock code={code} showLineNumbers copyable={false} />,
    );

    expect(container.querySelectorAll("[data-line-number]")).toHaveLength(2);
  });

  it("limits the height when maxHeight is set", () => {
    render(<CodeBlock code={code} maxHeight={120} copyable={false} />);

    expect(screen.getByText(/const answer/).closest("pre")).toHaveStyle({
      maxHeight: "120px",
    });
  });
});
