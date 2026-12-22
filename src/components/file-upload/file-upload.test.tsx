import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { FileUpload, formatFileSize } from "./index";

function makeFile(name: string, size = 10, type = "text/csv") {
  return new File([new Uint8Array(size)], name, { type });
}

function getInput(container: HTMLElement) {
  return container.querySelector('input[type="file"]') as HTMLInputElement;
}

function selectFiles(container: HTMLElement, files: File[]) {
  fireEvent.change(getInput(container), { target: { files } });
}

describe("FileUpload Tests", () => {
  it("renders the dropzone, label and help text", () => {
    render(<FileUpload label="Import data" helpText="CSV up to 1 MB" />);

    expect(
      screen.getByRole("button", { name: "Import data" }),
    ).toBeInTheDocument();
    expect(screen.getByText("CSV up to 1 MB")).toBeInTheDocument();
  });

  it("adds a file and lists it", () => {
    const handleChange = vi.fn();
    const { container } = render(<FileUpload onChange={handleChange} />);
    const file = makeFile("data.csv");

    selectFiles(container, [file]);

    expect(handleChange).toHaveBeenCalledWith([file]);
    expect(screen.getByText("data.csv")).toBeInTheDocument();
    expect(screen.getByText(formatFileSize(file.size))).toBeInTheDocument();
  });

  it("rejects files larger than maxSize", () => {
    const handleReject = vi.fn();
    const { container } = render(
      <FileUpload maxSize={5} onReject={handleReject} />,
    );
    const file = makeFile("big.csv", 10);

    selectFiles(container, [file]);

    expect(screen.queryByText("big.csv")).not.toBeInTheDocument();
    expect(handleReject).toHaveBeenCalledWith([{ file, reason: "size" }]);
  });

  it("rejects files that do not match accept", () => {
    const handleReject = vi.fn();
    const { container } = render(
      <FileUpload accept=".csv" onReject={handleReject} />,
    );
    const file = makeFile("image.png", 10, "image/png");

    selectFiles(container, [file]);

    expect(handleReject).toHaveBeenCalledWith([{ file, reason: "type" }]);
  });

  it("respects maxFiles", () => {
    const handleReject = vi.fn();
    const { container } = render(
      <FileUpload multiple maxFiles={1} onReject={handleReject} />,
    );
    const first = makeFile("first.csv");
    const second = makeFile("second.csv");

    selectFiles(container, [first]);
    selectFiles(container, [second]);

    expect(screen.getByText("first.csv")).toBeInTheDocument();
    expect(screen.queryByText("second.csv")).not.toBeInTheDocument();
    expect(handleReject).toHaveBeenCalledWith([
      { file: second, reason: "count" },
    ]);
  });

  it("replaces the file in single mode", () => {
    const { container } = render(<FileUpload />);
    const first = makeFile("first.csv");
    const second = makeFile("second.csv");

    selectFiles(container, [first]);
    selectFiles(container, [second]);

    expect(screen.queryByText("first.csv")).not.toBeInTheDocument();
    expect(screen.getByText("second.csv")).toBeInTheDocument();
  });

  it("removes a file", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();
    const { container } = render(<FileUpload onChange={handleChange} />);
    const file = makeFile("data.csv");

    selectFiles(container, [file]);
    await user.click(screen.getByRole("button", { name: "Remove data.csv" }));

    expect(screen.queryByText("data.csv")).not.toBeInTheDocument();
    expect(handleChange).toHaveBeenLastCalledWith([]);
  });

  it("supports a controlled value", () => {
    const handleChange = vi.fn();
    const file = makeFile("pinned.csv");
    const { container } = render(
      <FileUpload value={[file]} onChange={handleChange} />,
    );

    expect(screen.getByText("pinned.csv")).toBeInTheDocument();

    const next = makeFile("next.csv");
    selectFiles(container, [next]);

    expect(handleChange).toHaveBeenCalledWith([next]);
    expect(screen.getByText("pinned.csv")).toBeInTheDocument();
    expect(screen.queryByText("next.csv")).not.toBeInTheDocument();
  });

  it("accepts files dropped on the dropzone", () => {
    const handleChange = vi.fn();
    render(<FileUpload onChange={handleChange} />);
    const file = makeFile("dropped.csv");

    fireEvent.drop(screen.getByRole("button"), {
      dataTransfer: { files: [file] },
    });

    expect(handleChange).toHaveBeenCalledWith([file]);
  });

  it("does nothing when disabled", () => {
    const handleChange = vi.fn();
    const { container } = render(
      <FileUpload disabled onChange={handleChange} />,
    );

    fireEvent.drop(screen.getByRole("button"), {
      dataTransfer: { files: [makeFile("dropped.csv")] },
    });

    expect(handleChange).not.toHaveBeenCalled();
    expect(getInput(container)).toBeDisabled();
  });

  it("renders error messages", () => {
    render(<FileUpload errors={[{ message: "File is required" }]} />);

    expect(screen.getByRole("alert")).toHaveTextContent("File is required");
  });

  it("formats file sizes", () => {
    expect(formatFileSize(512)).toBe("512 B");
    expect(formatFileSize(2048)).toBe("2.0 KB");
    expect(formatFileSize(3 * 1024 * 1024)).toBe("3.0 MB");
  });
});
