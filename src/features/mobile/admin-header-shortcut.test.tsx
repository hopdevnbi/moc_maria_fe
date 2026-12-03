import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AdminHeaderShortcut } from "./admin-header-shortcut";

const auth = vi.hoisted(() => ({ user: null as { roles: string[] } | null }));
vi.mock("@/features/auth/hooks/useAuth", () => ({ useAuth: () => auth }));
afterEach(cleanup);

describe("super admin header shortcut", () => {
  it.each([null, ["CUSTOMER"], ["ADMIN"], ["THERAPIST"]])("hides the shortcut for %j", (roles) => {
    auth.user = roles ? { roles } : null;
    render(<AdminHeaderShortcut />);
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
  });
  it("opens admin directly for SUPER_ADMIN", () => {
    auth.user = { roles: ["SUPER_ADMIN"] };
    render(<AdminHeaderShortcut />);
    expect(screen.getByRole("link", { name: "Mở khu vực quản trị" })).toHaveAttribute(
      "href",
      "/quan-tri",
    );
  });
});
