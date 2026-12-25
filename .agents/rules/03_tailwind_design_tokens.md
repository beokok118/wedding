# 🎨 TAILWIND DESIGN TOKENS & STYLING GUIDELINES

> ⚠️ **BẮT BUỘC:** Mọi thành phần giao diện (UI) tạo mới hoặc sửa đổi phải tuân thủ nghiêm ngặt bảng màu và typography được khai báo trong `tailwind.config.js` và `ANTD_CONFIG`.

---

## 1. Bảng Màu Nhận Diện Thương Hiệu (Brand Palette)

| Token trong Tailwind | Mã Màu Hex | Mục Đích Sử Dụng | Class Tailwind Chuẩn |
| :--- | :--- | :--- | :--- |
| **`primaryColor`** | `#CC0000` | **Màu đỏ chủ đạo thương hiệu CWOS**: Nút Primary (CTA), điểm nhấn Active, Tab gạch chân, icon quan trọng. | `bg-primaryColor`, `text-primaryColor`, `border-primaryColor` |
| **`bgButton`** | `#353535` | Nút hành động màu tối, nút phụ, thanh header phụ. | `bg-bgButton`, `hover:bg-black` |
| **`textGrey`** | `#4D4D4F` | Chữ phụ, mô tả phụ đề (subtitle), nhãn trường (form label). | `text-textGrey` |
| **`grayColor` / `borderColor`** | `#A7A9AC` | Đường viền (borders), đường phân cách bảng, placeholder. | `border-borderColor`, `text-grayColor` |
| **`errorColor`** | `#CC0000` (`#C00`) | Thông báo lỗi, icon cảnh báo, viền input khi validate fail. | `text-errorColor`, `border-errorColor` |
| **`textColor`** | `#000000` | Màu chữ chính, tiêu đề nội dung. | `text-textColor` |

---

## 2. Quy Tắc Cấm Đoán (Strict Anti-Patterns)
- ❌ **CẤM DÙNG MÀU TAILWIND NGẪU NHIÊN:** Tuyệt đối không dùng `bg-red-500`, `bg-red-600`, `bg-blue-600`, `text-gray-500` cho các thành phần nhận diện. Phải dùng đúng token `bg-primaryColor`, `text-textGrey`.
- ❌ **CẤM HARDCODE MÃ HEX TRONG INLINE STYLE:** Không viết `style={{ color: "#CC0000" }}`. Luôn dùng class `text-primaryColor`.

---

## 3. Typography & Breakpoints Màn Hình Lớn
1. **Font chữ:** Toàn bộ dự án sử dụng `font-Roboto` (`fontFamily: "Roboto", sans-serif`).
2. **Breakpoints đặc biệt (Desktop & Large Displays):**
   - `3xl:` (tối thiểu `1920px` - Full HD rộng).
   - `4xl:` (tối thiểu `2560px` - Màn hình 2K/4K).
   - *Áp dụng:* Khi thiết kế bảng `DataTableAdmin` hoặc Dashboard, hãy cân nhắc padding/kích thước co giãn với `3xl:px-8 4xl:px-12`.

---

## 4. Đồng Bộ Giữa TailwindCSS & Ant Design 5
Dự án bọc toàn bộ ứng dụng bằng `<ConfigProvider theme={ANTD_CONFIG}>`:
- Font chữ Antd tự động map `fontFamily: "Roboto, Inter, sans-serif"`.
- Khi cần ghi đè màu Antd bằng Tailwind, hãy dùng tiền tố `!` (important) nếu cần thiết, ví dụ: `className="!bg-primaryColor !text-white"`.
