import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppointmentInquiries } from "./inquiries";

const mock = vi.hoisted(() => ({ fetch: vi.fn(), user: { id: "customer", roles: ["CUSTOMER"] } }));
vi.mock("@/features/auth/hooks/useAuth", () => ({
  useAuth: () => ({ user: mock.user, authFetch: mock.fetch }),
}));
afterEach(() => {
  cleanup();
  mock.fetch.mockReset();
});

describe("inquiry loading and refresh", () => {
  it("keeps the existing request on screen during a slow refresh and a refresh failure", async () => {
    let finish!: (page: { items: unknown[]; nextCursor: string | null }) => void;
    mock.fetch.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    );
    render(<AppointmentInquiries />);
    expect(screen.getByRole("status")).toHaveTextContent("Đang tải yêu cầu đặt lịch…");
    expect(screen.queryByText("Bạn chưa có yêu cầu đặt lịch nào.")).not.toBeInTheDocument();
    await waitFor(() => expect(mock.fetch).toHaveBeenCalledTimes(1));
    await act(async () =>
      finish({
        items: [
          {
            id: "request-1",
            customerId: "customer",
            customerName: "Khách",
            providerId: "provider-1",
            providerName: "KTV",
            serviceName: "Chăm sóc cổ vai gáy",
            status: "PENDING",
            location: "ON_SITE",
            address: "Tại cơ sở",
            requestedAt: "2026-10-15T12:00:00Z",
            notes: "",
          },
        ],
        nextCursor: null,
      }),
    );
    expect(await screen.findByText(/Chăm sóc cổ vai gáy/)).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    let fail!: (error: Error) => void;
    mock.fetch.mockImplementationOnce(
      () =>
        new Promise((_resolve, reject) => {
          fail = reject;
        }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Tải lại" }));
    expect(screen.getByRole("status")).toHaveTextContent("Đang cập nhật yêu cầu đặt lịch…");
    expect(screen.getByText(/Chăm sóc cổ vai gáy/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hủy yêu cầu" })).toBeDisabled();
    await act(async () => fail(new Error("offline")));
    expect(await screen.findByRole("alert")).toHaveTextContent("Chưa tải được yêu cầu đặt lịch");
    expect(screen.getByText(/Chăm sóc cổ vai gáy/)).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tải lại" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Hủy yêu cầu" })).toBeEnabled();
  });

  it("loads five initially, appends the next page only once, and stops at the end", async () => {
    const make = (n: number) => ({
      id: String(n),
      customerId: "customer",
      providerId: "ktv",
      providerName: "KTV",
      serviceName: "Dịch vụ " + n,
      status: "CANCELLED",
      location: "ON_SITE",
      address: "Mộc Maria",
      requestedAt: "2026-10-15T12:00:00Z",
      notes: "",
    });
    let onIntersect!: IntersectionObserverCallback;
    const disconnect = vi.fn();
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: IntersectionObserverCallback) {
          onIntersect = callback;
        }
        observe() {}
        disconnect = disconnect;
      },
    );
    try {
      mock.fetch.mockResolvedValueOnce({ items: [1, 2, 3, 4, 5].map(make), nextCursor: "page-2" });
      let finish!: (page: { items: unknown[]; nextCursor: null }) => void;
      mock.fetch.mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            finish = resolve;
          }),
      );
      const { container } = render(<AppointmentInquiries />);
      await screen.findByText(/Dịch vụ 5/);
      await waitFor(() => expect(onIntersect).toBeTypeOf("function"));
      expect(container.querySelectorAll(".mm-inquiry-card")).toHaveLength(5);
      expect(mock.fetch).toHaveBeenCalledWith("/appointment-inquiries/history", {
        cache: "no-store",
      });
      await act(async () => {
        const entries = [{ isIntersecting: true }] as IntersectionObserverEntry[];
        onIntersect(entries, {} as IntersectionObserver);
        onIntersect(entries, {} as IntersectionObserver);
      });
      expect(mock.fetch).toHaveBeenCalledTimes(2);
      expect(mock.fetch).toHaveBeenLastCalledWith("/appointment-inquiries/history?cursor=page-2", {
        cache: "no-store",
      });
      expect(screen.getByRole("status")).toHaveTextContent("Đang tải thêm lịch đặt");
      await act(async () => finish({ items: [5, 6, 7].map(make), nextCursor: null }));
      expect(container.querySelectorAll(".mm-inquiry-card")).toHaveLength(7);
      expect(screen.queryByRole("button", { name: "Xem thêm lịch đặt" })).not.toBeInTheDocument();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("keeps loaded cards when load more fails and retries the same cursor manually", async () => {
    const row = {
      id: "first",
      customerId: "customer",
      providerId: "ktv",
      providerName: "KTV",
      serviceName: "Dịch vụ đầu",
      status: "CANCELLED",
      location: "ON_SITE",
      address: "Mộc Maria",
      requestedAt: "2026-10-15T12:00:00Z",
      notes: "",
    };
    mock.fetch.mockResolvedValueOnce({ items: [row], nextCursor: "retry" });
    mock.fetch.mockRejectedValueOnce(new Error("offline"));
    mock.fetch.mockResolvedValueOnce({
      items: [{ ...row, id: "second", serviceName: "Dịch vụ tiếp" }],
      nextCursor: null,
    });
    render(<AppointmentInquiries />);
    fireEvent.click(await screen.findByRole("button", { name: "Xem thêm lịch đặt" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.getByText(/Dịch vụ đầu/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Xem thêm lịch đặt" }));
    expect(await screen.findByText(/Dịch vụ tiếp/)).toBeInTheDocument();
    expect(mock.fetch.mock.calls[1][0]).toEqual(mock.fetch.mock.calls[2][0]);
  });
});
