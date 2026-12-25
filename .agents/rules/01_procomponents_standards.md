# PROCOMPONENTS & DESIGN SYSTEM STANDARDS

1. **Bắt buộc dùng DataTableAdmin:** Mọi danh sách hiển thị dữ liệu bảng trong Admin Portal phải dùng `@/components/admin/ui/DataTableAdmin`.
2. **TextHeaderTable:** Tiêu đề cột bảng phải bọc `<TextHeaderTable>{t('...')}</TextHeaderTable>`.
3. **ModalStatus thay thế alert/notification:** Thông báo thành công sau khi Lưu/Tạo/Sửa dùng `<ModalStatus />`, thông báo lỗi dùng `<ModalError />`.
4. **Form Controls:** Dùng `ProFormText`, `ProFormDigit`, `ProFormSelect` từ `@ant-design/pro-components` kết hợp `<CustomDatePicker />`.
5. **Đồng bộ CSS:** Kế thừa style base trong `src/styles/base/custom-table-pro.css` và `custom-tabs.css`.
