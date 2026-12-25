---
name: antd_datatable_admin
description: Hướng dẫn cấu hình bảng dữ liệu chuẩn doanh nghiệp với DataTableAdmin, ProTable, TextHeaderTable và i18n
---

# SKILL: ANTD DATATABLE ADMIN WORKFLOW

## 1. Cấu trúc chuẩn của File Cột (`TableColums.jsx`)
File cấu hình cột luôn nhận hàm dịch `t` và trả về mảng `ProColumns`:

```jsx
import TextHeaderTable from "@/components/admin/ui/TextHeaderTable";
import { Tag, Space, Button } from "antd";
import { FiEdit, FiTrash2 } from "react-icons/fi";
import dayjs from "dayjs";

export const TableColums = (t, { onEdit, onDelete, hasEditPermission, hasDeletePermission }) => [
  {
    title: <TextHeaderTable>{t("common.stt")}</TextHeaderTable>,
    dataIndex: "index",
    valueType: "indexBorder",
    width: 60,
    align: "center",
    fixed: "left",
  },
  {
    title: <TextHeaderTable>{t("admin.campaign.name")}</TextHeaderTable>,
    dataIndex: "name",
    key: "name",
    sorter: (a, b) => (a.name || "").localeCompare(b.name || ""),
    ellipsis: true,
  },
  {
    title: <TextHeaderTable>{t("admin.campaign.status")}</TextHeaderTable>,
    dataIndex: "status",
    key: "status",
    width: 140,
    render: (_, record) => {
      const colorMap = { ACTIVE: "green", DRAFT: "gold", CANCELLED: "red" };
      return <Tag color={colorMap[record.status] || "default"}>{t(`status.${record.status}`)}</Tag>;
    },
  },
  {
    title: <TextHeaderTable>{t("common.action")}</TextHeaderTable>,
    key: "action",
    width: 120,
    align: "center",
    fixed: "right",
    render: (_, record) => (
      <Space size="middle">
        {hasEditPermission && (
          <Button type="text" icon={<FiEdit />} onClick={() => onEdit(record)} />
        )}
        {hasDeletePermission && (
          <Button type="text" danger icon={<FiTrash2 />} onClick={() => onDelete(record)} />
        )}
      </Space>
    ),
  },
];
```

## 2. Nhúng vào Màn hình Chính với `DataTableAdmin`
```jsx
import DataTableAdmin from "@/components/admin/ui/DataTableAdmin";
import { TableColums } from "./components/TableColums";
import { apiGet } from "@/api/apiClient";
import { useTranslation } from "react-i18next";
import { useRef } from "react";

export default function CampaignListPage() {
  const { t } = useTranslation();
  const actionRef = useRef();

  const columns = useMemo(() => TableColums(t, {
    onEdit: (item) => { /* open drawer */ },
    onDelete: (item) => { /* confirm delete */ },
    hasEditPermission: true,
    hasDeletePermission: true,
  }), [t]);

  return (
    <DataTableAdmin
      actionRef={actionRef}
      rowKey="id"
      columns={columns}
      request={async (params) => {
        const res = await apiGet("/api/v1/campaigns", {
          page: params.current,
          pageSize: params.pageSize,
          keyword: params.keyword,
        });
        return {
          data: res.data?.items || [],
          success: res.data?.success ?? true,
          total: res.data?.total || 0,
        };
      }}
      pageSize={20}
      showTotal={true}
    />
  );
}
```
