---
name: export_and_print_workflow
description: Quy trình xuất dữ liệu bảng ra CSV/Excel không lỗi font tiếng Việt và in ấn tài liệu bảo hành bằng react-to-print
---

# SKILL: DATA EXPORT AND PRINT WORKFLOW

## 1. Xuất file CSV (`exportToCSV.js`)
Sử dụng utility chuẩn `@/utils/exportToCSV`:
- Tự động đánh số thứ tự `STT` (bắt đầu từ 1).
- Thêm tiền tố UTF-8 BOM (`\uFEFF`) để khi mở bằng Excel tiếng Việt không bị vỡ font:
```javascript
import { exportToCSV } from "@/utils/exportToCSV";

const handleExport = (tableData) => {
  const formattedData = tableData.map((item) => ({
    "Mã chiến dịch": item.code,
    "Tên chiến dịch": item.name,
    "Số lượng voucher": item.totalVouchers,
    "Ngày bắt đầu": item.startDate,
    "Trạng thái": item.status,
  }));
  exportToCSV(formattedData, "danh_sach_chien_dich.csv");
};
```

## 2. In ấn tài liệu phiếu bảo hành / hóa đơn (`react-to-print`)
Sử dụng `useReactToPrint` cho các trang `WarrantyDataDownload`, `CMVWarrantyTable`:
```jsx
import { useReactToPrint } from "react-to-print";
import { useRef } from "react";
import { Button } from "antd";
import { FiPrinter } from "react-icons/fi";

export const PrintWarrantySection = ({ warrantyData }) => {
  const printRef = useRef(null);

  const handlePrint = useReactToPrint({
    content: () => printRef.current,
    documentTitle: `Phieu_Bao_Hanh_${warrantyData?.serialNumber}`,
  });

  return (
    <>
      <Button icon={<FiPrinter />} onClick={handlePrint}>
        In phiếu bảo hành
      </Button>

      {/* Vùng nội dung in ấn - ẩn trên web, hiển thị khi in */}
      <div className="hidden print:block" ref={printRef}>
        <WarrantyDocumentTemplate data={warrantyData} />
      </div>
    </>
  );
};
```
