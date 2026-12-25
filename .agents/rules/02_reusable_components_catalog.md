# 📚 CWOS-FE REUSABLE COMPONENTS REGISTRY

> ⚠️ **BẮT BUỘC:** Trước khi viết bất kỳ UI mới nào, AI PHẢI kiểm tra bảng tra cứu dưới đây. TUYỆT ĐỐI KHÔNG tự tạo mới component nếu đã có giải pháp tương ứng trong danh mục này.

---

## 1. HỆ THỐNG UI QUẢN TRỊ ADMIN (`@/components/admin/ui/`)

| Tên Component | Đường dẫn Import | Mục đích & Cách sử dụng | Props quan trọng |
| :--- | :--- | :--- | :--- |
| **`DataTableAdmin`** | `@/components/admin/ui/DataTableAdmin` | Bảng hiển thị dữ liệu chính (bọc ProTable, phân trang, sticky header). Dùng cho mọi trang danh sách Admin. | `columns`, `request`, `actionRef`, `rowKey`, `pageSize`, `showTotal` |
| **`TextHeaderTable`** | `@/components/admin/ui/TextHeaderTable` | Bọc tiêu đề mọi cột trong bảng để đồng bộ font chữ, màu sắc và padding. | `children` |
| **`CustomDatePicker`** | `@/components/admin/ui/CustomDatePicker` | Bộ chọn ngày chuẩn Admin (bọc Antd DatePicker + custom CSS). | `value`, `onChange`, `placeholder`, `format` |
| **`CustomDrawer`** | `@/components/admin/ui/CustomDrawer` | Drawer trượt từ cạnh phải để xem chi tiết hoặc chỉnh sửa nhanh bản ghi. | `open`, `onClose`, `title`, `width`, `children` |
| **`CustomTabs`** | `@/components/admin/ui/CustomTabs` | Tabs chuyển đổi phân hệ quản trị (đồng bộ với `custom-tabs.css`). | `items`, `activeKey`, `onChange` |
| **`ModalStatus`** | `@/components/admin/ui/ModalStatus` | Modal thông báo trạng thái THÀNH CÔNG có hình ảnh/icon minh họa và nút đóng. | `open`, `title`, `onClose`, `onOK` |
| **`ModalError`** | `@/components/admin/ui/ModalStatus` | Modal thông báo trạng thái LỖI từ server trả về. | `open`, `title`, `onClose` |
| **`ButtonAction`** | `@/components/admin/ui/ButtonAction` | Nút hành động chuẩn trên thanh công cụ (Tạo mới, Xuất file Excel, v.v.). | `title`, `icon`, `onClick`, `type` |
| **`Permission`** | `@/components/admin/ui/Permission` | Gatekeeper phân quyền: ẩn/hiện nút dựa trên quyền người dùng. | `permissionCode`, `children` |
| **`SelectOptionAdmin`** | `@/components/admin/ui/SelectOptionAdmin` | Dropdown chọn dữ liệu chuẩn Admin (trạng thái, nhóm, đối tượng). | `options`, `value`, `onChange`, `placeholder` |
| **`QuillEditor`** | `@/components/admin/ui/QuillEditor` | Trình soạn thảo văn bản phong phú (Mô tả chiến dịch, nội dung thông báo). | `value`, `onChange`, `placeholder` |
| **`EditTableProCustom`** | `@/components/admin/ui/EditTableProCustom` | Bảng cho phép chỉnh sửa dữ liệu trực tiếp trên từng cell (Editable Table). | `columns`, `value`, `onChange` |
| **`PreviewFile`** | `@/components/admin/ui/PreviewFile` | Xem trước ảnh / file đính kèm trong form quản trị. | `fileUrl`, `fileType` |
| **`Status` & `StatusRole`** | `@/components/admin/ui/Status` | Badge/Tag màu thể hiện trạng thái (Active, Inactive, Pending...). | `status`, `text` |
| **`TitleMenu`** | `@/components/admin/ui/TitleMenu` | Tiêu đề đầu trang Admin kèm breadcrumbs. | `title`, `breadcrumbs` |

---

## 2. HỆ THỐNG UI CLIENT DÙNG CHUNG (`@/components/client/common/`)

| Tên Component | Đường dẫn Import | Mục đích & Cách sử dụng |
| :--- | :--- | :--- |
| **`AlertModal` / `ErrorPopup`** | `@/components/client/common/...` | Popup cảnh báo, thông báo lỗi cho giao diện Client. |
| **`CongratulationsPopup`** | `@/components/client/common/...` | Popup chúc mừng khi kích hoạt bảo hành / đổi quà voucher thành công. |
| **`CustomCheckbox`** | `@/components/client/common/...` | Checkbox tùy biến (style `custom-checkbox.css`). |
| **`CustomRadio`** | `@/components/client/common/...` | Radio group tùy biến (style `custom-radio.css`). |
| **`OTPCustom` / `UiCountDownOTP`** | `@/components/client/common/...` | Giao diện nhập mã OTP và bộ đếm ngược thời gian gửi lại OTP. |
| **`QRScannerModal` / `ScanQr`** | `@/components/client/common/...` | Modal quét mã QR / Barcode qua camera thiết bị. |
| **`CameraCaptureModal`** | `@/components/client/common/...` | Chụp ảnh hóa đơn / sản phẩm từ camera. |
| **`AvatarUploadModal`** | `@/components/client/common/...` | Tải lên và cắt ảnh đại diện (avatar). |
| **`Loading` / `ProgressBar`** | `@/components/client/common/...` | Hiển thị trạng thái đang tải hoặc tiến trình nhiều bước. |
