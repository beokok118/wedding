---
name: proform_admin_crud
description: Hướng dẫn xây dựng Form quản trị Admin chuẩn với ProForm, CustomDatePicker, CustomDrawer, ModalStatus
---

# SKILL: PROFORM ADMIN CRUD WORKFLOW

## 1. Quy chuẩn Dựng Màn hình Tạo / Chỉnh Sửa
Sử dụng `ProForm` kết hợp các control UI nội bộ:

```jsx
import { ProForm, ProFormText, ProFormSelect, ProFormDigit, ProFormTextArea } from "@ant-design/pro-components";
import { Form } from "antd";
import { CustomDatePicker } from "@/components/admin/ui/CustomDatePicker";
import ModalStatus, { ModalError } from "@/components/admin/ui/ModalStatus";
import { apiCreate, apiUpdate } from "@/api/apiClient";
import { useApiMutation } from "@/api/apiHooks";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import dayjs from "dayjs";

export const CreateCampaignForm = ({ onSuccess, onCancel }) => {
  const { t } = useTranslation();
  const [form] = Form.useForm();
  const [modalSuccess, setModalSuccess] = useState(false);
  const [modalError, setModalError] = useState({ open: false, message: "" });

  // Mutation với auto invalidate key 'campaign_list'
  const createMutation = useApiMutation(
    (payload) => apiCreate("/api/v1/campaigns", payload),
    ["campaign_list"]
  );

  const handleSubmit = async (values) => {
    try {
      const payload = {
        name: values.name.trim(),
        totalVouchers: values.totalVouchers,
        startDate: values.startDate ? dayjs(values.startDate).format("YYYY-MM-DD") : null,
        endDate: values.endDate ? dayjs(values.endDate).format("YYYY-MM-DD") : null,
        description: values.description,
      };

      await createMutation.mutateAsync(payload);
      setModalSuccess(true);
    } catch (err) {
      setModalError({ open: true, message: err?.response?.data?.message || t("error.default") });
    }
  };

  return (
    <>
      <ProForm
        form={form}
        onFinish={handleSubmit}
        submitter={{
          searchConfig: {
            submitText: t("common.save"),
            resetText: t("common.cancel"),
          },
          submitButtonProps: { loading: createMutation.isPending },
          resetButtonProps: { onClick: onCancel },
        }}
      >
        <ProFormText
          name="name"
          label={t("admin.campaign.name")}
          placeholder={t("admin.campaign.placeholder_name")}
          rules={[{ required: true, message: t("validation.required") }]}
        />
        <ProFormDigit
          name="totalVouchers"
          label={t("admin.campaign.total_vouchers")}
          min={1}
          rules={[{ required: true, message: t("validation.required") }]}
        />
        <Form.Item name="startDate" label={t("admin.campaign.start_date")}>
          <CustomDatePicker placeholder={t("common.select_date")} />
        </Form.Item>
        <ProFormTextArea name="description" label={t("common.description")} />
      </ProForm>

      {/* Feedback Modals */}
      <ModalStatus
        open={modalSuccess}
        title={t("message.create_success")}
        onClose={() => {
          setModalSuccess(false);
          onSuccess?.();
        }}
      />
      <ModalError
        open={modalError.open}
        title={modalError.message}
        onClose={() => setModalError({ open: false, message: "" })}
      />
    </>
  );
};
```
