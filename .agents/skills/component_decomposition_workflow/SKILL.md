---
name: component_decomposition_workflow
description: Quy trình bóc tách và phân chia code / component chuẩn Feature-Sliced, tránh file phình to (>250 dòng), tách logic ra custom hooks
---

# SKILL: COMPONENT DECOMPOSITION & CODE SPLITTING WORKFLOW

## 1. Nguyên Tắc Cốt Lõi: Ngân Sách Dòng Code (Line Budget)
- **Tối đa 250 dòng cho một file component JSX.**
- Nếu một màn hình quản trị (như CreateCampaign, DetailGiftVoucher) bắt đầu vượt quá 250 dòng, AI BẮT BUỘC phải phân tách theo cấu trúc chuẩn dưới đây.

---

## 2. Cấu Trúc Thư Mục Chuẩn Của Một Tính Năng (Feature Folder Structure)

```text
src/pages/Admin/FeatureName/
├── index.jsx                  # Container chính: Điều phối layout và chia sẻ state
├── hooks/
│   └── useFeatureLogic.js     # Custom hook: Chứa toàn bộ API calls, mutation, form handler
└── components/
    ├── FeatureTable.jsx       # Bảng hiển thị (dùng DataTableAdmin)
    ├── TableColums.jsx        # Cấu hình cột ProColumns bọc TextHeaderTable
    ├── FeatureFilterBar.jsx   # Thanh tìm kiếm và bộ lọc trạng thái
    ├── FeatureDrawer.jsx      # Drawer xem chi tiết hoặc chỉnh sửa nhanh
    └── FeatureModalConfirm.jsx# Modal xác nhận xóa / duyệt
```

---

## 3. Quy Trình Bóc Tách 3 Tầng (3-Tier Separation)

### Tầng 1: Tách State & Logic Nghiệp Vụ ra Custom Hook
Tuyệt đối KHÔNG nhồi nhét mutation, API calls, logic tính toán vào file JSX render:

```javascript
// hooks/useCampaignForm.js
export const useCampaignForm = ({ campaignId, onSuccess }) => {
  const [modalSuccess, setModalSuccess] = useState(false);
  const [modalError, setModalError] = useState({ open: false, message: "" });

  const mutation = useApiMutation(
    (payload) => (campaignId ? apiUpdate(...) : apiCreate(...)),
    ["campaigns"]
  );

  const handleSubmit = async (values) => {
    try {
      await mutation.mutateAsync(values);
      setModalSuccess(true);
      onSuccess?.();
    } catch (err) {
      setModalError({ open: true, message: err?.message });
    }
  };

  return { handleSubmit, loading: mutation.isPending, modalSuccess, modalError, setModalSuccess, setModalError };
};
```

### Tầng 2: Component View Thuần (Dumb / Presentational Component)
Component chỉ nhận props từ hook và hiển thị JSX:

```jsx
// components/CampaignFormView.jsx
export const CampaignFormView = ({ onSubmit, loading, initialValues }) => {
  return (
    <ProForm onFinish={onSubmit} initialValues={initialValues}>
      <ProFormText name="name" label="Tên chiến dịch" rules={[{ required: true }]} />
      <CustomDatePicker name="startDate" label="Ngày bắt đầu" />
    </ProForm>
  );
};
```

### Tầng 3: Page Entry (Container Component)
File `index.jsx` kết nối Hook và View lại với nhau, giữ file ngắn gọn (< 80 dòng):

```jsx
// index.jsx
export default function CreateCampaignPage() {
  const { handleSubmit, loading, modalSuccess, modalError, setModalSuccess, setModalError } = useCampaignForm({ ... });

  return (
    <div className="p-4">
      <TitleMenu title="Tạo Chiến Dịch" />
      <CampaignFormView onSubmit={handleSubmit} loading={loading} />
      <ModalStatus open={modalSuccess} onClose={() => setModalSuccess(false)} />
      <ModalError open={modalError.open} onClose={() => setModalError({ open: false })} />
    </div>
  );
}
```

---

## 4. Checklist Trước Khi Hoàn Thành Code
1. [ ] File JSX có bị vượt quá 250 dòng không? Nếu có -> Tách component con vào thư mục `components/`.
2. [ ] Các hàm xử lý API có bị trộn lẫn vào UI không? Nếu có -> Đưa vào `hooks/`.
3. [ ] Các component con có tái sử dụng đúng `DataTableAdmin`, `ProForm`, `CustomDatePicker`, `ModalStatus` không?
