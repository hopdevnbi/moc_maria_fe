import type { Metadata } from "next";
import Link from "next/link";
import { LegalContact, LegalPage, LegalSection } from "@/features/legal/legal-page";

export const metadata: Metadata = {
  title: "Điều khoản sử dụng",
  description: "Điều khoản sử dụng website, tài khoản và dịch vụ trực tuyến của Mộc Maria.",
  alternates: { canonical: "https://mocmaria.com/terms-of-service" },
};

export default function TermsOfServicePage() {
  return (
    <LegalPage title="Điều khoản sử dụng">
      <p>
        Các điều khoản này áp dụng khi bạn sử dụng website mocmaria.com và các tính năng trực tuyến
        của Mộc Maria Wellness Lounge. Vui lòng đọc trước khi đăng ký, đặt lịch hoặc sử dụng tài
        khoản.
      </p>
      <LegalSection title="1. Phạm vi dịch vụ">
        <p>
          Website cung cấp thông tin về dịch vụ chăm sóc sức khỏe và thư giãn, chuyên viên, lịch
          hẹn, tài khoản, nhắn tin và các chương trình ưu đãi hoặc giới thiệu. Nội dung giới thiệu
          dịch vụ không thay thế tư vấn, chẩn đoán hoặc điều trị y khoa.
        </p>
      </LegalSection>
      <LegalSection title="2. Tài khoản và đăng nhập">
        <p>
          Bạn cần cung cấp thông tin chính xác, bảo mật thông tin đăng nhập và thông báo cho Mộc
          Maria nếu nghi ngờ tài khoản bị truy cập trái phép. Khi đăng nhập bằng Google được cung
          cấp, bạn có thể chọn sử dụng tài khoản Google của mình; việc xác thực Google không tự động
          cấp quyền quản trị hoặc quyền của chuyên viên.
        </p>
      </LegalSection>
      <LegalSection title="3. Lịch hẹn, giá và ưu đãi">
        <p>
          Lịch hẹn phụ thuộc khả năng phục vụ và trạng thái xác nhận. Giá, phạm vi dịch vụ, phương
          thức thanh toán và các điều kiện thay đổi hoặc hủy lịch được áp dụng theo thông tin công
          bố hoặc thỏa thuận cụ thể trước khi cung cấp dịch vụ. Các chương trình ưu đãi, voucher và
          giới thiệu có thể có điều kiện riêng được thông báo tại từng chương trình. Không có nội
          dung nào ở đây hạn chế quyền hợp pháp của khách hàng.
        </p>
      </LegalSection>
      <LegalSection title="4. Quy tắc sử dụng">
        <p>
          Không mạo danh, quấy rối, gửi thư rác, đăng nội dung trái pháp luật, xâm phạm quyền riêng
          tư của người khác, gian lận ưu đãi hoặc cố ý can thiệp vào hoạt động an toàn của hệ thống.
          Mộc Maria có thể hạn chế hoặc tạm ngừng tài khoản khi cần thiết để xử lý vi phạm, bảo mật
          hoặc theo yêu cầu pháp luật, phù hợp với quyền của người sử dụng.
        </p>
      </LegalSection>
      <LegalSection title="5. Nội dung và quyền riêng tư">
        <p>
          Bạn chịu trách nhiệm đối với nội dung mình gửi và phải có quyền sử dụng nội dung đó. Mộc
          Maria xử lý dữ liệu nhằm cung cấp các tính năng đã yêu cầu theo{" "}
          <Link className="underline" href="/privacy-policy">
            Chính sách bảo mật
          </Link>
          . Logo, thiết kế và nội dung thuộc Mộc Maria hoặc các chủ sở hữu tương ứng; không sử dụng
          trái phép.
        </p>
      </LegalSection>
      <LegalSection title="6. Hoạt động của website và giải quyết yêu cầu">
        <p>
          Website có thể gián đoạn do bảo trì, kết nối hoặc sự cố kỹ thuật. Khi có vấn đề về dịch
          vụ, lịch hẹn hoặc tài khoản, bạn có thể liên hệ để được hỗ trợ. Trách nhiệm và quyền lợi
          của các bên được xác định theo thỏa thuận cụ thể và pháp luật áp dụng; các điều khoản này
          không loại trừ trách nhiệm không được phép loại trừ theo luật.
        </p>
      </LegalSection>
      <LegalSection title="7. Liên hệ và thay đổi điều khoản">
        <p>
          Mọi câu hỏi hoặc khiếu nại có thể gửi qua <LegalContact />. Các bản cập nhật sẽ được công
          bố tại trang này; những thay đổi quan trọng sẽ được thông báo phù hợp trước khi áp dụng
          nếu pháp luật yêu cầu.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
