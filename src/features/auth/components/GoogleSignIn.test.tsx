import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useEffect } from "react";
import { ApiError } from "../auth-api";

const mocks = vi.hoisted(() => ({
  login: vi.fn(),
  replace: vi.fn(),
  apiRequest: vi.fn(),
  initialize: vi.fn(),
  renderButton: vi.fn(),
  router: { replace: vi.fn() },
}));
vi.mock("../hooks/useAuth", () => ({ useAuth: () => ({ googleLogin: mocks.login }) }));
vi.mock("next/navigation", () => ({ useRouter: () => mocks.router }));
vi.mock("next/script", () => ({
  default: function TestScript({ onReady }: { onReady: () => void }) {
    useEffect(() => {
      onReady();
    }, [onReady]);
    return null;
  },
}));
vi.mock("../auth-api", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../auth-api")>()),
  apiRequest: mocks.apiRequest,
}));

describe("Google sign-in", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_CLIENT_ID", "test.apps.googleusercontent.com");
    mocks.apiRequest.mockImplementation(
      async () =>
        new Response(JSON.stringify({ nonce: "test-nonce" }), {
          headers: { "content-type": "application/json" },
        }),
    );
    mocks.renderButton.mockImplementation((target: HTMLElement) => {
      const button = document.createElement("button");
      button.textContent = "Tiếp tục với Google";
      target.appendChild(button);
    });
    vi.stubGlobal("google", {
      accounts: {
        id: {
          initialize: mocks.initialize,
          renderButton: mocks.renderButton,
        },
      },
    });
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("renders the official button and exchanges the Google credential", async () => {
    const { GoogleSignIn } = await import("./GoogleSignIn");
    mocks.login.mockResolvedValue({ newAccount: false });
    render(<GoogleSignIn returnTo="/tai-khoan" />);
    expect(await screen.findByRole("button", { name: "Tiếp tục với Google" })).toBeInTheDocument();
    const config = mocks.initialize.mock.calls[0][0] as {
      nonce: string;
      callback: (r: { credential: string }) => void;
    };
    expect(config.nonce).toBe("test-nonce");
    await act(async () => config.callback({ credential: "test-credential" }));
    expect(mocks.login).toHaveBeenCalledWith({
      credential: "test-credential",
      referralCode: undefined,
    });
    expect(mocks.router.replace).toHaveBeenCalledWith("/tai-khoan");
  });

  it("asks for the existing password before linking an account", async () => {
    const { GoogleSignIn } = await import("./GoogleSignIn");
    mocks.login.mockRejectedValueOnce(
      new ApiError(409, "Nhập mật khẩu", { error: "GOOGLE_LINK_REQUIRED" }),
    );
    mocks.login.mockResolvedValueOnce({ newAccount: false });
    render(<GoogleSignIn returnTo="/tai-khoan" />);
    await screen.findByRole("button", { name: "Tiếp tục với Google" });
    const config = mocks.initialize.mock.calls[0][0] as {
      callback: (r: { credential: string }) => void;
    };
    await act(async () => config.callback({ credential: "test-credential" }));
    fireEvent.change(await screen.findByLabelText("Mật khẩu tài khoản Mộc Maria hiện tại"), {
      target: { value: "ExistingPassword123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Liên kết và đăng nhập" }));
    await waitFor(() =>
      expect(mocks.login).toHaveBeenLastCalledWith({
        credential: "test-credential",
        password: "ExistingPassword123",
        referralCode: undefined,
      }),
    );
    expect(mocks.router.replace).toHaveBeenCalledWith("/tai-khoan");
  });
});
