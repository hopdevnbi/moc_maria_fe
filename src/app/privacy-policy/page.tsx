import type { Metadata } from "next";
import { LegalContact, LegalPage, LegalSection } from "@/features/legal/legal-page";

export const metadata: Metadata = {
  title: "Chính sách bảo mật",
  description: "Cách Mộc Maria thu thập, sử dụng và bảo vệ dữ liệu cá nhân và dữ liệu Google.",
  alternates: { canonical: "https://mocmaria.com/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <LegalPage title="Chính sách bảo mật">
      <p>
        Chính sách này mô tả cách Mộc Maria xử lý dữ liệu khi bạn sử dụng website, tài khoản, dịch
        vụ đặt lịch, nhắn tin và các tính năng liên quan trên mocmaria.com.
      </p>
      <LegalSection title="1. Dữ liệu được thu thập">
        <p>
          Tùy tính năng bạn sử dụng, chúng tôi xử lý tên hiển thị, email, số điện thoại, ảnh đại
          diện, thông tin tài khoản, lịch hẹn, lựa chọn dịch vụ, nội dung tin nhắn và tệp bạn chủ
          động gửi, thông tin chương trình giới thiệu và thông tin kỹ thuật như địa chỉ IP, trình
          duyệt, thiết bị, nhật ký truy cập và phiên đăng nhập.
        </p>
        <p>
          Vị trí có thể được sử dụng cho các tính năng cần vị trí khi bạn cấp quyền. Bạn không nên
          gửi thông tin nhạy cảm không cần thiết qua tin nhắn hoặc biểu mẫu.
        </p>
      </LegalSection>
      <LegalSection title="2. Đăng nhập bằng Google">
        <p>
          Khi tính năng Google Login được kích hoạt và bạn chọn sử dụng, Mộc Maria dự kiến nhận
          thông tin danh tính cơ bản do Google cung cấp: mã định danh tài khoản Google, địa chỉ
          email, trạng thái xác minh email, tên và ảnh đại diện nếu có. Chúng tôi chỉ yêu cầu quyền
          danh tính cơ bản (openid, email, profile), không yêu cầu quyền đọc Gmail, Drive, danh bạ
          hay lịch Google.
        </p>
        <p>
          Dữ liệu này chỉ được dùng để xác minh danh tính, tạo hoặc liên kết tài khoản theo quy
          trình bảo mật, duy trì hồ sơ và hỗ trợ đăng nhập. Mã định danh và thông tin hồ sơ cần
          thiết có thể được lưu trong cơ sở dữ liệu tài khoản của Mộc Maria; thông tin Google không
          được bán hoặc sử dụng để nhắm mục tiêu quảng cáo. Chúng tôi không yêu cầu mật khẩu Google
          của bạn.
        </p>
        <p>
          Việc sử dụng dữ liệu nhận từ Google tuân theo{" "}
          <a
            className="underline"
            href="https://developers.google.com/terms/api-services-user-data-policy"
          >
            Chính sách dữ liệu người dùng dịch vụ API của Google
          </a>
          , bao gồm các yêu cầu Limited Use áp dụng. Bạn có thể quản lý hoặc thu hồi quyền kết nối
          tại{" "}
          <a className="underline" href="https://myaccount.google.com/connections">
            trang kết nối tài khoản Google
          </a>
          . Thu hồi quyền không tự động xóa tài khoản Mộc Maria hoặc dữ liệu đã lưu.
        </p>
      </LegalSection>
      <LegalSection title="3. Mục đích sử dụng và chia sẻ dữ liệu">
        <p>
          Dữ liệu phục vụ xác thực, quản lý tài khoản, đặt lịch, liên hệ với khách hàng và chuyên
          viên, gửi thông báo, vận hành chương trình giới thiệu, hỗ trợ khách hàng, phòng chống gian
          lận và bảo đảm an toàn hệ thống.
        </p>
        <p>
          Dữ liệu cần thiết có thể được xử lý bởi nhân sự có thẩm quyền, chuyên viên liên quan đến
          lịch hẹn hoặc hội thoại, và nhà cung cấp hạ tầng, lưu trữ, email, thông báo hoặc dịch vụ
          kỹ thuật phục vụ các mục đích trên. Dữ liệu cũng có thể được cung cấp khi có nghĩa vụ pháp
          lý hợp lệ. Dữ liệu nhận từ Google chỉ được chia sẻ trong phạm vi cần thiết để cung cấp
          tính năng đã nêu, hoặc theo yêu cầu pháp luật.
        </p>
      </LegalSection>
      <LegalSection title="4. Cookie và phân tích truy cập">
        <p>
          Website sử dụng cookie và lưu trữ trình duyệt để duy trì phiên, ngôn ngữ và chức năng cần
          thiết. Khi được cấu hình, Google Analytics đo lường lượt truy cập và các nhóm trang nhằm
          cải thiện website; cấu hình hiện tại tắt cá nhân hóa quảng cáo và không chủ động gửi
          email, mã tài khoản hay token đăng nhập trong dữ liệu đường dẫn phân tích. Bạn có thể quản
          lý cookie trong trình duyệt; việc chặn cookie cần thiết có thể ảnh hưởng đến đăng nhập.
        </p>
      </LegalSection>
      <LegalSection title="5. Bảo mật và thời gian lưu trữ">
        <p>
          Mộc Maria sử dụng các biện pháp như kết nối HTTPS, băm mật khẩu, kiểm soát quyền truy cập
          và quản lý phiên. Không có hệ thống nào bảo đảm an toàn tuyệt đối. Dữ liệu được lưu trong
          thời gian cần thiết để cung cấp dịch vụ, quản lý tài khoản, xử lý yêu cầu, tranh chấp, bảo
          mật và thực hiện nghĩa vụ pháp lý. Thời gian cụ thể phụ thuộc loại dữ liệu và mục đích xử
          lý; yêu cầu xóa sẽ được đánh giá theo các nghĩa vụ còn áp dụng.
        </p>
      </LegalSection>
      <LegalSection title="6. Quyền của bạn và yêu cầu xóa dữ liệu">
        <p>
          Bạn có thể yêu cầu truy cập, chỉnh sửa, xóa dữ liệu, hạn chế hoặc phản đối việc xử lý, rút
          lại sự đồng ý khi phù hợp, hoặc yêu cầu ngừng liên kết Google. Hãy liên hệ qua{" "}
          <LegalContact /> và nêu yêu cầu cùng thông tin giúp xác minh tài khoản. Không gửi mật
          khẩu, mã OTP hoặc token. Chúng tôi có thể cần xác minh danh tính trước khi xử lý và thông
          báo nếu một phần dữ liệu phải được giữ lại theo nghĩa vụ hợp lệ.
        </p>
      </LegalSection>
      <LegalSection title="7. Liên hệ và cập nhật chính sách">
        <p>
          Nếu có câu hỏi về quyền riêng tư hoặc dữ liệu cá nhân, hãy sử dụng <LegalContact />. Các
          thay đổi chính sách sẽ được công bố tại trang này cùng ngày cập nhật.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
