---
name: figma_mcp_to_component
description: Quy trình sử dụng Figma MCP (get_figma_data, download_figma_images) để chuyển đổi thiết kế Figma thành code React & Antd chuẩn CWOS-FE
---

# SKILL: FIGMA MCP TO CWOS-FE COMPONENT WORKFLOW

## 1. Công cụ MCP Có sẵn
Antigravity tích hợp sẵn MCP Server `figma` với 2 công cụ chính:
1. `call_mcp_tool(ServerName="figma", ToolName="get_figma_data", Arguments={ "fileKey": "...", "nodeId": "..." })`: Lấy dữ liệu chi tiết layout, typography, padding, colors và cấu trúc node từ Figma.
2. `call_mcp_tool(ServerName="figma", ToolName="download_figma_images", Arguments={ "fileKey": "...", "nodeIds": ["..."] })`: Tải tài nguyên ảnh SVG/PNG từ Figma về thư mục project.

---

## 2. Bảng Đối Chiếu Figma -> CWOS Component (Mapping Matrix)

Khi đọc bất kỳ Frame/Node nào từ Figma, BẮT BUỘC map sang các component nội bộ sau:

| Đối tượng trên Figma | Component Nội bộ CWOS-FE | Quy chuẩn code tương ứng |
| :--- | :--- | :--- |
| **Table / Data List** | `<DataTableAdmin />` | Định nghĩa `TableColums(t)` + request qua API. Tiêu đề bọc `<TextHeaderTable>`. |
| **Filter Bar / Search Box** | `ProTable search` hoặc Form | Tích hợp trong `params` của `DataTableAdmin`. |
| **Form Input / Select / Textarea** | `ProFormText`, `ProFormSelect`, `ProFormDigit` | Nhập liệu dùng `@ant-design/pro-components`. |
| **Date / Calendar Picker** | `<CustomDatePicker />` | Bọc trong `<Form.Item>` của ProForm. |
| **Tabs / Sub-Navigation** | `<CustomTabs />` | Dùng component `@/components/admin/ui/CustomTabs`. |
| **Side Panel / Modal Drawer** | `<CustomDrawer />` | Drawer trượt từ cạnh phải để xem hoặc sửa nhanh. |
| **Success Popup / Dialog** | `<ModalStatus />` | Popup hoàn thành có hình ảnh minh họa SVG. |
| **Error / Warning Popup** | `<ModalError />` | Popup báo lỗi giao dịch / thao tác thất bại. |
| **Action Buttons (Tạo/Export)** | `<ButtonAction />` bọc `<Permission />` | Nút có icon và kiểm tra quyền hạn `permission.js`. |
| **Badges / Status Tags** | `antd Tag` hoặc `<Status />` | Badge xanh/vàng/đỏ tương ứng `ACTIVE`, `DRAFT`, `CANCELLED`. |
| **Rich Text Editor** | `<QuillEditor />` | Soạn thảo nội dung mô tả chi tiết. |

---

## 3. Quy trình Thực Thi Từ Link/Node Figma Sang Code

```text
[1. Gọi get_figma_data] 
      │
      ▼
[2. Phân tích Cấu trúc Node & Tokens]
  - Xác định loại màn hình: List (Bảng), Form (Nhập liệu), hay Detail (Chi tiết).
  - Trích xuất: Colors, Font Size, Spacing (padding/margin), Flex layout.
      │
      ▼
[3. Tải Assets nếu có icons/hình ảnh lạ]
  - Gọi download_figma_images cho các icon SVG/hình ảnh đặc thù.
  - Lưu vào `src/assets/images/` hoặc `src/assets/icons/`.
      │
      ▼
[4. Sinh Code Tuân Thủ Component Registry]
  - Ghép nối các component đã có: DataTableAdmin, ProForm, CustomDatePicker, CustomTabs...
  - Style bằng TailwindCSS tiện ích kết hợp stylesheet base (`custom-*.css`).
  - Đa ngôn ngữ: Map text tiếng Việt sang file `src/i18n/locales/vi/translation.json`.
```
