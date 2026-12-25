---
name: admin_feature_lifecycle
description: Quy trình 5 bước khép kín để thêm mới một tính năng / màn hình Admin hoàn chỉnh (Page, Lazy Route, Sidebar Menu, Permission, i18n)
---

# SKILL: ADMIN FEATURE LIFECYCLE (5-STEP WORKFLOW)

Khi người dùng yêu cầu: *"Thêm màn hình Admin mới"* hoặc *"Tạo phân hệ quản lý mới"*, AI BẮT BUỘC phải thực hiện đủ 5 bước theo thứ tự sau để tính năng hiển thị và chạy được ngay:

---

## BƯỚC 1: Dựng Trang & Component (`src/pages/Admin/`)
Tạo thư mục tính năng theo chuẩn bóc tách:
```text
src/pages/Admin/FeatureName/
├── index.jsx                  # Main Page
├── components/
│   ├── TableColums.jsx        # Cột ProColumns bọc TextHeaderTable
│   ├── FeatureDrawer.jsx      # Drawer chi tiết / chỉnh sửa
│   └── ...
└── hooks/
    └── useFeatureData.js      # Custom hook gọi apiHooks
```

---

## BƯỚC 2: Khai báo Route Lazy (`src/routes/data/routesAdmin.js`)
1. BẮT BUỘC dùng `lazy()` để tối ưu code-splitting (Vite chunk):
   ```javascript
   const FeatureName = lazy(() => import("@/pages/Admin/FeatureName"));
   ```
2. Thêm object route vào mảng `routesAdmin`:
   ```javascript
   {
     path: "/admin/feature-name",
     element: FeatureName,
     permission: PERM.FEATURE_VIEW, // Gắn mã quyền tương ứng
   },
   ```

---

## BƯỚC 3: Thêm Mục Sidebar Menu (`src/config/menuRoutes.jsx`)
Thêm mục điều hướng trên thanh menu bên trái:
```javascript
import { LuFolder } from "react-icons/lu"; // Chọn icon phù hợp từ react-icons

// Thêm vào menuRoutes:
{
  key: "feature-name",
  icon: <LuFolder size={20} />,
  label: "admin.sidebar.feature_name", // Dùng key i18n
  path: "/admin/feature-name",
  permission: PERM.FEATURE_VIEW,
}
```

---

## BƯỚC 4: Khai Báo Mã Quyền Hạn (`src/constants/permission.js`)
Nếu tính năng có phân quyền riêng, thêm vào object `PERM`:
```javascript
export const PERM = {
  // ... các quyền hiện có
  FEATURE_MANAGEMENT: "FEATURE_MANAGE",
  FEATURE_VIEW: "FEATURE_MANAGE.VIEW",
  FEATURE_NEW: "FEATURE_MANAGE.NEW",
  FEATURE_EDIT: "FEATURE_MANAGE.EDIT",
  FEATURE_DELETE: "FEATURE_MANAGE.DELETE",
};
```

---

## BƯỚC 5: Bổ Sung Chuỗi Đa Ngôn Ngữ (`src/i18n/locales/`)
Mở file `src/i18n/locales/vi/translation.json` và `en/translation.json`:
- Thêm label menu: `"admin": { "sidebar": { "feature_name": "Tên Phân Hệ Mới" } }`.
- Thêm tiêu đề cột và thông báo form.

---

## 📋 Checklist Hoàn Thành:
- [ ] Đã tạo trang và bọc `lazy()` trong `routesAdmin.js`?
- [ ] Đã thêm icon và path vào `menuRoutes.jsx`?
- [ ] Đã gắn mã quyền `PERM.*` vào cả Route và Menu?
- [ ] Đã thêm text tiếng Việt vào `translation.json`?
