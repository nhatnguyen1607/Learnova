# Learnova

Learnova là web học tập tương tác bằng tiếng Việt. Phòng học có 12 bài Toán, Vật lý và Hóa học, trong đó có thư viện 100 phản ứng.

## Chạy cục bộ

```sh
npm ci
npm run dev
```

Mở http://localhost:3000. Landing công khai có bản thử Ném xiên. Trang chủ học tập, danh mục môn và bài đầy đủ yêu cầu đăng nhập. Ném xiên bắt đầu ở 2D, tải 3D khi được mở và giữ chế độ 2D khi WebGL không dùng được.

## Kết nối Supabase

1. Tạo dự án Supabase. Sao chép `.env.example` thành `.env.local` và điền URL cùng publishable key của dự án.
2. Chạy migration trong `supabase/migrations/` qua Supabase CLI hoặc SQL Editor.
3. Bật xác thực Email và xác nhận đăng ký. Trong Auth > URL Configuration, đặt Site URL bằng địa chỉ môi trường hiện tại. Nhập mẫu trong `supabase/templates/confirm.html` vào mẫu email Confirm signup.
4. Với bản dành cho người dùng thật, cấu hình SMTP trong Supabase. Đăng ký một email thử, xác nhận thư, lưu bài và đăng nhập lại ở cửa sổ khác để kiểm tra.

Trang học công khai được kết xuất tĩnh. Server Actions xử lý tài khoản và lưu tiến độ. Quyền đọc/ghi ở PostgreSQL gắn với UID của phiên đăng nhập.

## Vercel

Import repo, chọn phần gốc dự án Learnova, rồi thêm hai biến môi trường từ Supabase. Môi trường Preview nên dùng dự án Supabase thử nghiệm riêng. Áp dụng migration trước khi mở bản có chức năng tài khoản. Với dự án đã có hai bài gốc, chạy tiếp `20261203000000_curriculum_and_sync.sql` để thêm các bài mới và đồng bộ hoạt động học. Cấu hình hiện tại đặt Vercel Functions ở Singapore.

`npm run build` kiểm tra bản production và `npm start` chạy kết quả build. Dùng Node 22.18+ để chạy `node scripts/check-reactions.mjs` và kiểm tra dữ liệu phản ứng.
