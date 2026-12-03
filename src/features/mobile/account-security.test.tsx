import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { AccountSecurity } from "./account-security";

const auth = vi.hoisted(() => ({
  user: { id: "test" },
  authFetch: vi.fn(),
  refresh: vi.fn().mockResolvedValue(null),
}));
vi.mock("@/features/auth/hooks/useAuth", () => ({ useAuth: () => auth }));
afterEach(() => {
  cleanup();
  auth.authFetch.mockReset();
});

it("opens compact security controls and verifies email before listing it", async () => {
  const primary = { email: "primary@example.test", primary: true, verifiedAt: null };
  const alias = { email: "alias@example.test", primary: false, verifiedAt: "2026-12-03T00:00:00Z" };
  auth.authFetch
    .mockResolvedValueOnce([primary])
    .mockResolvedValueOnce({ sent: true })
    .mockResolvedValueOnce([primary, alias]);
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <AccountSecurity />
    </QueryClientProvider>,
  );
  expect(screen.queryByLabelText("Mật khẩu mới")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Email đăng nhập bổ sung" }));
  await screen.findByText(primary.email);
  fireEvent.change(screen.getByLabelText("Email muốn thêm"), { target: { value: alias.email } });
  fireEvent.change(screen.getByLabelText("Mật khẩu hiện tại"), {
    target: { value: "test-password" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Gửi mã xác minh" }));
  const input = await screen.findByLabelText("Mã xác minh 6 số");
  expect(auth.authFetch.mock.calls[1][0]).toBe("/auth/login-emails/start");
  fireEvent.change(input, { target: { value: "123456" } });
  fireEvent.click(screen.getByRole("button", { name: "Xác minh và thêm email" }));
  await waitFor(() => expect(screen.getByText("Đã thêm email đăng nhập.")).toBeInTheDocument());
  expect(screen.getByText(alias.email)).toBeInTheDocument();
  expect(auth.authFetch.mock.calls[2][0]).toBe("/auth/login-emails/confirm");
  fireEvent.click(screen.getByRole("button", { name: "Đổi mật khẩu" }));
  expect(screen.getByLabelText("Mật khẩu mới")).toBeInTheDocument();
});
