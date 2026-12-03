import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { AuthResponse } from "../auth.types";
import { RequireAuth } from "../components/RequireAuth";
import { useAuth } from "../hooks/useAuth";
import { AuthProvider } from "./AuthProvider";

const mocks = vi.hoisted(() => ({
  apiRequest: vi.fn(),
  parseApiResponse: vi.fn(),
  replace: vi.fn(),
}));

vi.mock("../auth-api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../auth-api")>();
  return { ...actual, apiRequest: mocks.apiRequest, parseApiResponse: mocks.parseApiResponse };
});
vi.mock("next/navigation", () => ({
  usePathname: () => "/tai-khoan",
  useRouter: () => ({ replace: mocks.replace }),
}));
vi.mock("next/image", () => ({ default: () => null }));

const loggedIn: AuthResponse = {
  accessToken: "test-access-token",
  user: {
    id: "ktv-test",
    email: null,
    phone: null,
    displayName: "Test KTV",
    isActive: true,
    mustChangePassword: false,
    sessionId: "session-test",
    roles: ["THERAPIST"],
    permissions: [],
  },
};

function renderProtectedPage() {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <AuthProvider>
        <ManualLogin />
        <RequireAuth>
          <div>Trang của KTV</div>
        </RequireAuth>
      </AuthProvider>
    </QueryClientProvider>,
  );
}

function ManualLogin() {
  const { login, register, logout } = useAuth();
  return (
    <>
      <button type="button" onClick={() => void logout()}>
        Đăng xuất thử
      </button>
      <button
        type="button"
        onClick={() => void login({ identifier: "test@example.com", password: "test-password" })}
      >
        Đăng nhập thử
      </button>
      <button
        type="button"
        onClick={() =>
          void register({
            displayName: "New test member",
            email: "new@example.invalid",
            password: "Test-only-password",
          })
        }
      >
        Đăng ký thử
      </button>
    </>
  );
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
beforeEach(() => {
  vi.clearAllMocks();
});

describe("session bootstrap on a new iPhone/Safari", () => {
  it("uses global logout for the standard logout action", async () => {
    mocks.apiRequest.mockResolvedValue({ status: 200 });
    mocks.parseApiResponse.mockResolvedValue(loggedIn);
    renderProtectedPage();
    await screen.findByText("Trang của KTV");
    fireEvent.click(screen.getByRole("button", { name: "Đăng xuất thử" }));
    await waitFor(() =>
      expect(mocks.apiRequest).toHaveBeenCalledWith(
        "/auth/logout-all",
        { method: "POST" },
        loggedIn.accessToken,
      ),
    );
    await waitFor(() => expect(screen.queryByText("Trang của KTV")).not.toBeInTheDocument());
  });
  it("clears the UI when another tab logs out", async () => {
    mocks.apiRequest.mockResolvedValue({ status: 200 });
    mocks.parseApiResponse.mockResolvedValue(loggedIn);
    renderProtectedPage();
    await screen.findByText("Trang của KTV");
    act(() =>
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: "moc-maria:logout-all",
          newValue: JSON.stringify({ userId: loggedIn.user.id, at: Date.now() }),
        }),
      ),
    );
    await waitFor(() => expect(screen.queryByText("Trang của KTV")).not.toBeInTheDocument());
  });
  it("offers the configured community link only after a successful signup without blocking registration", async () => {
    mocks.apiRequest.mockImplementation((path: string) =>
      Promise.resolve({ status: path === "/auth/refresh" ? 401 : 200, path }),
    );
    mocks.parseApiResponse.mockImplementation((response: { path: string }) =>
      Promise.resolve(
        response.path === "/referrals/community"
          ? { url: "https://zalo.me/g/IsolatedQA" }
          : loggedIn,
      ),
    );
    renderProtectedPage();
    await waitFor(() => expect(mocks.replace).toHaveBeenCalled());
    expect(mocks.apiRequest.mock.calls.some(([path]) => path === "/referrals/community")).toBe(
      false,
    );
    fireEvent.click(screen.getByRole("button", { name: "Đăng ký thử" }));
    expect(await screen.findByText("Trang của KTV")).toBeInTheDocument();
    expect(await screen.findByRole("link", { name: "Tham gia nhóm Zalo" })).toHaveAttribute(
      "href",
      "https://zalo.me/g/IsolatedQA",
    );
    fireEvent.click(screen.getByRole("button", { name: "Để sau" }));
    expect(screen.queryByRole("link", { name: "Tham gia nhóm Zalo" })).not.toBeInTheDocument();
    expect(screen.getByText("Trang của KTV")).toBeInTheDocument();
  });
  it("opens the protected page when refreshing the session succeeds", async () => {
    mocks.apiRequest.mockResolvedValue({ status: 200 });
    mocks.parseApiResponse.mockResolvedValue(loggedIn);
    renderProtectedPage();
    expect(await screen.findByText("Trang của KTV")).toBeInTheDocument();
    await waitFor(() => expect(document.body).toHaveAttribute("data-moc-auth-settled"));
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("redirects a genuinely anonymous user after the API returns 401", async () => {
    mocks.apiRequest.mockResolvedValue({ status: 401 });
    renderProtectedPage();
    await waitFor(() =>
      expect(mocks.replace).toHaveBeenCalledWith("/dang-nhap?returnTo=%2Ftai-khoan"),
    );
  });

  it("does not lose a successful login to an older refresh response", async () => {
    let settleRefresh!: (response: { status: number }) => void;
    mocks.apiRequest.mockImplementation((path: string) => {
      if (path === "/auth/refresh") {
        return new Promise((resolve) => {
          settleRefresh = resolve;
        });
      }
      return Promise.resolve({ status: 200 });
    });
    mocks.parseApiResponse.mockResolvedValue(loggedIn);
    renderProtectedPage();
    fireEvent.click(screen.getByRole("button", { name: "Đăng nhập thử" }));
    expect(await screen.findByText("Trang của KTV")).toBeInTheDocument();
    await act(async () => {
      settleRefresh({ status: 401 });
    });
    expect(screen.getByText("Trang của KTV")).toBeInTheDocument();
    expect(mocks.replace).not.toHaveBeenCalled();
  });

  it("shows retry instead of loading forever when the API hangs, then recovers", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    mocks.apiRequest.mockImplementationOnce(() => new Promise(() => undefined));
    mocks.apiRequest.mockResolvedValueOnce({ status: 200 });
    mocks.parseApiResponse.mockResolvedValueOnce(loggedIn);
    renderProtectedPage();
    expect(screen.getByText("Đang mở không gian của bạn")).toBeInTheDocument();
    expect(document.body).not.toHaveAttribute("data-moc-auth-settled");
    expect(
      screen.getByRole("link", { name: "Trang tải quá lâu? Mở công cụ khôi phục" }),
    ).toHaveAttribute("href", "/pwa/recover.html?returnTo=%2Ftai-khoan");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(12_100);
    });
    expect(screen.getByText("Chưa thể kiểm tra phiên đăng nhập")).toBeInTheDocument();
    expect(mocks.replace).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Thử kết nối lại" }));
    await act(async () => {
      await Promise.resolve();
    });
    expect(screen.getByText("Trang của KTV")).toBeInTheDocument();
  });

  it("shows a recovery action after a network or CORS rejection", async () => {
    mocks.apiRequest.mockRejectedValue(new TypeError("Failed to fetch"));
    renderProtectedPage();
    expect(await screen.findByText("Chưa thể kiểm tra phiên đăng nhập")).toBeInTheDocument();
    expect(mocks.replace).not.toHaveBeenCalled();
  });
});
