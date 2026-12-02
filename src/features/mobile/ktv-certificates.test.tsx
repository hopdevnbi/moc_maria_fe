import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KtvCertificates } from "./ktv-certificates";

vi.mock("@/shared/i18n/locale-provider", () => ({
  useLocale: () => ({ t: (key: string) => key }),
}));

afterEach(cleanup);

describe("public KTV certificates", () => {
  it("renders nothing for legacy or empty profiles", () => {
    const { container, rerender } = render(<KtvCertificates />);
    expect(container).toBeEmptyDOMElement();
    rerender(<KtvCertificates certificates={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("shows a separate document card and full image link for an uploaded certificate", () => {
    const id = "11111111-1111-4111-8111-111111111111";
    const url =
      "https://giangxa-media-cdn.b-cdn.net/moc-maria/provider-showcase/22222222-2222-4222-8222-222222222222/certificates/" +
      id +
      ".webp";
    render(
      <KtvCertificates
        certificates={[{ id, url, title: "Bằng cao đẳng", detail: "Xếp loại Giỏi" }]}
      />,
    );
    expect(screen.getByRole("heading", { name: "Bằng cao đẳng" })).toBeInTheDocument();
    expect(screen.getByText("Xếp loại Giỏi")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "profile.credentialsView: Bằng cao đẳng" }),
    ).toHaveAttribute("href", url);
  });

  it("does not show a section for untrusted external media", () => {
    const { container } = render(
      <KtvCertificates
        certificates={[{ id: "x", url: "https://example.com/a.webp", title: "Bằng cấp" }]}
      />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
