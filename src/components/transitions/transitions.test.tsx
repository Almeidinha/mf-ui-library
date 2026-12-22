import { render, screen, waitFor } from "@testing-library/react";

import { Fade } from "./index";

describe("Transitions Tests", () => {
  it("applies transition styles to its child", () => {
    render(
      <Fade in>
        <div>Content</div>
      </Fade>,
    );

    expect(screen.getByText("Content")).toHaveStyle({
      transitionProperty: "opacity",
    });
  });

  it("does not mount when closed with mountOnEnter", () => {
    render(
      <Fade in={false} mountOnEnter>
        <div>Content</div>
      </Fade>,
    );

    expect(screen.queryByText("Content")).not.toBeInTheDocument();
  });

  it("mounts on open and unmounts after exit", async () => {
    const renderFade = (isIn: boolean) => (
      <Fade in={isIn} mountOnEnter unmountOnExit timeout={10}>
        <div>Content</div>
      </Fade>
    );

    const { rerender } = render(renderFade(false));

    expect(screen.queryByText("Content")).not.toBeInTheDocument();

    rerender(renderFade(true));

    expect(screen.getByText("Content")).toBeInTheDocument();

    rerender(renderFade(false));

    await waitFor(
      () => {
        expect(screen.queryByText("Content")).not.toBeInTheDocument();
      },
      { timeout: 1000 },
    );
  });
});
