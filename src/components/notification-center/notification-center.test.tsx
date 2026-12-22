import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";

import { NotificationCenter, NotificationItem } from "./index";

const notifications: NotificationItem[] = [
  {
    id: "1",
    title: "Export ready",
    description: "Your CSV is ready to download",
    timestamp: "2m ago",
  },
  { id: "2", title: "New comment", read: true },
  { id: "3", title: "Job failed", timestamp: "1h ago" },
];

async function openCenter() {
  const user = userEvent.setup();
  render(<NotificationCenter notifications={notifications} />);
  await user.click(screen.getByRole("button", { name: /notifications/i }));

  return user;
}

describe("NotificationCenter Tests", () => {
  it("shows the unread count on the trigger", () => {
    render(<NotificationCenter notifications={notifications} />);

    expect(
      screen.getByRole("button", { name: "Notifications, 2 unread" }),
    ).toBeInTheDocument();
  });

  it("opens the panel and lists every notification", async () => {
    await openCenter();

    expect(
      await screen.findByRole("dialog", { name: "Notifications" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Export ready")).toBeInTheDocument();
    expect(screen.getByText("New comment")).toBeInTheDocument();
    expect(screen.getByText("Job failed")).toBeInTheDocument();
  });

  it("selects a notification", async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();
    const onClick = vi.fn();

    render(
      <NotificationCenter
        notifications={[{ ...notifications[0], onClick }]}
        onNotificationClick={handleClick}
      />,
    );

    await user.click(screen.getByRole("button", { name: /notifications/i }));
    await user.click(screen.getByRole("button", { name: /Export ready/ }));

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(handleClick).toHaveBeenCalledWith(
      expect.objectContaining({ id: "1" }),
    );
  });

  it("dismisses a notification without selecting it", async () => {
    const user = userEvent.setup();
    const handleDismiss = vi.fn();
    const handleClick = vi.fn();

    render(
      <NotificationCenter
        notifications={notifications}
        onDismiss={handleDismiss}
        onNotificationClick={handleClick}
      />,
    );

    await user.click(screen.getByRole("button", { name: /notifications/i }));
    await user.click(
      screen.getByRole("button", { name: "Dismiss Export ready" }),
    );

    expect(handleDismiss).toHaveBeenCalledWith("1");
    expect(handleClick).not.toHaveBeenCalled();
  });

  it("marks everything as read", async () => {
    const user = userEvent.setup();
    const handleMarkAllRead = vi.fn();

    render(
      <NotificationCenter
        notifications={notifications}
        onMarkAllRead={handleMarkAllRead}
      />,
    );

    await user.click(screen.getByRole("button", { name: /notifications/i }));
    await user.click(screen.getByRole("button", { name: "Mark all as read" }));

    expect(handleMarkAllRead).toHaveBeenCalledTimes(1);
  });

  it("does not mark read notifications as unread", async () => {
    await openCenter();

    const readRow = screen.getByRole("button", { name: /New comment/ });

    expect(readRow).not.toHaveTextContent("Unread");
  });

  it("renders an empty state", async () => {
    const user = userEvent.setup();
    render(<NotificationCenter notifications={[]} />);

    await user.click(screen.getByRole("button", { name: "Notifications" }));

    expect(screen.getByText("You're all caught up.")).toBeInTheDocument();
  });

  it("does not open when disabled", async () => {
    const user = userEvent.setup();
    render(<NotificationCenter notifications={notifications} disabled />);

    await user.click(screen.getByRole("button", { name: /notifications/i }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
