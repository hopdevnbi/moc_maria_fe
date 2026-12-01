import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import PrivacyPolicyPage from "@/app/privacy-policy/page";
import TermsOfServicePage from "@/app/terms-of-service/page";
import { LegalLinks } from "./legal-page";

afterEach(cleanup);

describe("public legal pages", () => {
  it("links to both public routes", () => {
    render(<LegalLinks />);
    expect(screen.getByRole("link", { name: "Chính sách bảo mật" })).toHaveAttribute(
      "href",
      "/privacy-policy",
    );
    expect(screen.getByRole("link", { name: "Điều khoản sử dụng" })).toHaveAttribute(
      "href",
      "/terms-of-service",
    );
  });

  it("discloses Google data use and deletion requests without authentication", () => {
    render(<PrivacyPolicyPage />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Chính sách bảo mật");
    expect(screen.getByText(/openid, email, profile/)).toBeVisible();
    expect(screen.getByRole("heading", { name: /yêu cầu xóa dữ liệu/ })).toBeVisible();
  });

  it("renders terms without authentication and links to privacy", () => {
    render(<TermsOfServicePage />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Điều khoản sử dụng");
    expect(screen.getAllByRole("link", { name: "Chính sách bảo mật" })[0]).toHaveAttribute(
      "href",
      "/privacy-policy",
    );
  });
});
