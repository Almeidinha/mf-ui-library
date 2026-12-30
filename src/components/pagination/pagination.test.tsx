import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";

import { Pagination } from "./pagination";

type OptionalHTMLInputElement = HTMLInputElement | null;

describe("Pagination Input Tests", () => {
  const option = {
    page: 2,
    total: 10,
  };

  it("should render the pagination component and handle event after click", () => {
    const spyOnChange = vi.fn();
    render(
      <Pagination
        page={option.page}
        totalPages={option.total}
        onChange={spyOnChange}
      />,
    );

    const paginationInput: HTMLInputElement =
      screen.getByLabelText("Current page");
    const previousPage = screen.getByLabelText("Previous page");
    const nextPage = screen.getByLabelText("Next page");

    expect(spyOnChange).not.toHaveBeenCalled();
    expect(paginationInput.value).toBe("2");

    fireEvent.click(nextPage);
    expect(spyOnChange).toHaveBeenCalledWith(3);

    fireEvent.click(previousPage);
    expect(spyOnChange).toHaveBeenCalledWith(1);
  });

  it("should not render the pagination input if flag is on", () => {
    const spyOnChange = vi.fn();
    render(
      <Pagination
        showPageInfo={false}
        page={1}
        totalPages={option.total}
        onChange={spyOnChange}
      />,
    );

    expect(spyOnChange).not.toHaveBeenCalled();

    const paginationInput: OptionalHTMLInputElement =
      screen.queryByLabelText("Current page");
    expect(paginationInput).toBeNull();

    const previousPage = screen.getByLabelText("Previous page");
    const nextPage = screen.getByLabelText("Next page");

    fireEvent.click(nextPage);
    expect(spyOnChange).toHaveBeenCalledWith(2);

    fireEvent.click(previousPage);
    expect(spyOnChange).toHaveBeenCalledTimes(1);
  });

  it("commits the typed page on Enter without submitting a surrounding form", () => {
    const spyOnChange = vi.fn();
    render(<Pagination page={2} totalPages={10} onChange={spyOnChange} />);
    const paginationInput = screen.getByLabelText("Current page");

    fireEvent.change(paginationInput, { target: { value: "5" } });
    const notPrevented = fireEvent.keyDown(paginationInput, {
      key: "Enter",
    });

    expect(notPrevented).toBe(false);
    expect(spyOnChange).toHaveBeenCalledTimes(1);
    expect(spyOnChange).toHaveBeenCalledWith(5);
  });

  it("steps from the typed (uncommitted) page when clicking next", () => {
    const spyOnChange = vi.fn();
    render(<Pagination page={2} totalPages={10} onChange={spyOnChange} />);
    const paginationInput = screen.getByLabelText("Current page");

    fireEvent.change(paginationInput, { target: { value: "5" } });
    fireEvent.click(screen.getByLabelText("Next page"));

    expect(spyOnChange).toHaveBeenCalledTimes(1);
    expect(spyOnChange).toHaveBeenCalledWith(6);
  });

  it("reflects external page changes in the input", () => {
    const { rerender } = render(
      <Pagination page={2} totalPages={10} onChange={() => undefined} />,
    );

    rerender(
      <Pagination page={7} totalPages={10} onChange={() => undefined} />,
    );

    expect(screen.getByLabelText<HTMLInputElement>("Current page").value).toBe(
      "7",
    );
  });

  it("truncates a fractional totalPages for display", () => {
    render(
      <Pagination page={1} totalPages={10.9} onChange={() => undefined} />,
    );

    expect(screen.getByText("/10")).toBeInTheDocument();
  });

  it("labels the page size selector accessibly with unique ids per instance", () => {
    const { container } = render(
      <>
        <Pagination
          page={1}
          totalPages={10}
          showPageSizeSelector
          onChange={() => undefined}
        />
        <Pagination
          page={1}
          totalPages={10}
          showPageSizeSelector
          onChange={() => undefined}
        />
      </>,
    );

    expect(screen.getAllByLabelText("Items per page")).toHaveLength(2);
    const ids = [...container.querySelectorAll("[id]")].map((el) => el.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
