import { render, screen } from "@testing-library/react";
import { BLUE } from "foundation/colors/base-palette";

import { Heatmap } from "./index";

const data = [
  { date: "2024-01-01", value: 1 },
  { date: "2024-01-02", value: 4 },
  { date: "2024-01-03", value: 10 },
];

describe("Heatmap Tests", () => {
  it("renders a labelled chart with a tooltip per datum", () => {
    const { container } = render(
      <Heatmap data={data} startDate="2024-01-01" endDate="2024-01-31" />,
    );

    expect(
      screen.getByRole("img", {
        name: "Heatmap with 3 entries from 2024-01-01 to 2024-01-31",
      }),
    ).toBeInTheDocument();
    expect(container.querySelectorAll("[title]")).toHaveLength(3);
  });

  it("maps values onto the color scale", () => {
    const { container } = render(
      <Heatmap data={data} startDate="2024-01-01" endDate="2024-01-31" />,
    );

    expect(container.querySelector('[title="2024-01-01: 1"]')).toHaveStyle({
      background: BLUE[200],
    });
    expect(container.querySelector('[title="2024-01-02: 4"]')).toHaveStyle({
      background: BLUE[400],
    });
    expect(container.querySelector('[title="2024-01-03: 10"]')).toHaveStyle({
      background: BLUE[600],
    });
  });

  it("uses custom colors and tooltip text", () => {
    const { container } = render(
      <Heatmap
        data={[{ date: "2024-01-01", value: 5 }]}
        startDate="2024-01-01"
        endDate="2024-01-01"
        colors={["#eee", "#999", "#000"]}
        tooltipFormatter={(datum) =>
          datum ? `${datum.value} events on ${datum.date}` : ""
        }
      />,
    );

    const cell = container.querySelector('[title="5 events on 2024-01-01"]');
    expect(cell).toHaveStyle({ background: "#000" });
  });

  it("renders month labels and a legend", () => {
    render(
      <Heatmap
        data={data}
        startDate="2024-01-01"
        endDate="2024-03-31"
        colors={["#eee", "#000"]}
      />,
    );

    expect(screen.getByText("Jan")).toBeInTheDocument();
    expect(screen.getByText("Feb")).toBeInTheDocument();
    expect(screen.getByText("Mar")).toBeInTheDocument();
    expect(screen.getByText("Less")).toBeInTheDocument();
    expect(screen.getByText("More")).toBeInTheDocument();
  });

  it("hides labels and legend on request", () => {
    render(
      <Heatmap
        data={data}
        startDate="2024-01-01"
        endDate="2024-01-31"
        showLegend={false}
        showMonthLabels={false}
        showWeekdayLabels={false}
      />,
    );

    expect(screen.queryByText("Less")).not.toBeInTheDocument();
    expect(screen.queryByText("Mon")).not.toBeInTheDocument();
    expect(screen.queryByText("Jan")).not.toBeInTheDocument();
  });

  it("handles empty data", () => {
    const { container } = render(
      <Heatmap data={[]} startDate="2024-01-01" endDate="2024-01-07" />,
    );

    expect(container.querySelectorAll("[title]")).toHaveLength(0);
    expect(
      screen.getByRole("img", {
        name: "Heatmap with 0 entries from 2024-01-01 to 2024-01-07",
      }),
    ).toBeInTheDocument();
  });

  it("applies the cell size", () => {
    const { container } = render(
      <Heatmap
        data={[{ date: "2024-01-01", value: 1 }]}
        startDate="2024-01-01"
        endDate="2024-01-01"
        cellSize={20}
      />,
    );

    expect(container.querySelector('[title="2024-01-01: 1"]')).toHaveStyle({
      width: "20px",
      height: "20px",
    });
  });
});
