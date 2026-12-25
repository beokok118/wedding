# Thiệp Cưới Online (CineLove Style) — Client & Admin

Ứng dụng thiệp cưới điện tử phong cách điện ảnh được xây dựng bằng **Next.js 15 (App Router, TypeScript, Tailwind CSS v4, Framer Motion)**, thiết kế để chạy **miễn phí 100% trên Vercel** kết hợp **Neon Postgres** và **Vercel Blob**.

## Tính năng nổi bật

### Trang Khách Mời (`/`)
- **3 chủ đề giao diện**: Trắng Kem Editorial, Đỏ Truyền Thống, Hồng Pastel Lãng Mạn (đổi trực tiếp trong Admin).
- **3 hiệu ứng mở thiệp**: Phong bì dấu sáp 3D, Rèm mở sân khấu, Bìa tạp chí (hoặc vào thẳng).
- **Cá nhân hóa link khách mời**: `?to=Anh+Minh+Hoàng` — tự động hiển thị tên trên phong bì, ảnh bìa, form RSVP và **Dynamic OpenGraph title** khi gửi qua Zalo/Messenger.
- **Nhạc nền**: Hỗ trợ cả **nhạc Piano lãng mạn tích hợp sẵn (Web Audio API)** lẫn upload/dán link MP3.
- **Hiệu ứng nền**: Cánh hoa rơi, trái tim rơi, ánh sao lấp lánh.
- **Đầy đủ section**: Cặp đôi & hai họ, Chuyện tình yêu (timeline), Lịch cưới & Đếm ngược trực tiếp, Sự kiện + Chỉ đường Google Maps + Thêm vào lịch (`.ics`), Album ảnh cưới kèm Lightbox, Form xác nhận tham dự (RSVP), Sổ lưu bút lời chúc + ticker chạy nổi, và **Hộp mừng cưới VietQR động** (tự sinh mã QR theo số tài khoản ngân hàng).

### Trang Quản Trị (`/admin`)
- Đăng nhập bảo mật bằng mật khẩu (`ADMIN_PASSWORD`) & HTTP-only cookie ký HMAC.
- Cấu hình toàn bộ giao diện, hiệu ứng, nhạc nền, thông tin cô dâu/chú rể, gia đình, sự kiện, câu chuyện tình yêu, album ảnh, hộp mừng cưới (xem trước VietQR trực tiếp).
- **Tạo link khách mời cá nhân hóa** (đơn lẻ hoặc dán danh sách hàng loạt) kèm nút **Copy link** & **Copy tin nhắn mời Zalo**.
- **Quản lý RSVP**: lọc theo trạng thái/phía, thống kê tổng số khách, **xuất file CSV (UTF-8 BOM mở chuẩn tiếng Việt trong Excel)**.
- **Quản lý Lời chúc**: ẩn/hiện hoặc xóa lời chúc spam.

---

## Chạy ở máy cá nhân (Local)

```bash
npm install
npm run dev
```

- Trang thiệp mời: `http://localhost:3000`
- Thử link cá nhân hóa: `http://localhost:3000/?to=Anh+Minh+Hoàng`
- Trang quản trị Admin: `http://localhost:3000/admin` (đặt `ADMIN_PASSWORD` trong file `.env.local` trước khi đăng nhập, hoặc đổi mật khẩu trực tiếp trong mục **RSVP & Bảo mật** của trang Admin)

> Khi chạy local chưa đặt `DATABASE_URL`, dữ liệu tự động lưu vào `data/wedding-db.json` và ảnh/nhạc upload lưu vào `public/uploads/`.

---

## Hướng dẫn Deploy MIỄN PHÍ 100% lên Vercel

1. **Đưa code lên GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial wedding invitation app"
   git branch -M main
   git remote add origin https://github.com/<ten-cua-ban>/<ten-repo>.git
   git push -u origin main
   ```

2. **Import vào Vercel**
   - Truy cập [vercel.com](https://vercel.com) → **Add New Project** → chọn repo GitHub vừa tạo.
   - Ở mục **Environment Variables**, thêm:
     - `ADMIN_PASSWORD`: mật khẩu đăng nhập `/admin` của bạn
     - `SESSION_SECRET`: chuỗi ngẫu nhiên dài (ví dụ 32 ký tự)
   - Bấm **Deploy**.

3. **Gắn Database miễn phí (Neon Postgres — không bị khóa sau 7 ngày như Supabase)**
   - Trong project Vercel → tab **Storage** → **Create Database** → chọn **Neon** (Free Tier: 1GB).
   - Chọn **Connect to Project**. Vercel sẽ tự động thêm biến `DATABASE_URL`.
   - App sẽ **tự tạo bảng và dữ liệu mẫu** ở lần truy cập đầu tiên (không cần chạy SQL thủ công!).

4. **(Tùy chọn) Gắn kho lưu ảnh/nhạc upload miễn phí (Vercel Blob)**
   - Trong tab **Storage** → **Create Database** → chọn **Blob** → **Connect to Project**.
   - Vercel sẽ tự thêm `BLOB_READ_WRITE_TOKEN` để nút **Tải lên** trong Admin hoạt động trực tiếp trên production.
   - Nếu không gắn Blob, bạn vẫn có thể dán URL ảnh/nhạc (từ Google Drive, Cloudinary, Imgur, v.v.) hoàn toàn miễn phí.

5. **Redeploy lại** project trên Vercel để áp dụng đầy đủ biến môi trường mới.

---

## Bảo mật trước khi gửi thiệp thật
- Luôn đặt `ADMIN_PASSWORD` mạnh trên Vercel (hệ thống tự khóa đăng nhập trên production nếu chưa cấu hình).
- Có thể đổi mật khẩu trực tiếp ngay trong trang `/admin` → tab **RSVP & Bảo mật** (lưu dạng băm `scrypt` an toàn trong Neon Postgres).
- Không commit file `.env` hay `data/` lên GitHub (đã được thêm sẵn trong `.gitignore`).
