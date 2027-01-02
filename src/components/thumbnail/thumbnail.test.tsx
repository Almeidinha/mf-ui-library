import { fireEvent, render, screen } from "@testing-library/react";

import { Thumbnail } from "./index";

const IMG_URL = "https://www.svgrepo.com/show/508699/landscape-placeholder.svg";

describe("Thumbnail Tests", () => {
  it("renders nothing when no imageUrl or fallbackUrl is provided", () => {
    const { container } = render(<Thumbnail imageUrl="" fallbackUrl="" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("uses fallbackUrl when imageUrl is empty", () => {
    render(
      <Thumbnail imageUrl="" fallbackUrl={IMG_URL} imageLabel="Preview" />,
    );
    const img = screen.getByRole("img", { name: "Preview" });
    expect(img).toHaveAttribute("src", IMG_URL);
  });

  it("defaults to a decorative image when imageLabel is omitted", () => {
    render(<Thumbnail imageUrl={IMG_URL} />);
    const img = screen.getByRole("presentation");
    expect(img).toHaveAttribute("alt", "");
  });

  it("renders with default size (medium)", () => {
    render(<Thumbnail imageUrl={IMG_URL} imageLabel="Thumbnail" />);
    const img = screen.getByRole("img", { name: "Thumbnail" });
    const box = img.parentElement;
    expect(box).toBeTruthy();
    expect(box).toHaveStyle("width: 60px");
    expect(box).toHaveStyle("height: 60px");
  });

  it.each([
    ["small", "40px"],
    ["medium", "60px"],
    ["large", "80px"],
  ] as const)("renders the Thumbnail with size %s", (size, px) => {
    render(<Thumbnail imageUrl={IMG_URL} size={size} imageLabel="Thumbnail" />);
    const img = screen.getByRole("img", { name: "Thumbnail" });
    const box = img.parentElement;
    expect(box).toBeTruthy();
    expect(box).toHaveStyle(`width: ${px}`);
    expect(box).toHaveStyle(`height: ${px}`);
  });

  it("sets alt text from imageLabel", () => {
    render(<Thumbnail imageUrl={IMG_URL} imageLabel="Avatar" />);
    expect(screen.getByRole("img", { name: "Avatar" })).toBeInTheDocument();
  });

  it("retries a new imageUrl after a previous failure", () => {
    const { rerender } = render(
      <Thumbnail
        imageUrl="https://example.invalid/broken.svg"
        fallbackUrl={IMG_URL}
        imageLabel="Thumbnail"
      />,
    );

    fireEvent.error(screen.getByRole("img", { name: "Thumbnail" }));
    expect(screen.getByRole("img", { name: "Thumbnail" })).toHaveAttribute(
      "src",
      IMG_URL,
    );

    rerender(
      <Thumbnail
        imageUrl="https://example.com/new.svg"
        fallbackUrl={IMG_URL}
        imageLabel="Thumbnail"
      />,
    );

    expect(screen.getByRole("img", { name: "Thumbnail" })).toHaveAttribute(
      "src",
      "https://example.com/new.svg",
    );
  });

  it("renders an empty box when primary and fallback both fail", () => {
    const { container } = render(
      <Thumbnail
        imageUrl="https://example.invalid/broken.svg"
        fallbackUrl="https://example.invalid/also-broken.svg"
        imageLabel="Thumbnail"
      />,
    );

    fireEvent.error(screen.getByRole("img", { name: "Thumbnail" }));
    fireEvent.error(screen.getByRole("img", { name: "Thumbnail" }));

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(container.firstChild).toBeInTheDocument();
  });

  it("falls back to medium for an invalid size", () => {
    render(
      <Thumbnail
        imageUrl={IMG_URL}
        // @ts-expect-error probing runtime guard
        size="huge"
        imageLabel="Thumbnail"
      />,
    );

    expect(
      screen.getByRole("img", { name: "Thumbnail" }).parentElement,
    ).toHaveStyle("width: 60px");
  });

  it("forwards refs and html attributes to the box", () => {
    const ref = { current: null as HTMLDivElement | null };
    render(<Thumbnail ref={ref} imageUrl={IMG_URL} data-testid="thumb" />);

    expect(ref.current?.tagName).toBe("DIV");
    expect(screen.getByTestId("thumb")).toBe(ref.current);
  });

  it("switches to fallbackUrl if the image fails to load", () => {
    render(
      <Thumbnail
        imageUrl="https://example.invalid/broken.svg"
        fallbackUrl={IMG_URL}
        imageLabel="Thumbnail"
      />,
    );

    const img = screen.getByRole("img", { name: "Thumbnail" });
    expect(img).toHaveAttribute("src", "https://example.invalid/broken.svg");

    fireEvent.error(img);
    expect(img).toHaveAttribute("src", IMG_URL);
  });
});
