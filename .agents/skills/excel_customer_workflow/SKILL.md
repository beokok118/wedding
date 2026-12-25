---
name: excel_customer_workflow
description: Pipeline xử lý file Excel khách hàng, fuzzy-search header, chuẩn hóa ngày sinh và xuất báo cáo lỗi
---

# SKILL: EXCEL CUSTOMER WORKFLOW

## 1. Luồng Bóc Tách File Excel Khách Hàng
Bám sát implementation trong `@/utils/parseCustomerExcel.js`:

```javascript
import { parseCustomerExcelData, parseDobToBirthday } from "@/utils/parseCustomerExcel";
import { downloadFile } from "@/utils/admin/downloadFile";

export const handleUploadCustomerExcel = async (file) => {
  const arrayBuffer = await file.arrayBuffer();
  
  // 1. Quét tìm header tự động (fuzzy match trong 15 dòng đầu) và map dữ liệu
  const parsedRows = parseCustomerExcelData(arrayBuffer);
  
  if (!parsedRows || parsedRows.length === 0) {
    throw new Error("File rỗng hoặc không tìm thấy cấu trúc cột hợp lệ");
  }

  // 2. Validate từng dòng
  const validCustomers = [];
  const invalidRows = [];

  parsedRows.forEach((row, index) => {
    const rowNum = index + 2; // Tính cả dòng header
    const phone = String(row.phone || "").trim();
    const phoneRegex = /(84|0[3|5|7|8|9])+([0-9]{8})\b/;

    if (!phoneRegex.test(phone)) {
      invalidRows.push({ row: rowNum, error: "Số điện thoại không hợp lệ", data: row });
      return;
    }

    validCustomers.push({
      ...row,
      birthday: parseDobToBirthday(row.dob),
    });
  });

  return { validCustomers, invalidRows };
};
```

## 2. Quy tắc Báo Cáo Feedback
1. Nếu `invalidRows.length > 0`: Hiển thị bảng chi tiết các dòng bị từ chối cùng lý do cụ thể.
2. Cung cấp nút tải template mẫu dùng `downloadFile("/templates/template_khach_hang.xlsx", "template_khach_hang.xlsx")`.
