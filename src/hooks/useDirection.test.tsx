import { render, screen } from "@testing-library/react";
import { CSSProperties } from "react";

import { useDirection } from "./useDirection";

function Probe({ style }: { style?: CSSProperties }) {
  const [ref, direction] = useDirection<HTMLDivElement>();

  return (
    <div ref={ref} style={style} data-testid="probe">
      {direction}
    </div>
  );
}

describe("useDirection", () => {
  it("defaults to ltr", () => {
    render(<Probe />);

    expect(screen.getByTestId("probe")).toHaveTextContent("ltr");
  });

  it("detects rtl from the element", () => {
    render(<Probe style={{ direction: "rtl" }} />);

    expect(screen.getByTestId("probe")).toHaveTextContent("rtl");
  });
});
