---
name: dashboard_apexcharts_builder
description: Hướng dẫn cấu hình biểu đồ Dashboard với react-apexcharts, ApexOptions, và hook useChartHeight trong CWOS-FE
---

# SKILL: DASHBOARD APEXCHARTS BUILDER WORKFLOW

## 1. Thư viện & Files mục tiêu
- Thư viện: `react-apexcharts`, `apexcharts`.
- Thư mục: `src/pages/Admin/Dashboard/components/` (như `ActivationChart.jsx`, `MonthlyWarrantyHistoryChart.jsx`).
- Helper options: `src/utils/get*ChartOptions.js`, `src/hooks/admin/useChartHeight.js`.

## 2. Quy chuẩn cấu hình biểu đồ ApexCharts
1. **Responsive Height:** Bắt buộc dùng hook `@/hooks/admin/useChartHeight` để tính toán chiều cao tự động theo kích thước màn hình:
   ```javascript
   import { useChartHeight } from "@/hooks/admin/useChartHeight";
   const chartHeight = useChartHeight(350, 420); // (mobileHeight, desktopHeight)
   ```
2. **Options Setup chuẩn:**
   - Font chữ đồng bộ với hệ thống (`fontFamily: "Inter, sans-serif"`).
   - Toolbar: Tắt toolbar mặc định nếu đặt trong card (`toolbar: { show: false }`).
   - Format tiền tệ / số lượng trên tooltip và trục Y bằng `useNumberFormatter`:
     ```javascript
     yaxis: {
       labels: {
         formatter: (val) => formatNumber(val),
       },
     },
     ```
3. **Cấu trúc Component Chart chuẩn:**
   ```jsx
   import Chart from "react-apexcharts";
   import { Card } from "antd";
   import { useTranslation } from "react-i18next";

   export const WarrantyActivationChart = ({ data, loading }) => {
     const { t } = useTranslation();
     const chartHeight = useChartHeight(300, 380);

     const series = [
       { name: t("dashboard.activated"), data: data?.map((d) => d.count) || [] },
     ];

     const options = {
       chart: { type: "area", toolbar: { show: false } },
       xaxis: { categories: data?.map((d) => d.date) || [] },
       colors: ["#1890ff"],
       stroke: { curve: "smooth", width: 2 },
     };

     return (
       <Card title={t("dashboard.warranty_chart_title")} loading={loading}>
         <Chart options={options} series={series} type="area" height={chartHeight} />
       </Card>
     );
   };
   ```
